import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, FileDown, Printer } from 'lucide-react';
import { db } from '@/database/db';
import { BRANDING } from '@/config/branding';
import { exportQuotationPDF } from '@/services/export/exportService';
import type { Quotation } from '@/types/models';
import { formatINR, formatDate } from '@/utils/formatters';
import { Button, Card, Select } from '@/components/ui/primitives';

export const QuotationPreviewPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const q = useLiveQuery(() => (id ? db.quotations.get(id) : undefined), [id]);
  const [tpl, setTpl] = useState<Quotation['template']>('Signature Luxury');

  if (!q) {
    return (
      <Card className="p-8 text-center">
        <p className="font-semibold">Quotation not found</p>
        <Button variant="outline" className="mt-3" onClick={() => navigate('/quotations')}>Back</Button>
      </Card>
    );
  }

  const visibleLines = q.lines.filter((l) => !l.isOptional || l.isSelected);
  const grouped = visibleLines.reduce<Record<string, typeof visibleLines>>((acc, l) => {
    acc[l.roomName] = acc[l.roomName] ?? [];
    acc[l.roomName].push(l);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <button onClick={() => navigate(`/quotations/${q.id}`)} className="inline-flex items-center gap-1.5 text-xs text-brand-muted hover:text-brand-text">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Builder
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={tpl} onChange={(e) => setTpl(e.target.value as Quotation['template'])} className="w-auto py-1.5 text-xs">
            {['Signature Luxury', 'Contemporary Studio', 'Technical Detailed', 'Room-by-Room Presentation'].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="w-3.5 h-3.5" /> Print
          </Button>
          <Button variant="primary" size="sm" onClick={() => exportQuotationPDF(q)}>
            <FileDown className="w-3.5 h-3.5" /> Download PDF
          </Button>
        </div>
      </div>

      {/* Client-Facing Document Surface (NO internal costs or margins!) */}
      <div className="max-w-4xl mx-auto bg-white text-[#292522] border border-[#E1DAD1] rounded-2xl shadow-card overflow-hidden print-surface">
        {/* Cover Header */}
        <div
          className={`p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${
            tpl === 'Signature Luxury'
              ? 'bg-[#392E26] text-white border-b-4 border-[#B68B55]'
              : tpl === 'Contemporary Studio'
                ? 'bg-[#F7F5F1] text-[#292522] border-b border-[#E1DAD1]'
                : 'bg-[#514438] text-white'
          }`}
        >
          <div className="flex items-center gap-4">
            <img src={BRANDING.officialLogoUrl} alt="Legendary One" className="w-14 h-14 object-contain bg-white rounded-lg p-1.5" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] opacity-75">Client Proposal • {tpl}</p>
              <h1 className="font-serif text-3xl font-semibold leading-tight mt-0.5">{q.projectName}</h1>
              <p className="text-xs opacity-80 mt-1">{BRANDING.fullName}</p>
            </div>
          </div>
          <div className="text-left sm:text-right text-xs space-y-1">
            <p className="font-mono text-sm font-bold">{q.referenceNumber} ({q.revision})</p>
            <p>Date: {formatDate(q.quotationDate)}</p>
            <p>Valid Until: {formatDate(q.validityDate)}</p>
            <p className="inline-block px-2 py-0.5 rounded bg-[#B68B55]/30 text-[10px] font-semibold uppercase">{q.status}</p>
          </div>
        </div>

        {/* Client Info */}
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#F7F5F1] border border-[#E1DAD1] text-xs">
            <div>
              <p className="uppercase tracking-wider text-[10px] text-[#746D65] font-semibold">Prepared For</p>
              <p className="font-bold text-sm mt-0.5">{q.clientName}</p>
              <p className="text-[#746D65]">{q.propertyType} Interior Works</p>
            </div>
            <div>
              <p className="uppercase tracking-wider text-[10px] text-[#746D65] font-semibold">Studio Contact</p>
              <p className="font-bold text-sm mt-0.5">{BRANDING.shortName}</p>
              <p className="text-[#746D65]">{BRANDING.defaultAddress}</p>
            </div>
          </div>

          {/* Room-by-Room Breakdown */}
          <div className="space-y-5">
            {Object.entries(grouped).map(([room, items]) => {
              const roomTotal = items.reduce((s, i) => s + i.quantity * i.sellingRate, 0);
              return (
                <div key={room}>
                  <div className="flex items-center justify-between border-b border-[#514438]/30 pb-1.5 mb-2">
                    <h3 className="font-serif text-xl font-semibold text-[#514438]">{room}</h3>
                    <span className="text-sm font-bold tabular-nums">{formatINR(roomTotal)}</span>
                  </div>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-[#746D65] border-b border-[#E1DAD1]">
                        <th className="py-1.5 text-left">Item & Specification</th>
                        <th className="py-1.5 text-right w-16">Qty</th>
                        <th className="py-1.5 text-center w-16">Unit</th>
                        <th className="py-1.5 text-right w-24">Rate</th>
                        <th className="py-1.5 text-right w-28">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEE9E2]">
                      {items.map((l) => (
                        <tr key={l.id}>
                          <td className="py-2 pr-3">
                            <p className="font-semibold text-[#292522]">{l.itemName}</p>
                            <p className="text-[11px] text-[#746D65]">{l.specification}</p>
                          </td>
                          <td className="py-2 text-right tabular-nums">{l.quantity}</td>
                          <td className="py-2 text-center">{l.unit}</td>
                          <td className="py-2 text-right tabular-nums">{formatINR(l.sellingRate)}</td>
                          <td className="py-2 text-right font-semibold tabular-nums">{formatINR(l.quantity * l.sellingRate)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>

          {/* Totals & Payment Schedule */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-[#E1DAD1]">
            <div className="space-y-2 text-xs">
              <h4 className="font-bold uppercase tracking-wider text-[11px] text-[#514438]">Payment Milestones</h4>
              {q.paymentMilestones.map((m) => (
                <div key={m.id} className="flex justify-between py-1 border-b border-[#EEE9E2]">
                  <span>{m.name} ({m.trigger})</span>
                  <span className="font-semibold">{m.percentage}%</span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between"><span className="text-[#746D65]">Subtotal</span><span className="tabular-nums">{formatINR(q.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-[#746D65]">Discount</span><span className="tabular-nums">- {formatINR(q.discountAmount)}</span></div>
              <div className="flex justify-between"><span className="text-[#746D65]">Additional Charges</span><span className="tabular-nums">{formatINR(q.additionalCharges)}</span></div>
              <div className="flex justify-between"><span className="text-[#746D65]">Taxable Value</span><span className="tabular-nums">{formatINR(q.taxableAmount)}</span></div>
              <div className="flex justify-between"><span className="text-[#746D65]">Estimated GST</span><span className="tabular-nums">{formatINR(q.taxAmount)}</span></div>
              <div className="mt-2 p-3 rounded-lg bg-[#514438] text-white flex justify-between items-center text-sm font-bold">
                <span>GRAND TOTAL</span>
                <span className="tabular-nums">{formatINR(q.finalAmount)}</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-[#746D65] border-t border-[#E1DAD1] pt-4 flex flex-col sm:flex-row justify-between gap-2">
            <span>Internal costs, purchase rates & margins are strictly excluded from client-facing proposals.</span>
            <span>{BRANDING.poweredBy}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
