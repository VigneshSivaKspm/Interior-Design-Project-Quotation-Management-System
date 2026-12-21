import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { LayoutGrid, List, Plus, KanbanSquare } from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import type { Project, ProjectStatus } from '@/types/models';
import { formatINRCompact, formatINR, formatDate, generateId, formatRefNumber } from '@/utils/formatters';
import { DataTable, type DataColumn } from '@/components/tables/DataTable';
import { Button, Card, FieldLabel, Input, Modal, PageHeader, Select, StatusBadge } from '@/components/ui/primitives';

export const ProjectsPage: React.FC<{ filterMode?: 'all' | 'active' | 'completed' | 'pipeline' }> = ({
  filterMode = 'all',
}) => {
  const navigate = useNavigate();
  const activeUser = useAppStore((s) => s.activeUser);
  const allProjects = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const clients = useLiveQuery(() => db.clients.toArray(), []) ?? [];

  const [view, setView] = useState<'cards' | 'table' | 'pipeline'>(filterMode === 'pipeline' ? 'pipeline' : 'cards');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    clientId: '',
    propertyType: 'Apartment',
    city: 'Coimbatore',
    areaSqFt: '1650',
    designStyle: 'Contemporary',
    approvedValue: '1250000',
    assignedDesigner: 'Anjali Menon',
    projectManager: 'Arjun Subramanian',
  });

  const projects = useMemo(() => {
    if (filterMode === 'active') return allProjects.filter((p) => p.status !== 'Completed');
    if (filterMode === 'completed') return allProjects.filter((p) => p.status === 'Completed');
    return allProjects;
  }, [allProjects, filterMode]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = clients.find((c) => c.id === form.clientId) ?? clients[0];
    if (!client) {
      toast.error('Please add a client first.');
      return;
    }
    const now = new Date().toISOString();
    const ref = formatRefNumber('INT', allProjects.length + 1, new Date().getFullYear());
    const val = Number(form.approvedValue) || 0;
    const id = generateId();
    const newProj: Project = {
      id,
      referenceNumber: ref,
      name: form.name.trim(),
      clientId: client.id,
      clientName: client.name,
      propertyType: form.propertyType,
      projectType: 'Residential turnkey interiors',
      city: form.city,
      siteAddress: client.siteAddress,
      areaSqFt: Number(form.areaSqFt) || 1200,
      designStyle: form.designStyle,
      assignedDesigner: form.assignedDesigner,
      projectManager: form.projectManager,
      siteSupervisor: 'Murugan K',
      roomsCount: 4,
      approvedValue: val,
      budgetAmount: Math.round(val * 0.68),
      actualCost: 0,
      invoicedAmount: 0,
      collectedAmount: 0,
      physicalProgress: 5,
      startDate: now.slice(0, 10),
      targetCompletionDate: new Date(Date.now() + 75 * 86400000).toISOString().slice(0, 10),
      status: 'Planning',
      coverAccent: '#514438',
      createdAt: now,
      updatedAt: now,
    };
    await db.projects.add(newProj);
    await logActivity(activeUser, 'Created Project', 'Project', ref, `Created project ${newProj.name}`);
    toast.success(`Project ${ref} created.`);
    setOpen(false);
    navigate(`/projects/${id}`);
  };

  const columns: DataColumn<Project>[] = [
    { key: 'ref', header: 'Code', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
    { key: 'name', header: 'Project Name', accessor: (r) => r.name, className: 'font-semibold' },
    { key: 'client', header: 'Client', accessor: (r) => r.clientName },
    { key: 'city', header: 'City', accessor: (r) => r.city },
    { key: 'type', header: 'Property', accessor: (r) => r.propertyType },
    { key: 'designer', header: 'Designer', accessor: (r) => r.assignedDesigner },
    { key: 'value', header: 'Approved Value', accessor: (r) => r.approvedValue, render: (r) => formatINR(r.approvedValue), align: 'right' },
    { key: 'prog', header: 'Progress', accessor: (r) => r.physicalProgress, render: (r) => `${r.physicalProgress}%`, align: 'center' },
    { key: 'due', header: 'Target Date', accessor: (r) => formatDate(r.targetCompletionDate, 'dd MMM yy') },
    { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
  ];

  const pipelineCols: ProjectStatus[] = [
    'Planning',
    'Design in progress',
    'Awaiting design approval',
    'Procurement',
    'Production',
    'Installation in progress',
    'Snag rectification',
    'Completed',
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={
          filterMode === 'active'
            ? 'Active Projects'
            : filterMode === 'completed'
              ? 'Completed Projects'
              : filterMode === 'pipeline'
                ? 'Project Pipeline'
                : 'All Interior Projects'
        }
        subtitle={`${projects.length} projects • Portfolio value ${formatINRCompact(projects.reduce((s, p) => s + p.approvedValue, 0))}`}
        actions={
          <>
            <div className="inline-flex rounded-lg border border-brand-border bg-brand-surface p-0.5">
              <button
                onClick={() => setView('cards')}
                className={`p-1.5 rounded-md ${view === 'cards' ? 'bg-brand-primary text-white dark:text-[#191715]' : 'text-brand-muted'}`}
                title="Card view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setView('table')}
                className={`p-1.5 rounded-md ${view === 'table' ? 'bg-brand-primary text-white dark:text-[#191715]' : 'text-brand-muted'}`}
                title="Table view"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setView('pipeline')}
                className={`p-1.5 rounded-md ${view === 'pipeline' ? 'bg-brand-primary text-white dark:text-[#191715]' : 'text-brand-muted'}`}
                title="Pipeline view"
              >
                <KanbanSquare className="w-4 h-4" />
              </button>
            </div>
            <Button onClick={() => setOpen(true)}>
              <Plus className="w-4 h-4" /> New Project
            </Button>
          </>
        }
      />

      {view === 'table' && (
        <DataTable
          title="Interior Projects"
          data={projects}
          columns={columns}
          searchPlaceholder="Search project name, client, code, city..."
          statusFilterOptions={pipelineCols}
          getStatus={(r) => r.status}
          onRowClick={(r) => navigate(`/projects/${r.id}`)}
        />
      )}

      {view === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {projects.map((p) => (
            <Card key={p.id} className="overflow-hidden cursor-pointer hover:border-brand-accent hover:shadow-card transition-all">
              <div onClick={() => navigate(`/projects/${p.id}`)}>
                <div
                  className="h-32 p-4 flex flex-col justify-between text-white"
                  style={{ background: `linear-gradient(135deg, ${p.coverAccent || '#514438'} 0%, #24211E 100%)` }}
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono bg-black/25 px-2 py-0.5 rounded">{p.referenceNumber}</span>
                    <span className="bg-white/20 px-2 py-0.5 rounded-full">{p.designStyle}</span>
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-semibold leading-tight">{p.name}</h3>
                    <p className="text-xs text-white/80">{p.propertyType} • {p.city} • {p.areaSqFt} sq.ft</p>
                  </div>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-brand-text truncate">{p.clientName}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center py-2 rounded-lg bg-brand-surface-alt/50">
                    <div>
                      <p className="text-[10px] text-brand-muted">Contract</p>
                      <p className="text-xs font-bold tabular-nums">{formatINRCompact(p.approvedValue)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-brand-muted">Collected</p>
                      <p className="text-xs font-bold text-brand-success tabular-nums">{formatINRCompact(p.collectedAmount)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-brand-muted">Progress</p>
                      <p className="text-xs font-bold tabular-nums">{p.physicalProgress}%</p>
                    </div>
                  </div>
                  <div className="w-full h-1.5 bg-brand-surface-alt rounded-full overflow-hidden">
                    <div className="h-full bg-brand-accent rounded-full" style={{ width: `${p.physicalProgress}%` }} />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-brand-muted">
                    <span>Designer: {p.assignedDesigner}</span>
                    <span>Due {formatDate(p.targetCompletionDate, 'dd MMM yy')}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {view === 'pipeline' && (
        <div className="overflow-x-auto pb-3">
          <div className="flex gap-3.5 min-w-max">
            {pipelineCols.map((status) => {
              const items = projects.filter((p) => p.status === status);
              return (
                <div key={status} className="w-[260px] shrink-0 bg-brand-surface-alt/50 border border-brand-border rounded-xl p-3 space-y-2.5">
                  <div className="px-1">
                    <p className="text-xs font-bold uppercase tracking-wide text-brand-text">{status}</p>
                    <p className="text-[11px] text-brand-muted">{items.length} projects</p>
                  </div>
                  {items.map((p) => (
                    <Card key={p.id} className="p-3 cursor-pointer hover:border-brand-accent">
                      <div onClick={() => navigate(`/projects/${p.id}`)}>
                        <p className="text-[10px] font-mono text-brand-muted">{p.referenceNumber}</p>
                        <p className="text-sm font-semibold text-brand-text mt-0.5">{p.name}</p>
                        <p className="text-xs text-brand-muted">{p.clientName} • {p.city}</p>
                        <div className="flex items-center justify-between mt-2 text-xs">
                          <span className="font-bold text-brand-primary">{formatINRCompact(p.approvedValue)}</span>
                          <span>{p.physicalProgress}%</span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Create Interior Project">
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <FieldLabel required>Project Name</FieldLabel>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Banyan Courtyard Residence" />
          </div>
          <div>
            <FieldLabel required>Client</FieldLabel>
            <Select required value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })}>
              <option value="">Select client...</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.city})</option>)}
            </Select>
          </div>
          <div>
            <FieldLabel>Property Type</FieldLabel>
            <Select value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })}>
              {['Apartment', 'Villa', 'Independent house', 'Office', 'Retail showroom', 'Cafe'].map((t) => <option key={t}>{t}</option>)}
            </Select>
          </div>
          <div>
            <FieldLabel>Carpet Area (Sq.Ft)</FieldLabel>
            <Input type="number" value={form.areaSqFt} onChange={(e) => setForm({ ...form, areaSqFt: e.target.value })} />
          </div>
          <div>
            <FieldLabel>Estimated / Approved Value (INR)</FieldLabel>
            <Input type="number" value={form.approvedValue} onChange={(e) => setForm({ ...form, approvedValue: e.target.value })} />
          </div>
          <div>
            <FieldLabel>Design Style</FieldLabel>
            <Select value={form.designStyle} onChange={(e) => setForm({ ...form, designStyle: e.target.value })}>
              {['Contemporary', 'Modern', 'Minimalist', 'Luxury', 'Indian contemporary', 'Japandi', 'Scandinavian'].map((s) => <option key={s}>{s}</option>)}
            </Select>
          </div>
          <div>
            <FieldLabel>City</FieldLabel>
            <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Create Project</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
