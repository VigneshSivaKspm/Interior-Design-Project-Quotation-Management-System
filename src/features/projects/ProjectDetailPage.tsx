import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ArrowLeft, Layers, Palette, FileText, Wallet, AlertTriangle } from 'lucide-react';
import { db } from '@/database/db';
import { formatINR, formatINRCompact, formatDate } from '@/utils/formatters';
import { Button, Card, KpiCard, StatusBadge } from '@/components/ui/primitives';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'overview' | 'rooms' | 'designs' | 'quotations' | 'finance' | 'snags'>('overview');

  const project = useLiveQuery(() => (id ? db.projects.get(id) : undefined), [id]);
  const rooms = useLiveQuery(() => (id ? db.rooms.where('projectId').equals(id).toArray() : []), [id]) ?? [];
  const concepts = useLiveQuery(() => (id ? db.designConcepts.where('projectId').equals(id).toArray() : []), [id]) ?? [];
  const quotations = useLiveQuery(() => (id ? db.quotations.where('projectId').equals(id).toArray() : []), [id]) ?? [];
  const invoices = useLiveQuery(() => (id ? db.invoices.where('projectId').equals(id).toArray() : []), [id]) ?? [];
  const snags = useLiveQuery(() => (id ? db.snags.where('projectId').equals(id).toArray() : []), [id]) ?? [];
  const milestones = useLiveQuery(() => (id ? db.milestones.where('projectId').equals(id).toArray() : []), [id]) ?? [];

  if (!project) {
    return (
      <Card className="p-8 text-center">
        <p className="font-semibold">Project not found</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/projects')}>Back to Projects</Button>
      </Card>
    );
  }

  const grossProfit = project.approvedValue - project.budgetAmount;
  const tabs = [
    ['overview', 'Overview', Layers],
    ['rooms', `Rooms (${rooms.length})`, Layers],
    ['designs', `Designs (${concepts.length})`, Palette],
    ['quotations', `Quotations (${quotations.length})`, FileText],
    ['finance', `Finance (${invoices.length})`, Wallet],
    ['snags', `Snags (${snags.length})`, AlertTriangle],
  ] as const;

  return (
    <div className="space-y-5">
      <button onClick={() => navigate('/projects')} className="inline-flex items-center gap-1.5 text-xs text-brand-muted hover:text-brand-text">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to Projects
      </button>

      {/* Editorial Cover Banner */}
      <div
        className="rounded-2xl p-6 text-white shadow-card flex flex-col md:flex-row md:items-end justify-between gap-4"
        style={{ background: `linear-gradient(135deg, ${project.coverAccent || '#514438'} 0%, #1E1B18 100%)` }}
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
            <span className="font-mono bg-black/30 px-2 py-0.5 rounded">{project.referenceNumber}</span>
            <span className="bg-white/20 px-2.5 py-0.5 rounded-full">{project.propertyType}</span>
            <span className="bg-brand-accent/80 px-2.5 py-0.5 rounded-full">{project.designStyle}</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight">{project.name}</h1>
          <p className="text-sm text-white/80 mt-1">{project.clientName} • {project.siteAddress} • {project.areaSqFt} sq.ft</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="accent" size="sm" onClick={() => navigate('/quotations/new')}>+ Create Quotation</Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/design/mood-boards')}>Open Mood Boards</Button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Approved Contract" value={formatINRCompact(project.approvedValue)} sublabel={`Budget ${formatINRCompact(project.budgetAmount)}`} accent="primary" />
        <KpiCard label="Collected Amount" value={formatINRCompact(project.collectedAmount)} sublabel={`Invoiced ${formatINRCompact(project.invoicedAmount)}`} accent="success" />
        <KpiCard label="Physical Progress" value={`${project.physicalProgress}%`} sublabel={`Target ${formatDate(project.targetCompletionDate)}`} accent="accent" />
        <KpiCard label="Projected Gross Profit" value={formatINRCompact(grossProfit)} sublabel={`Actual Cost ${formatINRCompact(project.actualCost)}`} accent="info" />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-brand-border overflow-x-auto">
        {tabs.map(([key, label, Icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              tab === key ? 'border-brand-accent text-brand-primary' : 'border-transparent text-brand-muted hover:text-brand-text'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-bold font-heading">Project Details</h3>
            <div className="grid grid-cols-2 gap-y-2.5 text-xs">
              <span className="text-brand-muted">Project Status</span><span><StatusBadge status={project.status} /></span>
              <span className="text-brand-muted">Lead Designer</span><span className="font-medium">{project.assignedDesigner}</span>
              <span className="text-brand-muted">Project Manager</span><span className="font-medium">{project.projectManager}</span>
              <span className="text-brand-muted">Site Supervisor</span><span className="font-medium">{project.siteSupervisor}</span>
              <span className="text-brand-muted">Start Date</span><span>{formatDate(project.startDate)}</span>
              <span className="text-brand-muted">Target Completion</span><span>{formatDate(project.targetCompletionDate)}</span>
            </div>
          </Card>
          <Card className="p-5 space-y-3">
            <h3 className="text-sm font-bold font-heading">Key Milestones</h3>
            <div className="space-y-2.5">
              {milestones.length > 0 ? milestones.map((m) => (
                <div key={m.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{m.sequence}. {m.name}</span>
                    <StatusBadge status={m.status} />
                  </div>
                  <div className="w-full h-1.5 bg-brand-surface-alt rounded-full overflow-hidden">
                    <div className="h-full bg-brand-success rounded-full" style={{ width: `${m.progressPercent}%` }} />
                  </div>
                </div>
              )) : <p className="text-xs text-brand-muted">No milestones recorded yet.</p>}
            </div>
          </Card>
        </div>
      )}

      {tab === 'rooms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map((r) => (
            <Card key={r.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[10px] font-mono text-brand-muted">{r.referenceNumber} • {r.floor}</p>
                  <h4 className="font-bold text-sm">{r.roomName}</h4>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <p className="text-xs text-brand-muted font-mono">{r.lengthFt}' × {r.widthFt}' × {r.heightFt}' ({r.areaSqFt} sq.ft)</p>
              <div className="flex items-center justify-between text-xs pt-2 border-t border-brand-border/60">
                <span>Est: <strong>{formatINR(r.estimatedValue)}</strong></span>
                <span className="font-medium">{r.progress}%</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'designs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {concepts.map((c) => (
            <Card key={c.id} className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-mono text-brand-muted">{c.referenceNumber} • {c.revision}</p>
                  <h4 className="font-bold text-sm">{c.title}</h4>
                </div>
                <StatusBadge status={c.approvalStatus} />
              </div>
              <p className="text-xs text-brand-muted">{c.description}</p>
              <div className="flex items-center gap-2">
                {c.paletteHexes.map((hex) => (
                  <div key={hex} className="w-8 h-8 rounded-md border border-brand-border" style={{ backgroundColor: hex }} title={hex} />
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'quotations' && (
        <div className="space-y-2.5">
          {quotations.map((q) => (
            <Card key={q.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-brand-muted">{q.referenceNumber} • {q.revision}</p>
                <p className="font-bold text-sm">{q.title}</p>
                <p className="text-xs text-brand-muted">Valid until {formatDate(q.validityDate)}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="font-bold text-sm tabular-nums">{formatINR(q.finalAmount)}</p>
                  <StatusBadge status={q.status} />
                </div>
                <Button size="sm" variant="outline" onClick={() => navigate(`/quotations/${q.id}`)}>Open</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'finance' && (
        <div className="space-y-2.5">
          {invoices.map((inv) => (
            <Card key={inv.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-brand-muted">{inv.referenceNumber}</p>
                <p className="font-semibold text-sm">{inv.milestoneName || inv.invoiceType}</p>
                <p className="text-xs text-brand-muted">Due {formatDate(inv.dueDate)}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm tabular-nums">{formatINR(inv.totalAmount)}</p>
                <p className="text-[11px] text-brand-muted">Balance: {formatINR(inv.outstandingAmount)}</p>
                <StatusBadge status={inv.status} />
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'snags' && (
        <div className="space-y-2.5">
          {snags.map((s) => (
            <Card key={s.id} className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-brand-muted">{s.referenceNumber} • {s.roomName}</p>
                <p className="font-semibold text-sm">{s.description}</p>
                <p className="text-xs text-brand-muted">{s.furnitureItem} • Assigned to {s.assignedTo}</p>
              </div>
              <StatusBadge status={s.status} />
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
