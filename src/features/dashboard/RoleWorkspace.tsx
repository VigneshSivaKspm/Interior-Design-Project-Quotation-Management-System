import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAppStore } from '@/stores/useAppStore';
import { ROLE_DESCRIPTIONS } from '@/config/permissions';
import { db } from '@/database/db';
import { formatDate, formatINRCompact } from '@/utils/formatters';
import { Button, Card, KpiCard, PageHeader, StatusBadge } from '@/components/ui/primitives';

export const RoleWorkspace: React.FC = () => {
  const navigate = useNavigate();
  const { activeRole, activeUser } = useAppStore();
  const tasks = useLiveQuery(() => db.tasks.toArray(), []) ?? [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const approvals = useLiveQuery(() => db.approvals.filter((a) => a.status !== 'Approved').toArray(), []) ?? [];
  const enquiries = useLiveQuery(() => db.enquiries.filter((e) => e.status === 'New').toArray(), []) ?? [];

  return (
    <div className="space-y-5">
      <PageHeader
        title={`My Workspace — ${activeRole}`}
        subtitle={`Welcome, ${activeUser}. ${ROLE_DESCRIPTIONS[activeRole]}`}
        actions={<Button variant="accent" size="sm" onClick={() => navigate('/quotations/new')}>+ New Quotation</Button>}
      />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Active Projects" value={projects.filter((p) => p.status !== 'Completed').length} accent="primary" onClick={() => navigate('/projects/active')} />
        <KpiCard label="Open Tasks" value={tasks.filter((t) => t.status !== 'Completed').length} accent="info" onClick={() => navigate('/planning/tasks')} />
        <KpiCard label="Pending Approvals" value={approvals.length} accent="warning" onClick={() => navigate('/design/approvals')} />
        <KpiCard label="New Enquiries" value={enquiries.length} accent="accent" onClick={() => navigate('/enquiries')} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4 space-y-2.5">
          <h3 className="text-sm font-bold font-heading">Priority Tasks</h3>
          {tasks.slice(0, 6).map((t) => (
            <div key={t.id} className="p-2.5 rounded-lg bg-brand-surface-alt/50 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <p className="font-semibold truncate">{t.title}</p>
                <p className="text-brand-muted truncate">{t.projectName} • Due {formatDate(t.dueDate, 'dd MMM')}</p>
              </div>
              <StatusBadge status={t.priority} />
            </div>
          ))}
        </Card>
        <Card className="p-4 space-y-2.5">
          <h3 className="text-sm font-bold font-heading">Active Portfolio Snapshot</h3>
          {projects.slice(0, 6).map((p) => (
            <div
              key={p.id}
              onClick={() => navigate(`/projects/${p.id}`)}
              className="p-2.5 rounded-lg bg-brand-surface-alt/50 hover:bg-brand-surface-alt cursor-pointer flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <p className="font-semibold truncate">{p.name}</p>
                <p className="text-brand-muted truncate">{p.clientName} • {formatINRCompact(p.approvedValue)}</p>
              </div>
              <StatusBadge status={p.status} />
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
};
