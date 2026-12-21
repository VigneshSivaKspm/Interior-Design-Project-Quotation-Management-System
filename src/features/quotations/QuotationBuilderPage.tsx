import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Plus, Trash2, Save, Eye, FileDown, Lock, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { canViewInternalCosts } from '@/config/permissions';
import { calculateQuotationTotals } from '@/services/calculations/engine';
import { exportQuotationPDF } from '@/services/export/exportService';
import type { Quotation, QuotationLine } from '@/types/models';
import { formatINR, generateId, formatRefNumber } from '@/utils/formatters';
import { Button, Card, FieldLabel, Input, PageHeader, Select, StatusBadge, Textarea } from '@/components/ui/primitives';

export const QuotationBuilderPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { activeUser, activeRole } = useAppStore();
  const showCosts = canViewInternalCosts(activeRole);
  const isNew = !id || id === 'new';

  const existing = useLiveQuery(() => (!isNew && id ? db.quotations.get(id) : undefined), [id, isNew]);
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const clients = useLiveQuery(() => db.clients.toArray(), []) ?? [];

  const [title, setTitle] = useState('Turnkey Interior Proposal');
  const [clientId, setClientId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [template, setTemplate] = useState<Quotation['template']>('Signature Luxury');
  const [projectDiscountType, setProjectDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [projectDiscountValue, setProjectDiscountValue] = useState(0);
  const [additionalCharges, setAdditionalCharges] = useState(25000);
  const [taxInclusive, setTaxInclusive] = useState(false);
  const [terms, setTerms] = useState('Prices valid for 30 days. Material finishes subject to natural grain variation. GST shown for demonstration only.');
  const [status, setStatus] = useState<Quotation['status']>('Draft');
  const [isFrozen, setIsFrozen] = useState(false);
  const [lines, setLines] = useState<QuotationLine[]>([
    {
      id: generateId(),
      roomName: 'Modular Kitchen',
      category: 'Modular kitchen',
      itemName: 'L-Shaped Modular Kitchen Base & Wall Units',
      specification: '18mm BWP Marine Ply, Merino Matte Laminate, Hettich Soft-Close',
      quantity: 95,
      unit: 'Sq.Ft',
      unitCost: 1320,
      sellingRate: 1890,
      discountType: 'percent',
      discountValue: 0,
      taxRatePercent: 18,
      isOptional: false,
      isSelected: true,
    },
    {
      id: generateId(),
      roomName: 'Master Bedroom',
      category: 'Wardrobes',
      itemName: 'Sliding Wardrobe with Bronze Mirror',
      specification: '18mm HDHMR carcass, aluminum profile shutter',
      quantity: 72,
      unit: 'Sq.Ft',
      unitCost: 1480,
      sellingRate: 2150,
      discountType: 'percent',
      discountValue: 0,
      taxRatePercent: 18,
      isOptional: false,
      isSelected: true,
    },
  ]);

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setClientId(existing.clientId);
      setProjectId(existing.projectId ?? '');
      setTemplate(existing.template);
      setProjectDiscountType(existing.projectDiscountType);
      setProjectDiscountValue(existing.projectDiscountValue);
      setAdditionalCharges(existing.additionalCharges);
      setTaxInclusive(existing.taxInclusive);
      setTerms(existing.terms ?? '');
      setStatus(existing.status);
      setIsFrozen(Boolean(existing.isFrozen));
      setLines(existing.lines);
    }
  }, [existing]);

  const calc = useMemo(
    () =>
      calculateQuotationTotals({
        lines,
        projectDiscountType,
        projectDiscountValue,
        additionalCharges,
        additionalChargesTaxRate: 18,
        taxInclusive,
        autoRoundToRupee: true,
      }),
    [lines, projectDiscountType, projectDiscountValue, additionalCharges, taxInclusive],
  );

  const addLine = () => {
    setLines((prev) => [
      ...prev,
      {
        id: generateId(),
        roomName: 'Living Room',
        category: 'Modular furniture',
        itemName: 'Custom Interior Unit',
        specification: '18mm HDHMR with matte laminate finish',
        quantity: 20,
        unit: 'Sq.Ft',
        unitCost: 1100,
        sellingRate: 1650,
        discountType: 'percent',
        discountValue: 0,
        taxRatePercent: 18,
        isOptional: false,
        isSelected: true,
      },
    ]);
  };

  const updateLine = (lid: string, patch: Partial<QuotationLine>) => {
    setLines((prev) => prev.map((l) => (l.id === lid ? { ...l, ...patch } : l)));
  };

  const removeLine = (lid: string) => {
    setLines((prev) => prev.filter((l) => l.id !== lid));
  };

  const buildQuotationObj = async (overrideStatus?: Quotation['status'], freeze?: boolean): Promise<Quotation> => {
    const client = clients.find((c) => c.id === clientId) ?? clients[0];
    const proj = projects.find((p) => p.id === projectId);
    const now = new Date().toISOString();
    const count = await db.quotations.count();
    const qId = existing?.id ?? generateId();
    const ref = existing?.referenceNumber ?? formatRefNumber('QT', count + 1, new Date().getFullYear());
    return {
      id: qId,
      referenceNumber: ref,
      revision: existing?.revision ?? 'R00',
      clientId: client?.id ?? 'clt-1',
      clientName: client?.name ?? 'Demo Client',
      projectId: proj?.id,
      projectName: proj?.name ?? 'Interior Studio Project',
      propertyType: proj?.propertyType ?? 'Apartment',
      title,
      preparedBy: activeUser,
      quotationDate: existing?.quotationDate ?? now.slice(0, 10),
      validityDate: existing?.validityDate ?? new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      template,
      lines,
      projectDiscountType,
      projectDiscountValue,
      additionalCharges,
      taxInclusive,
      subtotal: calc.subtotal,
      discountAmount: calc.totalLineDiscounts + calc.projectDiscount,
      taxableAmount: calc.taxableAmount,
      taxAmount: calc.totalTax,
      roundingAdjustment: calc.roundingAdjustment,
      finalAmount: calc.finalTotal,
      estimatedDirectCost: calc.estimatedDirectCost,
      estimatedGrossProfit: calc.estimatedGrossProfit,
      estimatedGrossMarginPercent: calc.estimatedGrossMarginPercent,
      paymentMilestones: existing?.paymentMilestones ?? [
        { id: 'pm1', name: 'Booking Advance', percentage: 10, trigger: 'Quotation acceptance' },
        { id: 'pm2', name: 'Design Approval', percentage: 20, trigger: '3D sign-off' },
        { id: 'pm3', name: 'Production Start', percentage: 30, trigger: 'Drawing release' },
        { id: 'pm4', name: 'Material Delivery', percentage: 25, trigger: 'Site dispatch' },
        { id: 'pm5', name: 'Installation Complete', percentage: 10, trigger: 'QC check' },
        { id: 'pm6', name: 'Final Handover', percentage: 5, trigger: 'Snag closure' },
      ],
      terms,
      status: overrideStatus ?? status,
      isFrozen: freeze ?? isFrozen,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
  };

  const handleSave = async () => {
    if (isFrozen) {
      toast.error('Accepted quotations are frozen. Create a new revision instead.');
      return;
    }
    const obj = await buildQuotationObj();
    await db.quotations.put(obj);
    await logActivity(activeUser, isNew ? 'Created Quotation' : 'Updated Quotation', 'Quotation', obj.referenceNumber, `${obj.title} (${formatINR(obj.finalAmount)})`, obj.projectName);
    toast.success(`Quotation ${obj.referenceNumber} saved.`);
    if (isNew) navigate(`/quotations/${obj.id}`);
  };

  const handleAcceptFreeze = async () => {
    const obj = await buildQuotationObj('Accepted', true);
    await db.quotations.put(obj);
    if (obj.projectId) {
      await db.projects.update(obj.projectId, {
        approvedValue: obj.finalAmount,
        budgetAmount: Math.round(obj.estimatedDirectCost),
        updatedAt: new Date().toISOString(),
      });
    }
    setStatus('Accepted');
    setIsFrozen(true);
    await logActivity(activeUser, 'Accepted Quotation', 'Quotation', obj.referenceNumber, 'Recorded local client acceptance and froze quotation snapshot.', obj.projectName);
    toast.success(`Quotation ${obj.referenceNumber} accepted & frozen! (Local Demo Approval)`);
  };

  return (
    <div className="space-y-4">
      <button onClick={() => navigate('/quotations')} className="inline-flex items-center gap-1.5 text-xs text-brand-muted hover:text-brand-text">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Quotations
      </button>

      <PageHeader
        title={isNew ? 'Create Interior Quotation' : `${existing?.referenceNumber ?? 'Quotation'} (${existing?.revision ?? 'R00'})`}
        subtitle="Paise-safe room-wise calculation engine • Optional items stay excluded until selected • Internal costs hidden from client PDF."
        actions={
          <>
            <StatusBadge status={status} />
            {isFrozen && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-success bg-brand-success/10 px-2 py-1 rounded-full">
                <Lock className="w-3 h-3" /> Immutable Snapshot
              </span>
            )}
            {existing && (
              <>
                <Button variant="outline" size="sm" onClick={() => navigate(`/quotations/${existing.id}/preview`)}>
                  <Eye className="w-3.5 h-3.5" /> Client Preview
                </Button>
                <Button variant="outline" size="sm" onClick={() => exportQuotationPDF(existing)}>
                  <FileDown className="w-3.5 h-3.5" /> PDF
                </Button>
              </>
            )}
            {!isFrozen && (
              <>
                <Button variant="outline" size="sm" onClick={handleAcceptFreeze}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> Accept (Demo)
                </Button>
                <Button variant="primary" size="sm" onClick={handleSave}>
                  <Save className="w-3.5 h-3.5" /> Save Quotation
                </Button>
              </>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
        {/* Main Builder */}
        <div className="xl:col-span-3 space-y-4">
          <Card className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="sm:col-span-2">
              <FieldLabel required>Quotation Title</FieldLabel>
              <Input disabled={isFrozen} value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <FieldLabel>Client</FieldLabel>
              <Select disabled={isFrozen} value={clientId} onChange={(e) => setClientId(e.target.value)}>
                <option value="">Select client...</option>
                {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
            </div>
            <div>
              <FieldLabel>Project</FieldLabel>
              <Select disabled={isFrozen} value={projectId} onChange={(e) => setProjectId(e.target.value)}>
                <option value="">Select project...</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </div>
            <div>
              <FieldLabel>Presentation Template</FieldLabel>
              <Select disabled={isFrozen} value={template} onChange={(e) => setTemplate(e.target.value as Quotation['template'])}>
                {['Signature Luxury', 'Contemporary Studio', 'Technical Detailed', 'Room-by-Room Presentation'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel>Project Discount</FieldLabel>
              <div className="flex gap-1.5">
                <Select disabled={isFrozen} value={projectDiscountType} onChange={(e) => setProjectDiscountType(e.target.value as 'percent' | 'fixed')} className="w-20">
                  <option value="percent">%</option>
                  <option value="fixed">₹</option>
                </Select>
                <Input disabled={isFrozen} type="number" min="0" value={projectDiscountValue} onChange={(e) => setProjectDiscountValue(Number(e.target.value) || 0)} />
              </div>
            </div>
            <div>
              <FieldLabel>Additional Charges (₹)</FieldLabel>
              <Input disabled={isFrozen} type="number" min="0" value={additionalCharges} onChange={(e) => setAdditionalCharges(Number(e.target.value) || 0)} />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs text-brand-text cursor-pointer">
                <input disabled={isFrozen} type="checkbox" checked={taxInclusive} onChange={(e) => setTaxInclusive(e.target.checked)} className="rounded" />
                Tax-Inclusive Pricing (Demo GST)
              </label>
            </div>
          </Card>

          {/* Line Items */}
          <Card className="overflow-hidden">
            <div className="p-3.5 border-b border-brand-border flex items-center justify-between bg-brand-surface-alt/30">
              <h3 className="text-sm font-bold font-heading">Room-wise Quotation Line Items ({lines.length})</h3>
              {!isFrozen && (
                <Button size="sm" variant="accent" onClick={addLine}>
                  <Plus className="w-3.5 h-3.5" /> Add Line Item
                </Button>
              )}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-brand-border bg-brand-surface-alt/40 text-brand-muted">
                    <th className="p-2.5 text-left">Room</th>
                    <th className="p-2.5 text-left min-w-[210px]">Item & Spec</th>
                    <th className="p-2.5 text-right w-16">Qty</th>
                    <th className="p-2.5 text-left w-16">Unit</th>
                    {showCosts && <th className="p-2.5 text-right w-24">Cost ₹</th>}
                    <th className="p-2.5 text-right w-24">Rate ₹</th>
                    <th className="p-2.5 text-center w-20">Optional</th>
                    <th className="p-2.5 text-right w-28">Amount ₹</th>
                    <th className="p-2.5 w-10"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border/60">
                  {lines.map((l, idx) => {
                    const out = calc.lines[idx];
                    return (
                      <tr key={l.id} className={!out?.includedInTotals ? 'opacity-50 bg-brand-surface-alt/20' : ''}>
                        <td className="p-2">
                          <Input disabled={isFrozen} value={l.roomName} onChange={(e) => updateLine(l.id, { roomName: e.target.value })} className="py-1 px-2 text-xs min-w-[115px]" />
                        </td>
                        <td className="p-2 space-y-1">
                          <Input disabled={isFrozen} value={l.itemName} onChange={(e) => updateLine(l.id, { itemName: e.target.value })} className="py-1 px-2 text-xs font-medium" />
                          <Input disabled={isFrozen} value={l.specification} onChange={(e) => updateLine(l.id, { specification: e.target.value })} className="py-1 px-2 text-[11px] text-brand-muted" />
                        </td>
                        <td className="p-2">
                          <Input disabled={isFrozen} type="number" min="0" value={l.quantity} onChange={(e) => updateLine(l.id, { quantity: Number(e.target.value) || 0 })} className="py-1 px-1.5 text-xs text-right" />
                        </td>
                        <td className="p-2">
                          <Input disabled={isFrozen} value={l.unit} onChange={(e) => updateLine(l.id, { unit: e.target.value })} className="py-1 px-1.5 text-xs" />
                        </td>
                        {showCosts && (
                          <td className="p-2">
                            <Input disabled={isFrozen} type="number" min="0" value={l.unitCost} onChange={(e) => updateLine(l.id, { unitCost: Number(e.target.value) || 0 })} className="py-1 px-1.5 text-xs text-right bg-brand-surface-alt/40" />
                          </td>
                        )}
                        <td className="p-2">
                          <Input disabled={isFrozen} type="number" min="0" value={l.sellingRate} onChange={(e) => updateLine(l.id, { sellingRate: Number(e.target.value) || 0 })} className="py-1 px-1.5 text-xs text-right font-medium" />
                        </td>
                        <td className="p-2 text-center">
                          <div className="flex flex-col items-center gap-0.5 text-[10px]">
                            <label className="inline-flex items-center gap-1">
                              <input disabled={isFrozen} type="checkbox" checked={l.isOptional} onChange={(e) => updateLine(l.id, { isOptional: e.target.checked })} />
                              Opt
                            </label>
                            {l.isOptional && (
                              <label className="inline-flex items-center gap-1 text-brand-success">
                                <input disabled={isFrozen} type="checkbox" checked={l.isSelected} onChange={(e) => updateLine(l.id, { isSelected: e.target.checked })} />
                                Include
                              </label>
                            )}
                          </div>
                        </td>
                        <td className="p-2 text-right font-semibold tabular-nums">
                          {out?.includedInTotals ? formatINR(out.netBeforeProjectDiscount) : 'Excluded'}
                        </td>
                        <td className="p-2">
                          {!isFrozen && (
                            <button onClick={() => removeLine(l.id)} className="text-brand-danger hover:opacity-80 p-1" title="Remove row">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <Card className="p-4">
            <FieldLabel>Terms & Conditions</FieldLabel>
            <Textarea disabled={isFrozen} rows={3} value={terms} onChange={(e) => setTerms(e.target.value)} />
          </Card>
        </div>

        {/* Live Summary Panel */}
        <div className="space-y-4">
          <Card className="p-4 space-y-2.5 sticky top-20">
            <h3 className="text-sm font-bold font-heading border-b border-brand-border pb-2">Quotation Summary</h3>
            <div className="space-y-1.5 text-xs">
              {Object.entries(calc.roomSubtotals).map(([room, val]) => (
                <div key={room} className="flex justify-between text-brand-muted">
                  <span className="truncate pr-2">{room}</span>
                  <span className="tabular-nums">{formatINR(val)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-brand-border pt-2 space-y-1.5 text-xs">
              <div className="flex justify-between"><span className="text-brand-muted">Subtotal</span><span className="tabular-nums font-medium">{formatINR(calc.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-brand-muted">Discounts</span><span className="tabular-nums text-brand-danger">- {formatINR(calc.totalLineDiscounts + calc.projectDiscount)}</span></div>
              <div className="flex justify-between"><span className="text-brand-muted">Additional Charges</span><span className="tabular-nums">{formatINR(calc.additionalCharges)}</span></div>
              <div className="flex justify-between"><span className="text-brand-muted">Taxable Amount</span><span className="tabular-nums">{formatINR(calc.taxableAmount)}</span></div>
              <div className="flex justify-between"><span className="text-brand-muted">Estimated GST</span><span className="tabular-nums">{formatINR(calc.totalTax)}</span></div>
              <div className="flex justify-between"><span className="text-brand-muted">Rounding Adj.</span><span className="tabular-nums">{formatINR(calc.roundingAdjustment, true)}</span></div>
            </div>
            <div className="p-3 rounded-xl bg-brand-primary text-white dark:text-[#191715] flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider">Final Total</span>
              <span className="text-lg font-bold font-heading tabular-nums">{formatINR(calc.finalTotal)}</span>
            </div>

            {showCosts && (
              <div className="mt-3 p-3 rounded-xl bg-brand-surface-alt border border-brand-border space-y-1 text-xs">
                <p className="font-bold text-[10px] uppercase tracking-wider text-brand-accent">Internal Only (Hidden in PDF)</p>
                <div className="flex justify-between"><span className="text-brand-muted">Est. Direct Cost</span><span className="tabular-nums">{formatINR(calc.estimatedDirectCost)}</span></div>
                <div className="flex justify-between"><span className="text-brand-muted">Est. Gross Profit</span><span className="tabular-nums font-semibold text-brand-success">{formatINR(calc.estimatedGrossProfit)}</span></div>
                <div className="flex justify-between"><span className="text-brand-muted">Gross Margin</span><span className="tabular-nums font-bold text-brand-primary">{calc.estimatedGrossMarginPercent.toFixed(1)}%</span></div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
