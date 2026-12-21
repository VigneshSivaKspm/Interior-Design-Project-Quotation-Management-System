import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import {
  FolderKanban,
  Users,
  FileText,
  IndianRupee,
  TrendingUp,
  Palette,
  Hammer,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { db } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { canViewProfitability } from '@/config/permissions';
import { formatINRCompact, formatDate } from '@/utils/formatters';
import { Button, Card, KpiCard, PageHeader, Select, StatusBadge } from '@/components/ui/primitives';

const CHART_COLORS = ['#514438', '#B68B55', '#3D795B', '#527A94', '#827566', '#B7791F', '#B54747'];

export const StudioDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { activeProjectId, activeBranchId, activeRole } = useAppStore();
  const showProfit = canViewProfitability(activeRole);
  const [period, setPeriod] = useState('This Financial Year');

  const projectsAll = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const enquiriesAll = useLiveQuery(() => db.enquiries.toArray(), []) ?? [];
  const quotationsAll = useLiveQuery(() => db.quotations.toArray(), []) ?? [];
  const invoicesAll = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const paymentsAll = useLiveQuery(() => db.payments.toArray(), []) ?? [];
  const approvalsAll = useLiveQuery(() => db.approvals.toArray(), []) ?? [];
  const snagsAll = useLiveQuery(() => db.snags.toArray(), []) ?? [];
  const installationsAll = useLiveQuery(() => db.installations.toArray(), []) ?? [];
  const consultationsAll = useLiveQuery(() => db.consultations.toArray(), []) ?? [];
  const workOrdersAll = useLiveQuery(() => db.workOrders.toArray(), []) ?? [];
  const materialsAll = useLiveQuery(() => db.materials.toArray(), []) ?? [];

  const projects = useMemo(
    () =>
      projectsAll.filter((p) => {
        if (activeBranchId !== 'ALL' && p.branchId !== activeBranchId) return false;
        if (activeProjectId !== 'ALL' && p.id !== activeProjectId) return false;
        return true;
      }),
    [projectsAll, activeBranchId, activeProjectId],
  );

  const projectIds = useMemo(() => new Set(projects.map((p) => p.id)), [projects]);

  const quotations = useMemo(
    () => quotationsAll.filter((q) => (activeProjectId === 'ALL' ? !q.projectId || projectIds.has(q.projectId) : q.projectId === activeProjectId)),
    [quotationsAll, activeProjectId, projectIds],
  );

  const invoices = useMemo(
    () => invoicesAll.filter((inv) => (activeProjectId === 'ALL' ? projectIds.has(inv.projectId) : inv.projectId === activeProjectId)),
    [invoicesAll, activeProjectId, projectIds],
  );

  const payments = useMemo(
    () => paymentsAll.filter((p) => (activeProjectId === 'ALL' ? projectIds.has(p.projectId) : p.projectId === activeProjectId)),
    [paymentsAll, activeProjectId, projectIds],
  );

  const approvals = useMemo(
    () => approvalsAll.filter((a) => (activeProjectId === 'ALL' ? projectIds.has(a.projectId) : a.projectId === activeProjectId)),
    [approvalsAll, activeProjectId, projectIds],
  );

  const snags = useMemo(
    () => snagsAll.filter((s) => (activeProjectId === 'ALL' ? projectIds.has(s.projectId) : s.projectId === activeProjectId)),
    [snagsAll, activeProjectId, projectIds],
  );

  const installations = useMemo(
    () => installationsAll.filter((i) => (activeProjectId === 'ALL' ? projectIds.has(i.projectId) : i.projectId === activeProjectId)),
    [installationsAll, activeProjectId, projectIds],
  );

  const metrics = useMemo(() => {
    const activeProjects = projects.filter((p) => p.status !== 'Completed').length;
    const approvedValue = projects.reduce((s, p) => s + p.approvedValue, 0);
    const totalBudget = projects.reduce((s, p) => s + p.budgetAmount, 0);
    const totalActualCost = projects.reduce((s, p) => s + p.actualCost, 0);
    const pendingQuotes = quotations.filter((q) =>
      ['Internal review', 'Issued locally', 'Revision requested', 'Negotiation'].includes(q.status),
    );
    const pendingQuoteVal = pendingQuotes.reduce((s, q) => s + q.finalAmount, 0);
    const invoicedTotal = invoices.reduce((s, i) => s + i.totalAmount, 0);
    const collectedTotal = payments.reduce((s, p) => s + p.amount, 0);
    const receivables = invoices.reduce((s, i) => s + i.outstandingAmount, 0);
    const awaitingDesignApproval = approvals.filter((a) => a.status === 'Requested' || a.status === 'Under review').length;
    const openSnags = snags.filter((s) => s.status !== 'Closed').length;
    const projectedGrossProfit = approvedValue - totalBudget;
    const newEnquiries = enquiriesAll.filter((e) => e.status === 'New').length;
    const convertedEnquiries = enquiriesAll.filter((e) => e.status === 'Converted').length;
    const conversionRate = enquiriesAll.length > 0 ? Math.round((convertedEnquiries / enquiriesAll.length) * 100) : 0;
    const acceptedQuotes = quotations.filter((q) => q.status === 'Accepted').length;
    const acceptanceRate = quotations.length > 0 ? Math.round((acceptedQuotes / quotations.length) * 100) : 0;
    const avgProjectValue = projects.length > 0 ? approvedValue / projects.length : 0;
    const lowStock = materialsAll.filter((m) => m.stockQty < m.reorderLevel).length;
    const activeWorkOrders = workOrdersAll.filter((w) => w.status === 'In production').length;

    return {
      activeProjects,
      approvedValue,
      totalBudget,
      totalActualCost,
      pendingQuoteCount: pendingQuotes.length,
      pendingQuoteVal,
      invoicedTotal,
      collectedTotal,
      receivables,
      awaitingDesignApproval,
      openSnags,
      projectedGrossProfit,
      newEnquiries,
      conversionRate,
      acceptanceRate,
      avgProjectValue,
      lowStock,
      activeWorkOrders,
      scheduledInstallations: installations.filter((i) => i.status === 'Scheduled' || i.status === 'In progress').length,
    };
  }, [projects, quotations, invoices, payments, approvals, snags, enquiriesAll, materialsAll, workOrdersAll, installations]);

  // Charts data
  const leadSourceData = useMemo(() => {
    const map: Record<string, number> = {};
    enquiriesAll.forEach((e) => {
      map[e.leadSource] = (map[e.leadSource] ?? 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [enquiriesAll]);

  const quoteStatusData = useMemo(() => {
    const map: Record<string, number> = {};
    quotations.forEach((q) => {
      map[q.status] = (map[q.status] ?? 0) + 1;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [quotations]);

  const projectBudgetVsActual = useMemo(
    () =>
      projects.slice(0, 7).map((p) => ({
        name: p.name.length > 16 ? p.name.slice(0, 14) + '…' : p.name,
        Budget: Math.round(p.budgetAmount / 100000 * 10) / 10,
        Actual: Math.round(p.actualCost / 100000 * 10) / 10,
        Value: Math.round(p.approvedValue / 100000 * 10) / 10,
      })),
    [projects],
  );

  const categoryValueData = useMemo(() => {
    const map: Record<string, number> = {};
    projects.forEach((p) => {
      map[p.propertyType] = (map[p.propertyType] ?? 0) + p.approvedValue;
    });
    return Object.entries(map)
      .map(([name, val]) => ({ name, Lakhs: Math.round(val / 100000 * 10) / 10 }))
      .sort((a, b) => b.Lakhs - a.Lakhs)
      .slice(0, 6);
  }, [projects]);

  const monthlyCashflowData = useMemo(
    () => [
      { month: 'Jul', Quoted: 38, Accepted: 24, Collected: 19 },
      { month: 'Aug', Quoted: 46, Accepted: 31, Collected: 25 },
      { month: 'Sep', Quoted: 52, Accepted: 36, Collected: 29 },
      { month: 'Oct', Quoted: 44, Accepted: 33, Collected: 31 },
      { month: 'Nov', Quoted: 61, Accepted: 42, Collected: 36 },
      { month: 'Dec', Quoted: 68, Accepted: 48, Collected: 40 },
    ],
    [],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Studio Dashboard"
        subtitle={`Real-time interior design operations • ${activeProjectId === 'ALL' ? `${projects.length} projects in scope` : projects[0]?.name ?? 'Selected Project'}`}
        actions={
          <>
            <Select value={period} onChange={(e) => setPeriod(e.target.value)} className="w-auto py-1.5 text-xs">
              {['Today', 'This Week', 'This Month', 'This Quarter', 'This Financial Year', 'Last 90 Days'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </Select>
            <Button variant="accent" size="sm" onClick={() => navigate('/quotations/new')}>
              + New Quotation
            </Button>
          </>
        }
      />

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <KpiCard
          label="Active Interior Projects"
          value={metrics.activeProjects}
          sublabel={`${projects.length} total in portfolio`}
          icon={<FolderKanban className="w-4 h-4" />}
          accent="primary"
          onClick={() => navigate('/projects/active')}
        />
        <KpiCard
          label="Approved Project Value"
          value={formatINRCompact(metrics.approvedValue)}
          sublabel={`Avg ${formatINRCompact(metrics.avgProjectValue)} / project`}
          icon={<IndianRupee className="w-4 h-4" />}
          accent="accent"
          onClick={() => navigate('/projects')}
        />
        <KpiCard
          label="Quotations Awaiting Approval"
          value={metrics.pendingQuoteCount}
          sublabel={`${formatINRCompact(metrics.pendingQuoteVal)} pending value`}
          icon={<FileText className="w-4 h-4" />}
          accent="warning"
          onClick={() => navigate('/quotations')}
        />
        <KpiCard
          label="Outstanding Receivables"
          value={formatINRCompact(metrics.receivables)}
          sublabel={`${formatINRCompact(metrics.collectedTotal)} collected`}
          icon={<TrendingUp className="w-4 h-4" />}
          accent="danger"
          onClick={() => navigate('/finance/receivables')}
        />
        <KpiCard
          label="New Enquiries"
          value={metrics.newEnquiries}
          sublabel={`${metrics.conversionRate}% lead conversion`}
          icon={<Users className="w-4 h-4" />}
          accent="info"
          onClick={() => navigate('/enquiries')}
        />
        <KpiCard
          label="Awaiting Design Approval"
          value={metrics.awaitingDesignApproval}
          sublabel={`${metrics.acceptanceRate}% quote acceptance`}
          icon={<Palette className="w-4 h-4" />}
          accent="accent"
          onClick={() => navigate('/design/approvals')}
        />
        <KpiCard
          label="Active Installations"
          value={metrics.scheduledInstallations}
          sublabel={`${metrics.activeWorkOrders} work orders in production`}
          icon={<Hammer className="w-4 h-4" />}
          accent="success"
          onClick={() => navigate('/execution/installations')}
        />
        <KpiCard
          label={showProfit ? 'Projected Gross Profit' : 'Open Snag Items'}
          value={showProfit ? formatINRCompact(metrics.projectedGrossProfit) : metrics.openSnags}
          sublabel={
            showProfit
              ? `${metrics.openSnags} open snags • ${metrics.lowStock} low stock`
              : `${metrics.lowStock} materials below reorder`
          }
          icon={showProfit ? <Sparkles className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          accent={showProfit ? 'success' : 'warning'}
          onClick={() => navigate(showProfit ? '/finance/profitability' : '/execution/snags')}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="p-4 xl:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold font-heading text-brand-text">Quoted vs Accepted vs Collected Trend</h3>
              <p className="text-xs text-brand-muted">In ₹ Lakhs (illustrative monthly trend)</p>
            </div>
          </div>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyCashflowData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--color-text-muted)' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-border)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey="Quoted" stroke="#827566" fill="#827566" fillOpacity={0.18} />
                <Area type="monotone" dataKey="Accepted" stroke="#514438" fill="#514438" fillOpacity={0.28} />
                <Area type="monotone" dataKey="Collected" stroke="#3D795B" fill="#3D795B" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-bold font-heading text-brand-text">Lead Source Distribution</h3>
          <p className="text-xs text-brand-muted mb-2">{enquiriesAll.length} tracked enquiries</p>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={leadSourceData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88} paddingAngle={2}>
                  {leadSourceData.map((_, idx) => (
                    <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="p-4 xl:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold font-heading text-brand-text">Project Budget vs Actual Cost</h3>
              <p className="text-xs text-brand-muted">In ₹ Lakhs • Derived from stored project records</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/finance/budgets')}>
              View Budgets <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectBudgetVsActual}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Value" name="Contract Value (L)" fill="#B68B55" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Budget" name="Budget (L)" fill="#514438" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Actual" name="Actual Cost (L)" fill="#3D795B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-bold font-heading text-brand-text">Quotation Status Mix</h3>
          <p className="text-xs text-brand-muted mb-2">{quotations.length} quotations</p>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={quoteStatusData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={105} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#B68B55" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Active Projects Cover Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold font-heading text-brand-text">Active Interior Projects</h2>
          <Button variant="outline" size="sm" onClick={() => navigate('/projects')}>
            View All Projects <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {projects.slice(0, 4).map((p) => (
            <Card
              key={p.id}
              className="overflow-hidden cursor-pointer hover:border-brand-accent hover:shadow-card transition-all group"
            >
              <div onClick={() => navigate(`/projects/${p.id}`)}>
                <div
                  className="h-28 p-4 flex flex-col justify-between text-white relative"
                  style={{
                    background: `linear-gradient(135deg, ${p.coverAccent || '#514438'} 0%, #292522 100%)`,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded">
                      {p.referenceNumber}
                    </span>
                    <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">{p.propertyType}</span>
                  </div>
                  <div>
                    <h3 className="font-serif text-xl font-semibold leading-tight group-hover:text-brand-accent transition-colors">
                      {p.name}
                    </h3>
                    <p className="text-[11px] text-white/80">{p.city} • {p.areaSqFt} sq.ft</p>
                  </div>
                </div>
                <div className="p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-brand-muted truncate">{p.clientName}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-brand-muted">Value: <strong className="text-brand-text tabular-nums">{formatINRCompact(p.approvedValue)}</strong></span>
                    <span className="text-brand-muted tabular-nums font-medium">{p.physicalProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-brand-surface-alt rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-accent rounded-full transition-all"
                      style={{ width: `${p.physicalProgress}%` }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Bottom Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold font-heading flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-brand-accent" />
              Upcoming Consultations
            </h3>
            <button onClick={() => navigate('/consultations')} className="text-xs text-brand-accent hover:underline">
              All
            </button>
          </div>
          <div className="space-y-2.5">
            {consultationsAll.slice(0, 4).map((c) => (
              <div key={c.id} className="p-2.5 rounded-lg bg-brand-surface-alt/50 border border-brand-border/60 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-brand-text truncate">{c.clientName}</p>
                  <p className="text-[11px] text-brand-muted truncate">{c.consultationType} • {c.assignedDesigner}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[11px] font-medium text-brand-text">{formatDate(c.date, 'dd MMM')}</p>
                  <p className="text-[10px] text-brand-muted">{c.startTime}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold font-heading flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-success" />
              Pending Client Approvals
            </h3>
            <button onClick={() => navigate('/design/approvals')} className="text-xs text-brand-accent hover:underline">
              All
            </button>
          </div>
          <div className="space-y-2.5">
            {approvals
              .filter((a) => a.status !== 'Approved')
              .slice(0, 4)
              .map((a) => (
                <div key={a.id} className="p-2.5 rounded-lg bg-brand-surface-alt/50 border border-brand-border/60 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-brand-text truncate">{a.projectName}</p>
                    <p className="text-[11px] text-brand-muted truncate">{a.approvalType} • {a.roomName}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold font-heading">Value by Property Type</h3>
            <span className="text-[11px] text-brand-muted">₹ Lakhs</span>
          </div>
          <div className="h-[210px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryValueData} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" width={92} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="Lakhs" fill="#514438" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
