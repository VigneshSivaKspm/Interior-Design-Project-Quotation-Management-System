import { describe, it, expect } from 'vitest';
import {
  convertLength,
  calculateFloorArea,
  calculateRectangularWallArea,
  calculateElevationArea,
  calculateRunningLength,
  calculateMarkupPercent,
  calculateGrossMarginPercent,
  sellingPriceFromMarkup,
  sellingPriceFromTargetMargin,
  calculateMaterialRequirement,
  calculateQuotationTotals,
  calculateCuttingListEstimate,
  calculateWeightedProgress,
  calculateProjectProfitability,
  calculateContractorBill,
  calculateWarrantyExpiry,
} from '@/services/calculations/engine';

describe('Measurement Calculations & Unit Conversions', () => {
  it('converts feet to mm accurately', () => {
    expect(convertLength(1, 'ft', 'mm')).toBeCloseTo(304.8, 1);
  });

  it('rejects negative dimensions', () => {
    expect(() => convertLength(-5, 'ft', 'm')).toThrow();
    expect(() => calculateFloorArea(-10, 12, 'ft')).toThrow();
  });

  it('calculates floor area and net wall area with opening deductions', () => {
    expect(calculateFloorArea(12, 10, 'ft')).toBe(120);
    const wall = calculateRectangularWallArea(12, 10, 10, 'ft', 40);
    expect(wall.grossSqFt).toBe(440);
    expect(wall.netSqFt).toBe(400);
  });

  it('calculates elevation area and running length', () => {
    expect(calculateElevationArea(8, 7, 2, 'ft')).toBe(112);
    expect(calculateRunningLength([4, 6, 3.5], 'ft')).toBe(13.5);
  });
});

describe('Rate, Markup, Margin & Material Requirement Calculations', () => {
  it('distinguishes markup from gross margin accurately', () => {
    expect(calculateMarkupPercent(100, 125)).toBe(25);
    expect(calculateGrossMarginPercent(100, 125)).toBe(20);
    expect(sellingPriceFromMarkup(1000, 30)).toBe(1300);
    expect(sellingPriceFromTargetMargin(750, 25)).toBe(1000);
  });

  it('prevents target margin >= 100%', () => {
    expect(() => sellingPriceFromTargetMargin(1000, 100)).toThrow();
  });

  it('handles zero denominators safely', () => {
    expect(calculateMarkupPercent(0, 100)).toBe(0);
    expect(calculateGrossMarginPercent(50, 0)).toBe(0);
  });

  it('calculates material requirement with wastage and existing stock', () => {
    const req = calculateMaterialRequirement(100, 10, 30, 20);
    expect(req.grossRequirement).toBe(110);
    expect(req.netProcurementRequirement).toBe(60);
  });
});

describe('Quotation Calculation Engine', () => {
  it('excludes unselected optional items and computes GST + rounding', () => {
    const res = calculateQuotationTotals({
      lines: [
        {
          id: '1',
          roomName: 'Kitchen',
          quantity: 100,
          sellingRate: 1000,
          unitCost: 700,
          taxRatePercent: 18,
          isOptional: false,
          isSelected: true,
        },
        {
          id: '2',
          roomName: 'Pooja',
          quantity: 1,
          sellingRate: 50000,
          unitCost: 30000,
          taxRatePercent: 18,
          isOptional: true,
          isSelected: false,
        },
      ],
      projectDiscountType: 'percent',
      projectDiscountValue: 10,
      additionalCharges: 0,
      taxInclusive: false,
      autoRoundToRupee: true,
    });
    expect(res.subtotal).toBe(100000);
    expect(res.projectDiscount).toBe(10000);
    expect(res.taxableAmount).toBe(90000);
    expect(res.totalTax).toBe(16200);
    expect(res.finalTotal).toBe(106200);
    expect(res.estimatedDirectCost).toBe(70000);
    expect(res.estimatedGrossProfit).toBe(20000);
  });

  it('supports tax-inclusive pricing', () => {
    const res = calculateQuotationTotals({
      lines: [
        {
          id: '1',
          roomName: 'Living',
          quantity: 1,
          sellingRate: 11800,
          unitCost: 7000,
          taxRatePercent: 18,
        },
      ],
      taxInclusive: true,
    });
    expect(res.taxableAmount).toBe(10000);
    expect(res.totalTax).toBe(1800);
    expect(res.finalTotal).toBe(11800);
  });
});

describe('Cutting List, Progress, Contractor Bill & Warranty', () => {
  it('estimates sheet counts rounded upward', () => {
    const est = calculateCuttingListEstimate([{ lengthMm: 2000, widthMm: 1000, quantity: 2 }], 2440, 1220, 10);
    expect(est.estimatedSheets).toBe(2);
  });

  it('calculates weighted project progress', () => {
    expect(
      calculateWeightedProgress([
        { progressPercent: 100, weight: 20 },
        { progressPercent: 50, weight: 80 },
      ]),
    ).toBe(60);
  });

  it('calculates profitability and contractor bills accurately', () => {
    const prof = calculateProjectProfitability(1000000, 100000, 500000, 270000);
    expect(prof.revisedValue).toBe(1100000);
    expect(prof.projectedFinalCost).toBe(770000);
    expect(prof.projectedGrossProfit).toBe(330000);
    expect(prof.projectedGrossMarginPercent).toBe(30);

    const bill = calculateContractorBill(100, 500, 0, 18, 5, 1000, 500);
    expect(bill.grossWorkValue).toBe(50000);
    expect(bill.taxAmount).toBe(9000);
    expect(bill.retentionAmount).toBe(2500);
    expect(bill.netPayable).toBe(55000);
  });

  it('calculates warranty expiry date correctly', () => {
    expect(calculateWarrantyExpiry('2026-01-15', 12)).toBe('2027-01-15');
  });
});
