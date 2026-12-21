import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { ArrowRight } from 'lucide-react';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import type { Enquiry, EnquiryStatus } from '@/types/models';
import { formatINRCompact, formatDate } from '@/utils/formatters';
import { Card, PageHeader, StatusBadge } from '@/components/ui/primitives';

const STAGES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Qualified',
  'Consultation scheduled',
  'Site visit scheduled',
  'Quotation submitted',
  'Negotiation',
  'Converted',
  'Lost',
];

export const LeadPipelinePage: React.FC = () => {
  const activeUser = useAppStore((s) => s.activeUser);
  const enquiries = useLiveQuery(() => db.enquiries.toArray(), []) ?? [];

  const moveStage = async (enq: Enquiry, next: EnquiryStatus) => {
    await db.enquiries.update(enq.id, { status: next, daysInStage: 0, updatedAt: new Date().toISOString() });
    await logActivity(activeUser, 'Moved Lead Stage', 'Enquiry', enq.referenceNumber, `${enq.status} → ${next}`);
    toast.success(`${enq.customerName} moved to ${next}`);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Visual Lead Pipeline"
        subtitle="Track potential interior project value across sales stages. Use quick-move controls on each card to advance opportunities."
      />

      <div className="overflow-x-auto pb-4">
        <div className="flex gap-3.5 min-w-max">
          {STAGES.map((stage, stageIdx) => {
            const items = enquiries.filter((e) => e.status === stage);
            const totalVal = items.reduce((s, e) => s + e.estimatedBudget, 0);
            const nextStage = STAGES[stageIdx + 1];
            return (
              <div
                key={stage}
                className="w-[270px] shrink-0 bg-brand-surface-alt/50 border border-brand-border rounded-xl p-3 flex flex-col max-h-[72vh]"
              >
                <div className="flex items-center justify-between mb-2.5 px-1">
                  <div>
                    <h3 className="text-xs font-bold text-brand-text uppercase tracking-wide">{stage}</h3>
                    <p className="text-[11px] text-brand-muted tabular-nums">
                      {items.length} leads • {formatINRCompact(totalVal)}
                    </p>
                  </div>
                </div>
                <div className="space-y-2.5 overflow-y-auto flex-1 pr-0.5">
                  {items.map((e) => (
                    <Card key={e.id} className="p-3 space-y-2 hover:border-brand-accent transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-brand-text leading-tight">{e.customerName}</p>
                        <StatusBadge status={e.priority} />
                      </div>
                      <p className="text-xs text-brand-muted">{e.propertyType} • {e.city}</p>
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-brand-border/60">
                        <span className="font-bold text-brand-primary tabular-nums">{formatINRCompact(e.estimatedBudget)}</span>
                        <span className="text-[10px] text-brand-muted">F/U {formatDate(e.nextFollowUpDate, 'dd MMM')}</span>
                      </div>
                      {nextStage && stage !== 'Lost' && stage !== 'Converted' && (
                        <button
                          onClick={() => moveStage(e, nextStage)}
                          className="w-full mt-1 py-1 px-2 rounded-md bg-brand-surface-alt hover:bg-brand-primary hover:text-white text-[11px] font-medium flex items-center justify-center gap-1 transition-colors"
                        >
                          Move to {nextStage} <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </Card>
                  ))}
                  {items.length === 0 && (
                    <p className="text-[11px] text-brand-muted text-center py-6 border border-dashed border-brand-border rounded-lg">
                      No leads in stage
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
