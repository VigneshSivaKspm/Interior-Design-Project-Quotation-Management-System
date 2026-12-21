import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { CheckCircle2, LayoutGrid, List, Star } from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { calculateCuttingListEstimate, calculateGrossMarginPercent, calculateMarkupPercent } from '@/services/calculations/engine';
import { formatINR, formatINRCompact, formatDate } from '@/utils/formatters';
import { DataTable, type DataColumn } from '@/components/tables/DataTable';
import { Button, Card, KpiCard, PageHeader, StatusBadge } from '@/components/ui/primitives';

// Generic helper to render a live Dexie table
export function SimpleTablePage<T extends { id: string }>({
  title,
  subtitle,
  queryFn,
  columns,
  statusOptions,
  getStatus,
  searchPlaceholder,
  kpis,
}: {
  title: string;
  subtitle: string;
  queryFn: () => Promise<T[]>;
  columns: DataColumn<T>[];
  statusOptions?: string[];
  getStatus?: (r: T) => string;
  searchPlaceholder?: string;
  kpis?: (rows: T[]) => React.ReactNode;
}) {
  const rows = useLiveQuery(queryFn, []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title={title} subtitle={subtitle} />
      {kpis && <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">{kpis(rows)}</div>}
      <DataTable
        title={title}
        data={rows}
        columns={columns}
        statusFilterOptions={statusOptions}
        getStatus={getStatus}
        searchPlaceholder={searchPlaceholder}
      />
    </div>
  );
}

// ==================================================
// MATERIAL LIBRARY (GRID + TABLE WITH SWATCHES)
// ==================================================
export const MaterialLibraryPage: React.FC = () => {
  const materials = useLiveQuery(() => db.materials.toArray(), []) ?? [];
  const [view, setView] = useState<'grid' | 'table'>('grid');
  return (
    <div className="space-y-4">
      <PageHeader
        title="Material Library"
        subtitle="Catalogue of boards, laminates, veneers, hardware, countertops, paints & lighting with live stock balances."
        actions={
          <div className="inline-flex rounded-lg border border-brand-border bg-brand-surface p-0.5">
            <button onClick={() => setView('grid')} className={`p-1.5 rounded ${view === 'grid' ? 'bg-brand-primary text-white dark:text-[#191715]' : 'text-brand-muted'}`}><LayoutGrid className="w-4 h-4" /></button>
            <button onClick={() => setView('table')} className={`p-1.5 rounded ${view === 'table' ? 'bg-brand-primary text-white dark:text-[#191715]' : 'text-brand-muted'}`}><List className="w-4 h-4" /></button>
          </div>
        }
      />
      {view === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {materials.map((m) => (
            <Card key={m.id} className="overflow-hidden">
              <div className="h-24 relative border-b border-brand-border" style={{ backgroundColor: m.hexColor }}>
                <span className="absolute top-2 left-2 text-[10px] font-mono bg-white/85 text-[#292522] px-1.5 py-0.5 rounded">{m.referenceNumber}</span>
                <span className="absolute top-2 right-2"><StatusBadge status={m.status} /></span>
              </div>
              <div className="p-3.5 space-y-1.5">
                <p className="text-xs text-brand-muted">{m.category} • {m.brand}</p>
                <h3 className="text-sm font-bold text-brand-text leading-snug">{m.name}</h3>
                <p className="text-[11px] text-brand-muted">{m.finish} • {m.thickness} • {m.size}</p>
                <div className="flex items-center justify-between pt-2 border-t border-brand-border/60 text-xs">
                  <span className="font-bold text-brand-primary tabular-nums">{formatINR(m.sellingRate)} / {m.unit}</span>
                  <span className="text-brand-muted">Stock: <strong>{m.stockQty - m.reservedQty}</strong></span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <DataTable
          title="Material Library"
          data={materials}
          statusFilterOptions={['Active', 'Low Stock', 'Discontinued']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Code', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'name', header: 'Material', accessor: (r) => r.name, className: 'font-medium' },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'brand', header: 'Brand', accessor: (r) => r.brand },
            { key: 'fin', header: 'Finish', accessor: (r) => r.finish },
            { key: 'buy', header: 'Purchase ₹', accessor: (r) => r.purchaseRate, render: (r) => formatINR(r.purchaseRate), align: 'right' },
            { key: 'sell', header: 'Selling ₹', accessor: (r) => r.sellingRate, render: (r) => formatINR(r.sellingRate), align: 'right' },
            { key: 'avail', header: 'Avail. Stock', accessor: (r) => Math.max(0, r.stockQty - r.reservedQty), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      )}
    </div>
  );
};

// ==================================================
// COLOUR PALETTES
// ==================================================
export const ColourPalettesPage: React.FC = () => {
  const palettes = useLiveQuery(() => db.colourPalettes.toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="Colour Palettes" subtitle="Curated studio palettes with HEX swatches for rooms, mood boards, and client sign-off." />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {palettes.map((p) => (
          <Card key={p.id} className="p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-base font-heading">{p.name}</h3>
                <p className="text-xs text-brand-muted">{p.projectName} • {p.designStyle}</p>
              </div>
              <StatusBadge status={p.approvalStatus} />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {p.colors.map((c) => (
                <button
                  key={c.hex + c.role}
                  onClick={() => {
                    navigator.clipboard?.writeText(c.hex);
                    toast.success(`Copied ${c.hex} (${c.name})`);
                  }}
                  className="text-left rounded-lg overflow-hidden border border-brand-border hover:border-brand-accent transition-colors"
                >
                  <div className="h-14" style={{ backgroundColor: c.hex }} />
                  <div className="p-2 text-[11px]">
                    <p className="font-semibold text-brand-text truncate">{c.name}</p>
                    <p className="font-mono text-brand-muted">{c.hex} • {c.role}</p>
                  </div>
                </button>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ==================================================
// 3D RENDER GALLERY
// ==================================================
export const RenderGalleryPage: React.FC = () => {
  const renders = useLiveQuery(() => db.renders.toArray(), []) ?? [];
  return (
    <div className="space-y-4">
      <PageHeader title="3D Render & Presentation Gallery" subtitle="Organized room-wise concept presentation cards (demonstration preview placeholders)." />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {renders.map((r) => (
          <Card key={r.id} className="overflow-hidden">
            <div
              className="h-36 p-4 flex flex-col justify-between text-white relative"
              style={{ background: `linear-gradient(135deg, ${r.accentColor} 0%, ${r.secondaryColor} 100%)` }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono bg-black/30 px-2 py-0.5 rounded">{r.referenceNumber}</span>
                {r.isFavourite && <Star className="w-4 h-4 fill-amber-300 text-amber-300" />}
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider opacity-85">{r.category}</p>
                <p className="font-serif text-lg font-semibold leading-tight">{r.title}</p>
              </div>
            </div>
            <div className="p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium truncate pr-2">{r.projectName}</span>
                <StatusBadge status={r.approvalStatus} />
              </div>
              <p className="text-[11px] text-brand-muted">Designer: {r.designer} • Rev {r.revision}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ==================================================
// CUTTING LISTS WITH LIVE SHEET ESTIMATE
// ==================================================
export const CuttingListsPage: React.FC = () => {
  const panels = useLiveQuery(() => db.cuttingLists.toArray(), []) ?? [];
  const est = useMemo(
    () => calculateCuttingListEstimate(panels.map((p) => ({ lengthMm: p.lengthMm, widthMm: p.widthMm, quantity: p.quantity })), 2440, 1220, 12),
    [panels],
  );
  return (
    <div className="space-y-4">
      <PageHeader title="Cutting Lists & Sheet Estimate" subtitle="Area-based theoretical sheet requirements (8×4 ft board, 12% wastage estimate). Not CNC-optimized." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Total Panels" value={panels.reduce((s, p) => s + p.quantity, 0)} sublabel={`${panels.length} line entries`} />
        <KpiCard label="Net Panel Area" value={`${est.totalPanelAreaSqFt} Sq.Ft`} accent="info" />
        <KpiCard label="Gross Area (+12%)" value={`${est.grossAreaSqFt} Sq.Ft`} accent="warning" />
        <KpiCard label="Est. 8×4 ft Sheets" value={est.estimatedSheets} sublabel="Rounded upward" accent="accent" />
      </div>
      <DataTable
        title="Cutting List Panels"
        data={panels}
        statusFilterOptions={['Planned', 'Cut', 'Edge Banded', 'Complete']}
        getStatus={(r) => r.status}
        columns={[
          { key: 'ref', header: 'Panel #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
          { key: 'wo', header: 'Work Order', accessor: (r) => r.workOrderRef, className: 'font-mono text-xs' },
          { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
          { key: 'panel', header: 'Panel Name', accessor: (r) => r.panelName, className: 'font-medium' },
          { key: 'mat', header: 'Material', accessor: (r) => r.material },
          { key: 'dim', header: 'L × W × T (mm)', accessor: (r) => `${r.lengthMm} × ${r.widthMm} × ${r.thicknessMm}`, className: 'font-mono text-xs' },
          { key: 'qty', header: 'Qty', accessor: (r) => r.quantity, align: 'center' },
          { key: 'grain', header: 'Grain', accessor: (r) => r.grainDirection },
          { key: 'edge', header: 'Edge Band', accessor: (r) => r.edgeBand },
          { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
};

// ==================================================
// CLIENT APPROVALS WITH ONE-CLICK LOCAL APPROVAL
// ==================================================
export const ApprovalsPage: React.FC = () => {
  const activeUser = useAppStore((s) => s.activeUser);
  const approvals = useLiveQuery(() => db.approvals.toArray(), []) ?? [];
  const approve = async (id: string, ref: string, proj: string) => {
    await db.approvals.update(id, { status: 'Approved', updatedAt: new Date().toISOString() });
    await logActivity(activeUser, 'Recorded Approval', 'Approval', ref, 'Locally recorded demo client approval.', proj);
    toast.success(`${ref} marked Approved (Local Demo).`);
  };
  return (
    <div className="space-y-4">
      <PageHeader title="Client Approval Centre" subtitle="Track design, material, drawing, and quotation approvals. All approvals are locally recorded demo actions." />
      <DataTable
        title="Client Approvals"
        data={approvals}
        statusFilterOptions={['Requested', 'Under review', 'Approved', 'Changes requested', 'Rejected']}
        getStatus={(r) => r.status}
        columns={[
          { key: 'ref', header: 'Ref #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
          { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
          { key: 'room', header: 'Room', accessor: (r) => r.roomName ?? '—' },
          { key: 'type', header: 'Approval Type', accessor: (r) => r.approvalType },
          { key: 'rel', header: 'Related Doc', accessor: (r) => r.relatedRef, className: 'font-mono text-xs' },
          { key: 'due', header: 'Due Date', accessor: (r) => formatDate(r.dueDate, 'dd MMM yy') },
          { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          {
            key: 'act',
            header: 'Action',
            sortable: false,
            exportable: false,
            accessor: () => '',
            render: (r) =>
              r.status !== 'Approved' ? (
                <Button size="sm" variant="outline" onClick={() => approve(r.id, r.referenceNumber, r.projectName)}>
                  <CheckCircle2 className="w-3.5 h-3.5 text-brand-success" /> Approve
                </Button>
              ) : (
                <span className="text-[11px] text-brand-muted">Signed Off</span>
              ),
          },
        ]}
      />
    </div>
  );
};

// ==================================================
// RATE LIBRARY (MARKUP VS MARGIN)
// ==================================================
export const RateLibraryPage: React.FC = () => (
  <SimpleTablePage
    title="Estimation Rate Library"
    subtitle="Centralized material, labour, hardware, markup %, and gross margin % reference rates."
    queryFn={() => db.rates.toArray()}
    statusOptions={['Active', 'Archived']}
    getStatus={(r) => r.status}
    columns={[
      { key: 'ref', header: 'Rate #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
      { key: 'name', header: 'Item / Service', accessor: (r) => r.name, className: 'font-medium' },
      { key: 'cat', header: 'Category', accessor: (r) => r.category },
      { key: 'unit', header: 'Unit', accessor: (r) => r.unit },
      { key: 'cost', header: 'Total Cost', accessor: (r) => r.totalCost, render: (r) => formatINR(r.totalCost), align: 'right' },
      { key: 'sell', header: 'Selling Rate', accessor: (r) => r.sellingRate, render: (r) => formatINR(r.sellingRate), align: 'right' },
      { key: 'markup', header: 'Markup %', accessor: (r) => calculateMarkupPercent(r.totalCost, r.sellingRate), render: (r) => `${calculateMarkupPercent(r.totalCost, r.sellingRate)}%`, align: 'right' },
      { key: 'margin', header: 'Margin %', accessor: (r) => calculateGrossMarginPercent(r.totalCost, r.sellingRate), render: (r) => <span className="font-semibold text-brand-success">{calculateGrossMarginPercent(r.totalCost, r.sellingRate)}%</span>, align: 'right' },
      { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
    ]}
  />
);

// ==================================================
// PROJECT PROFITABILITY
// ==================================================
export const ProfitabilityPage: React.FC = () => {
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const rows = useMemo(
    () =>
      projects.map((p) => {
        const profit = p.approvedValue - p.budgetAmount;
        const margin = calculateGrossMarginPercent(p.budgetAmount, p.approvedValue);
        const variance = p.budgetAmount - p.actualCost;
        return { ...p, profit, margin, variance };
      }),
    [projects],
  );
  const totVal = rows.reduce((s, r) => s + r.approvedValue, 0);
  const totCost = rows.reduce((s, r) => s + r.actualCost, 0);
  const totProfit = rows.reduce((s, r) => s + r.profit, 0);
  return (
    <div className="space-y-4">
      <PageHeader title="Project Profitability Analysis" subtitle="Internal financial analysis comparing contract revenue, budgets, actual recognized costs, and projected margins." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard label="Total Contract Value" value={formatINRCompact(totVal)} accent="primary" />
        <KpiCard label="Recognized Actual Cost" value={formatINRCompact(totCost)} accent="warning" />
        <KpiCard label="Projected Gross Profit" value={formatINRCompact(totProfit)} accent="success" />
        <KpiCard label="Avg Gross Margin" value={`${calculateGrossMarginPercent(totVal - totProfit, totVal).toFixed(1)}%`} accent="accent" />
      </div>
      <DataTable
        title="Project Profitability"
        data={rows}
        columns={[
          { key: 'ref', header: 'Code', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
          { key: 'name', header: 'Project', accessor: (r) => r.name, className: 'font-medium' },
          { key: 'val', header: 'Contract Value', accessor: (r) => r.approvedValue, render: (r) => formatINR(r.approvedValue), align: 'right' },
          { key: 'bud', header: 'Budget', accessor: (r) => r.budgetAmount, render: (r) => formatINR(r.budgetAmount), align: 'right' },
          { key: 'act', header: 'Actual Cost', accessor: (r) => r.actualCost, render: (r) => formatINR(r.actualCost), align: 'right' },
          { key: 'var', header: 'Budget Rem.', accessor: (r) => r.variance, render: (r) => formatINR(r.variance), align: 'right' },
          { key: 'prof', header: 'Proj. Profit', accessor: (r) => r.profit, render: (r) => <span className="font-bold text-brand-success">{formatINR(r.profit)}</span>, align: 'right' },
          { key: 'mgn', header: 'Margin %', accessor: (r) => r.margin, render: (r) => `${r.margin}%`, align: 'right' },
        ]}
      />
    </div>
  );
};

// ==================================================
// NOTIFICATIONS PAGE
// ==================================================
export const NotificationsPage: React.FC = () => {
  const notifications = useLiveQuery(() => db.notifications.toArray(), []) ?? [];
  const markAllRead = async () => {
    await db.notifications.toCollection().modify({ isRead: true });
    toast.success('All notifications marked as read.');
  };
  return (
    <div className="space-y-4">
      <PageHeader
        title="Notification Centre"
        subtitle="Dynamic operational alerts derived from stored interior studio records."
        actions={<Button variant="outline" size="sm" onClick={markAllRead}>Mark All Read</Button>}
      />
      <div className="space-y-2.5">
        {notifications.map((n) => (
          <Card key={n.id} className={`p-4 flex items-start justify-between gap-3 ${!n.isRead ? 'border-l-4 border-l-brand-accent' : 'opacity-75'}`}>
            <div>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-brand-text">{n.title}</p>
                <StatusBadge status={n.priority} />
                <span className="text-[10px] uppercase tracking-wider text-brand-muted">{n.category}</span>
              </div>
              <p className="text-xs text-brand-muted mt-1">{n.description}</p>
            </div>
            {!n.isRead && (
              <Button size="sm" variant="ghost" onClick={() => db.notifications.update(n.id, { isRead: true })}>
                Mark read
              </Button>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
};
