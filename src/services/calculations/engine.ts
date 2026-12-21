import { addMonths, parseISO, isValid, format } from 'date-fns';
import { toPaise, fromPaise, roundMoney } from '@/utils/formatters';

// ==================================================
// 1. MEASUREMENT UNIT CONVERSIONS & AREA CALCULATIONS
// ==================================================

export type LengthUnit = 'mm' | 'cm' | 'in' | 'ft' | 'm';

const LENGTH_TO_METERS: Record<LengthUnit, number> = {
  mm: 0.001,
  cm: 0.01,
  in: 0.0254,
  ft: 0.3048,
  m: 1,
};

export function convertLength(value: number, from: LengthUnit, to: LengthUnit): number {
  if (value < 0) throw new Error('Dimension cannot be negative.');
  if (from === to) return value;
  const meters = value * LENGTH_TO_METERS[from];
  return Number((meters / LENGTH_TO_METERS[to]).toFixed(4));
}

export function toSqFt(length: number, width: number, unit: LengthUnit): number {
  if (length < 0 || width < 0) throw new Error('Dimensions cannot be negative.');
  const lFt = convertLength(length, unit, 'ft');
  const wFt = convertLength(width, unit, 'ft');
  return Number((lFt * wFt).toFixed(2));
}

export function calculateFloorArea(length: number, width: number, unit: LengthUnit = 'ft'): number {
  return toSqFt(length, width, unit);
}

export function calculateCeilingArea(length: number, width: number, unit: LengthUnit = 'ft'): number {
  return toSqFt(length, width, unit);
}

export function calculateRectangularWallArea(
  length: number,
  width: number,
  height: number,
  unit: LengthUnit = 'ft',
  deductionsSqFt = 0,
): { grossSqFt: number; netSqFt: number } {
  if (length < 0 || width < 0 || height < 0 || deductionsSqFt < 0) {
    throw new Error('Dimensions and deductions cannot be negative.');
  }
  const l = convertLength(length, unit, 'ft');
  const w = convertLength(width, unit, 'ft');
  const h = convertLength(height, unit, 'ft');
  const gross = Number((2 * (l + w) * h).toFixed(2));
  const net = Number(Math.max(0, gross - deductionsSqFt).toFixed(2));
  return { grossSqFt: gross, netSqFt: net };
}

export function calculateElevationArea(
  width: number,
  height: number,
  quantity = 1,
  unit: LengthUnit = 'ft',
): number {
  if (quantity < 0) throw new Error('Quantity cannot be negative.');
  return Number((toSqFt(width, height, unit) * quantity).toFixed(2));
}

export function calculateRunningLength(segments: number[], unit: LengthUnit = 'ft'): number {
  for (const seg of segments) {
    if (seg < 0) throw new Error('Segment length cannot be negative.');
  }
  const total = segments.reduce((sum, s) => sum + convertLength(s, unit, 'ft'), 0);
  return Number(total.toFixed(2));
}

// ==================================================
// 2. RATE, MARKUP, MARGIN & MATERIAL WASTAGE
// ==================================================

export function calculateMarkupPercent(cost: number, sellingPrice: number): number {
  if (cost <= 0) return 0;
  return Number((((sellingPrice - cost) / cost) * 100).toFixed(2));
}

export function calculateGrossMarginPercent(cost: number, sellingPrice: number): number {
  if (sellingPrice <= 0) return 0;
  return Number((((sellingPrice - cost) / sellingPrice) * 100).toFixed(2));
}

export function sellingPriceFromMarkup(cost: number, markupPercent: number): number {
  if (cost < 0 || markupPercent < 0) throw new Error('Cost and markup must be non-negative.');
  return roundMoney(cost * (1 + markupPercent / 100));
}

export function sellingPriceFromTargetMargin(cost: number, targetMarginPercent: number): number {
  if (cost < 0) throw new Error('Cost must be non-negative.');
  if (targetMarginPercent >= 100) {
    throw new Error('Target margin must be strictly less than 100%.');
  }
  if (targetMarginPercent < 0) throw new Error('Target margin cannot be negative.');
  return roundMoney(cost / (1 - targetMarginPercent / 100));
}

export function calculateMaterialRequirement(
  netQuantity: number,
  wastagePercent: number,
  availableStock: number,
  incomingStock: number,
): { grossRequirement: number; netProcurementRequirement: number } {
  const gross = Number((netQuantity * (1 + Math.max(0, wastagePercent) / 100)).toFixed(2));
  const netProc = Number(Math.max(0, gross - Math.max(0, availableStock) - Math.max(0, incomingStock)).toFixed(2));
  return { grossRequirement: gross, netProcurementRequirement: netProc };
}

// ==================================================
// 3. QUOTATION CALCULATION ENGINE (PAISE-SAFE)
// ==================================================

export interface CalcLineInput {
  id: string;
  roomId?: string;
  roomName?: string;
  quantity: number;
  sellingRate: number;
  unitCost: number;
  discountType?: 'percent' | 'fixed';
  discountValue?: number;
  taxRatePercent: number;
  isOptional?: boolean;
  isSelected?: boolean;
  isAlternative?: boolean;
  includedInPackage?: boolean;
}

export interface CalcLineOutput extends CalcLineInput {
  includedInTotals: boolean;
  grossAmount: number;
  lineDiscount: number;
  netBeforeProjectDiscount: number;
  allocatedProjectDiscount: number;
  taxableAmount: number;
  taxAmount: number;
  lineTotal: number;
  lineCost: number;
}

export interface CalcQuotationInput {
  lines: CalcLineInput[];
  projectDiscountType?: 'percent' | 'fixed';
  projectDiscountValue?: number;
  additionalCharges?: number;
  additionalChargesTaxRate?: number;
  taxInclusive?: boolean;
  autoRoundToRupee?: boolean;
}

export interface CalcQuotationOutput {
  lines: CalcLineOutput[];
  subtotal: number;
  totalLineDiscounts: number;
  projectDiscount: number;
  discountedSubtotal: number;
  additionalCharges: number;
  taxableAmount: number;
  totalTax: number;
  roundingAdjustment: number;
  finalTotal: number;
  estimatedDirectCost: number;
  estimatedGrossProfit: number;
  estimatedGrossMarginPercent: number;
  roomSubtotals: Record<string, number>;
}

export function calculateQuotationTotals(input: CalcQuotationInput): CalcQuotationOutput {
  const taxInclusive = Boolean(input.taxInclusive);
  const additionalChargesPaise = Math.max(0, toPaise(input.additionalCharges ?? 0));
  const addTaxRate = Math.max(0, input.additionalChargesTaxRate ?? 18);

  const preLines = input.lines.map((line) => {
    const qty = Math.max(0, line.quantity);
    const ratePaise = Math.max(0, toPaise(line.sellingRate));
    const costPaise = Math.max(0, toPaise(line.unitCost));

    // Excluded if package-included, unselected optional, or unselected alternative
    const includedInTotals =
      !line.includedInPackage &&
      (!line.isOptional || Boolean(line.isSelected)) &&
      (!line.isAlternative || Boolean(line.isSelected));

    const grossPaise = includedInTotals ? Math.round(qty * ratePaise) : 0;
    let discountPaise = 0;
    if (includedInTotals && line.discountValue && line.discountValue > 0) {
      discountPaise =
        line.discountType === 'percent'
          ? Math.round((grossPaise * Math.min(100, line.discountValue)) / 100)
          : toPaise(line.discountValue);
      discountPaise = Math.min(discountPaise, grossPaise);
    }
    const netPaise = Math.max(0, grossPaise - discountPaise);
    const lineCostPaise = includedInTotals ? Math.round(qty * costPaise) : 0;

    return {
      line,
      includedInTotals,
      grossPaise,
      discountPaise,
      netPaise,
      lineCostPaise,
    };
  });

  const subtotalPaise = preLines.reduce((s, p) => s + p.netPaise, 0);
  const totalLineDiscountsPaise = preLines.reduce((s, p) => s + p.discountPaise, 0);

  let projectDiscountPaise = 0;
  if (input.projectDiscountValue && input.projectDiscountValue > 0) {
    projectDiscountPaise =
      input.projectDiscountType === 'percent'
        ? Math.round((subtotalPaise * Math.min(100, input.projectDiscountValue)) / 100)
        : toPaise(input.projectDiscountValue);
    projectDiscountPaise = Math.min(projectDiscountPaise, subtotalPaise);
  }

  // Allocate project discount proportionally across included lines
  let remainingAlloc = projectDiscountPaise;
  const includedIndices = preLines.map((p, i) => (p.includedInTotals && p.netPaise > 0 ? i : -1)).filter((i) => i >= 0);
  const lastIncludedIdx = includedIndices[includedIndices.length - 1] ?? -1;

  let totalTaxPaise = 0;
  let totalTaxablePaise = 0;
  let totalCostPaise = 0;
  const roomSubtotalsPaise: Record<string, number> = {};

  const outLines: CalcLineOutput[] = preLines.map((p, idx) => {
    let allocPaise = 0;
    if (p.includedInTotals && subtotalPaise > 0 && projectDiscountPaise > 0 && p.netPaise > 0) {
      if (idx === lastIncludedIdx) {
        allocPaise = remainingAlloc;
      } else {
        allocPaise = Math.min(remainingAlloc, Math.round((projectDiscountPaise * p.netPaise) / subtotalPaise));
        remainingAlloc -= allocPaise;
      }
    }

    const afterDiscPaise = Math.max(0, p.netPaise - allocPaise);
    const rate = Math.max(0, p.line.taxRatePercent);

    let taxablePaise = afterDiscPaise;
    let taxPaise = 0;
    if (p.includedInTotals) {
      if (taxInclusive && rate > 0) {
        taxablePaise = Math.round(afterDiscPaise / (1 + rate / 100));
        taxPaise = afterDiscPaise - taxablePaise;
      } else {
        taxPaise = Math.round((taxablePaise * rate) / 100);
      }
    } else {
      taxablePaise = 0;
    }

    const totalPaise = p.includedInTotals ? taxablePaise + taxPaise : 0;

    if (p.includedInTotals) {
      totalTaxablePaise += taxablePaise;
      totalTaxPaise += taxPaise;
      totalCostPaise += p.lineCostPaise;
      const rKey = p.line.roomName || p.line.roomId || 'General';
      roomSubtotalsPaise[rKey] = (roomSubtotalsPaise[rKey] ?? 0) + p.netPaise;
    }

    return {
      ...p.line,
      includedInTotals: p.includedInTotals,
      grossAmount: fromPaise(p.grossPaise),
      lineDiscount: fromPaise(p.discountPaise),
      netBeforeProjectDiscount: fromPaise(p.netPaise),
      allocatedProjectDiscount: fromPaise(allocPaise),
      taxableAmount: fromPaise(taxablePaise),
      taxAmount: fromPaise(taxPaise),
      lineTotal: fromPaise(totalPaise),
      lineCost: fromPaise(p.lineCostPaise),
    };
  });

  // Additional charges
  let addTaxablePaise = additionalChargesPaise;
  let addTaxPaise = 0;
  if (additionalChargesPaise > 0) {
    if (taxInclusive && addTaxRate > 0) {
      addTaxablePaise = Math.round(additionalChargesPaise / (1 + addTaxRate / 100));
      addTaxPaise = additionalChargesPaise - addTaxablePaise;
    } else {
      addTaxPaise = Math.round((addTaxablePaise * addTaxRate) / 100);
    }
  }

  const grandTaxablePaise = totalTaxablePaise + addTaxablePaise;
  const grandTaxPaise = totalTaxPaise + addTaxPaise;
  const unroundedTotalPaise = Math.max(0, grandTaxablePaise + grandTaxPaise);

  let finalTotalPaise = unroundedTotalPaise;
  let roundingPaise = 0;
  if (input.autoRoundToRupee) {
    const roundedRupees = Math.round(unroundedTotalPaise / 100);
    finalTotalPaise = roundedRupees * 100;
    roundingPaise = finalTotalPaise - unroundedTotalPaise;
  }

  const revenueExTax = fromPaise(grandTaxablePaise);
  const directCost = fromPaise(totalCostPaise);
  const grossProfit = roundMoney(revenueExTax - directCost);
  const grossMargin = calculateGrossMarginPercent(directCost, revenueExTax);

  const roomSubtotals: Record<string, number> = {};
  Object.entries(roomSubtotalsPaise).forEach(([k, v]) => {
    roomSubtotals[k] = fromPaise(v);
  });

  return {
    lines: outLines,
    subtotal: fromPaise(subtotalPaise),
    totalLineDiscounts: fromPaise(totalLineDiscountsPaise),
    projectDiscount: fromPaise(projectDiscountPaise),
    discountedSubtotal: fromPaise(Math.max(0, subtotalPaise - projectDiscountPaise)),
    additionalCharges: fromPaise(additionalChargesPaise),
    taxableAmount: revenueExTax,
    totalTax: fromPaise(grandTaxPaise),
    roundingAdjustment: fromPaise(roundingPaise),
    finalTotal: fromPaise(finalTotalPaise),
    estimatedDirectCost: directCost,
    estimatedGrossProfit: grossProfit,
    estimatedGrossMarginPercent: grossMargin,
    roomSubtotals,
  };
}

// ==================================================
// 4. CUTTING LIST & SHEET ESTIMATION
// ==================================================

export interface CuttingPanel {
  lengthMm: number;
  widthMm: number;
  quantity: number;
}

export function calculateCuttingListEstimate(
  panels: CuttingPanel[],
  sheetLengthMm = 2440,
  sheetWidthMm = 1220,
  wastagePercent = 12,
): {
  totalPanelAreaSqFt: number;
  grossAreaSqFt: number;
  usableSheetAreaSqFt: number;
  estimatedSheets: number;
} {
  const mm2ToSqFt = 1 / 92903.04;
  const totalMm2 = panels.reduce(
    (sum, p) => sum + Math.max(0, p.lengthMm) * Math.max(0, p.widthMm) * Math.max(0, p.quantity),
    0,
  );
  const grossMm2 = totalMm2 * (1 + Math.max(0, wastagePercent) / 100);
  const sheetMm2 = Math.max(1, sheetLengthMm * sheetWidthMm);
  return {
    totalPanelAreaSqFt: Number((totalMm2 * mm2ToSqFt).toFixed(2)),
    grossAreaSqFt: Number((grossMm2 * mm2ToSqFt).toFixed(2)),
    usableSheetAreaSqFt: Number((sheetMm2 * mm2ToSqFt).toFixed(2)),
    estimatedSheets: Math.ceil(grossMm2 / sheetMm2),
  };
}

// ==================================================
// 5. PROJECT, FINANCE & WARRANTY HELPERS
// ==================================================

export function calculateWeightedProgress(
  milestones: Array<{ progressPercent: number; weight: number }>,
): number {
  const totalWeight = milestones.reduce((s, m) => s + Math.max(0, m.weight), 0);
  if (totalWeight <= 0) return 0;
  const weighted = milestones.reduce(
    (s, m) => s + Math.min(100, Math.max(0, m.progressPercent)) * Math.max(0, m.weight),
    0,
  );
  return Number((weighted / totalWeight).toFixed(1));
}

export function calculateProjectProfitability(
  originalContractValue: number,
  approvedChangeOrders: number,
  actualRecognizedCost: number,
  estimatedRemainingCost: number,
): {
  revisedValue: number;
  projectedFinalCost: number;
  projectedGrossProfit: number;
  projectedGrossMarginPercent: number;
} {
  const revisedValue = roundMoney(originalContractValue + approvedChangeOrders);
  const projectedFinalCost = roundMoney(actualRecognizedCost + Math.max(0, estimatedRemainingCost));
  const projectedGrossProfit = roundMoney(revisedValue - projectedFinalCost);
  const projectedGrossMarginPercent = calculateGrossMarginPercent(projectedFinalCost, revisedValue);
  return {
    revisedValue,
    projectedFinalCost,
    projectedGrossProfit,
    projectedGrossMarginPercent,
  };
}

export function calculateContractorBill(
  verifiedQty: number,
  rate: number,
  additions = 0,
  taxPercent = 0,
  retentionPercent = 0,
  advanceRecovery = 0,
  deductions = 0,
): { grossWorkValue: number; taxAmount: number; retentionAmount: number; netPayable: number } {
  const gross = roundMoney(Math.max(0, verifiedQty) * Math.max(0, rate));
  const taxable = roundMoney(gross + Math.max(0, additions));
  const tax = roundMoney((taxable * Math.max(0, taxPercent)) / 100);
  const retention = roundMoney((gross * Math.max(0, retentionPercent)) / 100);
  const net = roundMoney(Math.max(0, taxable + tax - retention - Math.max(0, advanceRecovery) - Math.max(0, deductions)));
  return { grossWorkValue: gross, taxAmount: tax, retentionAmount: retention, netPayable: net };
}

export function calculateWarrantyExpiry(startDateIso: string, durationMonths: number): string {
  const d = parseISO(startDateIso);
  if (!isValid(d)) return startDateIso;
  return format(addMonths(d, Math.max(0, durationMonths)), 'yyyy-MM-dd');
}
