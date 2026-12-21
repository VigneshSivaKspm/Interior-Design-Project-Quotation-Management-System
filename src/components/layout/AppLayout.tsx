import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  ChevronDown,
  ChevronRight,
  Search,
  Sun,
  Moon,
  Bell,
  Plus,
  Calendar,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  UserCircle2,
  Building2,
  FolderKanban,
} from 'lucide-react';
import { NAVIGATION_GROUPS } from '@/config/navigation';
import { BRANDING } from '@/config/branding';
import { ALL_ROLES, type UserRole } from '@/config/permissions';
import { useAppStore } from '@/stores/useAppStore';
import { db } from '@/database/db';
import { cn } from '@/utils/formatters';
import { Modal, Input } from '@/components/ui/primitives';

export const BrandLogo: React.FC<{ collapsed?: boolean }> = ({ collapsed }) => (
  <div className={cn('flex items-center gap-2.5 min-w-0', collapsed && 'justify-center')}>
    <img
      src={BRANDING.officialLogoUrl}
      alt="Legendary One"
      className="w-9 h-9 object-contain shrink-0 rounded-md"
      onError={(e) => {
        (e.currentTarget as HTMLImageElement).src = BRANDING.remoteLogoUrl;
      }}
    />
    {!collapsed && (
      <div className="min-w-0 leading-tight">
        <p className="font-heading font-bold text-sm text-brand-text truncate">{BRANDING.shortName}</p>
        <p className="text-[10px] text-brand-muted truncate">{BRANDING.poweredBy}</p>
      </div>
    )}
  </div>
);

export const DeveloperCredit: React.FC<{ collapsed?: boolean }> = ({ collapsed }) => {
  if (collapsed) return null;
  return (
    <div className="px-4 py-2.5 border-t border-brand-border text-[11px] text-brand-muted text-center">
      <span>{BRANDING.craftedByPrefix}</span>
      <a
        href={BRANDING.companyWebsite}
        target="_blank"
        rel="noopener noreferrer"
        className="legendary-gradient-text hover:underline"
      >
        {BRANDING.craftedByName}
      </a>
    </div>
  );
};

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    theme,
    toggleTheme,
    sidebarCollapsed,
    toggleSidebar,
    mobileMenuOpen,
    setMobileMenuOpen,
    activeRole,
    setActiveRole,
    activeBranchId,
    setActiveBranchId,
    activeProjectId,
    setActiveProjectId,
    globalSearchOpen,
    setGlobalSearchOpen,
    activeUser,
  } = useAppStore();

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    overview: true,
    sales: true,
    projects: true,
    design: false,
    estimation: true,
    procurement: false,
    production: false,
    execution: false,
    finance: false,
    team: false,
    handover: false,
    documents: false,
    reports: false,
    settings: false,
  });
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);

  const branches = useLiveQuery(() => db.branches.toArray(), []) ?? [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const newEnquiries = useLiveQuery(() => db.enquiries.where('status').equals('New').count(), []) ?? 0;
  const pendingQuotes =
    useLiveQuery(
      () => db.quotations.filter((q) => q.status === 'Internal review' || q.status === 'Issued locally').count(),
      [],
    ) ?? 0;
  const pendingApprovals =
    useLiveQuery(
      () => db.approvals.filter((a) => a.status === 'Requested' || a.status === 'Under review').count(),
      [],
    ) ?? 0;
  const openSnags = useLiveQuery(() => db.snags.filter((s) => s.status !== 'Closed').count(), []) ?? 0;
  const unreadNotifications =
    useLiveQuery(() => db.notifications.filter((n) => !n.isRead).count(), []) ?? 0;

  const badges: Record<string, number> = {
    newEnquiries,
    pendingQuotes,
    pendingApprovals,
    openSnags,
    unreadNotifications,
  };

  // Sync dark class on html element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Ctrl/Cmd + K global search shortcut
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setGlobalSearchOpen]);

  const toggleGroup = (id: string) =>
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));

  const currentNavLabel = (() => {
    for (const g of NAVIGATION_GROUPS) {
      for (const it of g.items) {
        if (location.pathname === it.path) return `${g.label} / ${it.label}`;
      }
    }
    return BRANDING.shortName;
  })();

  const sidebarContent = (collapsed: boolean) => (
    <div className="flex flex-col h-full bg-brand-surface border-r border-brand-border">
      <div className="h-16 px-3.5 flex items-center justify-between border-b border-brand-border shrink-0">
        <Link to="/dashboard" className="min-w-0">
          <BrandLogo collapsed={collapsed} />
        </Link>
        <button
          onClick={toggleSidebar}
          className="hidden lg:inline-flex p-1.5 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-surface-alt"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
        </button>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-brand-muted hover:text-brand-text"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {NAVIGATION_GROUPS.map((group) => {
          const Icon = group.icon;
          const isOpen = !!openGroups[group.id];
          const isActiveGroup = group.items.some(
            (i) => location.pathname === i.path || location.pathname.startsWith(i.path + '/'),
          );
          if (collapsed) {
            return (
              <button
                key={group.id}
                onClick={() => navigate(group.items[0].path)}
                title={group.label}
                className={cn(
                  'w-full flex items-center justify-center p-2.5 rounded-lg transition-colors',
                  isActiveGroup
                    ? 'bg-brand-primary text-white dark:text-[#191715]'
                    : 'text-brand-muted hover:bg-brand-surface-alt hover:text-brand-text',
                )}
              >
                <Icon className="w-4 h-4" />
              </button>
            );
          }
          return (
            <div key={group.id}>
              <button
                onClick={() => toggleGroup(group.id)}
                className={cn(
                  'w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors',
                  isActiveGroup ? 'text-brand-primary' : 'text-brand-muted hover:text-brand-text hover:bg-brand-surface-alt/60',
                )}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{group.label}</span>
                </span>
                {isOpen ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
              </button>
              {isOpen && (
                <div className="mt-0.5 ml-3 pl-3 border-l border-brand-border/80 space-y-0.5">
                  {group.items.map((item) => {
                    const active = location.pathname === item.path;
                    const count = item.badgeKey ? badges[item.badgeKey] : 0;
                    return (
                      <Link
                        key={item.path + item.label}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={cn(
                          'flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[13px] transition-colors',
                          active
                            ? 'bg-brand-primary text-white dark:text-[#191715] font-medium shadow-sm'
                            : 'text-brand-text/80 hover:bg-brand-surface-alt hover:text-brand-text',
                        )}
                      >
                        <span className="truncate">{item.label}</span>
                        {count > 0 && (
                          <span
                            className={cn(
                              'ml-2 px-1.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums',
                              active ? 'bg-white/20 text-white' : 'bg-brand-accent/20 text-brand-primary',
                            )}
                          >
                            {count}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>
      <DeveloperCredit collapsed={collapsed} />
    </div>
  );

  return (
    <div className="min-h-screen flex bg-brand-bg text-brand-text">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:block shrink-0 sticky top-0 h-screen transition-all duration-200 no-print',
          sidebarCollapsed ? 'w-[72px]' : 'w-[256px]',
        )}
      >
        {sidebarContent(sidebarCollapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative w-[272px] max-w-[85vw] h-full z-10">{sidebarContent(false)}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 h-16 bg-brand-surface/95 backdrop-blur border-b border-brand-border px-3 sm:px-5 flex items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-brand-text hover:bg-brand-surface-alt"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <img
              src={BRANDING.officialLogoUrl}
              alt="Legendary One"
              className="w-6 h-6 object-contain lg:hidden"
            />
            <div className="hidden sm:block min-w-0">
              <p className="text-[11px] text-brand-muted truncate">{currentNavLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Search trigger */}
            <button
              onClick={() => setGlobalSearchOpen(true)}
              className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border border-brand-border bg-brand-bg text-brand-muted hover:text-brand-text text-xs"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Search...</span>
              <kbd className="hidden xl:inline px-1.5 py-0.5 text-[10px] rounded bg-brand-surface border border-brand-border font-mono">
                ⌘K
              </kbd>
            </button>

            {/* Branch selector */}
            <div className="hidden xl:flex items-center gap-1.5 border border-brand-border rounded-lg px-2 py-1 bg-brand-bg">
              <Building2 className="w-3.5 h-3.5 text-brand-muted" />
              <select
                value={activeBranchId}
                onChange={(e) => setActiveBranchId(e.target.value)}
                className="bg-transparent text-xs text-brand-text focus:outline-none max-w-[130px]"
                aria-label="Select branch"
              >
                <option value="ALL">All Branches</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.city}
                  </option>
                ))}
              </select>
            </div>

            {/* Global Project Selector */}
            <div className="hidden md:flex items-center gap-1.5 border border-brand-border rounded-lg px-2 py-1 bg-brand-bg">
              <FolderKanban className="w-3.5 h-3.5 text-brand-accent" />
              <select
                value={activeProjectId}
                onChange={(e) => setActiveProjectId(e.target.value)}
                className="bg-transparent text-xs text-brand-text focus:outline-none max-w-[150px]"
                aria-label="Select active project"
              >
                <option value="ALL">All Projects ({projects.length})</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Quick Create */}
            <div className="relative">
              <button
                onClick={() => setQuickCreateOpen((o) => !o)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-accent text-white text-xs font-medium hover:opacity-90"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Create</span>
              </button>
              {quickCreateOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setQuickCreateOpen(false)} />
                  <div className="absolute right-0 mt-1.5 w-52 bg-brand-surface border border-brand-border rounded-xl shadow-elevated z-20 py-1.5 text-xs">
                    {[
                      ['New Enquiry', '/enquiries'],
                      ['New Project', '/projects'],
                      ['New Quotation', '/quotations/new'],
                      ['New Mood Board', '/design/mood-boards'],
                      ['Room Estimate', '/estimation/rooms'],
                      ['Purchase Order', '/procurement/purchase-orders'],
                      ['Client Invoice', '/finance/invoices'],
                      ['Add Snag Item', '/execution/snags'],
                    ].map(([label, path]) => (
                      <button
                        key={label}
                        onClick={() => {
                          setQuickCreateOpen(false);
                          navigate(path);
                        }}
                        className="w-full text-left px-3.5 py-2 hover:bg-brand-surface-alt text-brand-text"
                      >
                        + {label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => navigate('/planning/calendar')}
              className="hidden sm:inline-flex p-2 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-surface-alt"
              title="Project Calendar"
            >
              <Calendar className="w-4 h-4" />
            </button>

            <button
              onClick={() => navigate('/notifications')}
              className="relative p-2 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-surface-alt"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-danger" />
              )}
            </button>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-surface-alt"
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* Demo Role Switcher */}
            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-brand-border">
              <UserCircle2 className="w-5 h-5 text-brand-primary shrink-0" />
              <div className="leading-tight">
                <p className="text-[11px] font-semibold text-brand-text hidden md:block">{activeUser}</p>
                <select
                  value={activeRole}
                  onChange={(e) => setActiveRole(e.target.value as UserRole)}
                  className="bg-transparent text-[10px] text-brand-accent font-medium focus:outline-none cursor-pointer max-w-[130px]"
                  title="Demo Role Switcher (simulated permissions)"
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="flex-1 p-3.5 sm:p-5 lg:p-6 max-w-[1680px] w-full mx-auto">{children}</main>
      </div>

      {/* Global Search Modal */}
      <GlobalSearchModal open={globalSearchOpen} onClose={() => setGlobalSearchOpen(false)} />
    </div>
  );
};

const GlobalSearchModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const results = useLiveQuery(async () => {
    const q = query.trim().toLowerCase();
    if (!open || q.length < 2) return [];
    const [projects, clients, enquiries, quotations, materials] = await Promise.all([
      db.projects.toArray(),
      db.clients.toArray(),
      db.enquiries.toArray(),
      db.quotations.toArray(),
      db.materials.toArray(),
    ]);
    const hits: Array<{ group: string; title: string; subtitle: string; path: string }> = [];
    projects
      .filter((p) => p.name.toLowerCase().includes(q) || p.referenceNumber.toLowerCase().includes(q) || p.clientName.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((p) => hits.push({ group: 'Projects', title: p.name, subtitle: `${p.referenceNumber} • ${p.clientName}`, path: `/projects/${p.id}` }));
    clients
      .filter((c) => c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((c) => hits.push({ group: 'Clients', title: c.name, subtitle: `${c.referenceNumber} • ${c.city}`, path: `/clients` }));
    enquiries
      .filter((e) => e.customerName.toLowerCase().includes(q) || e.referenceNumber.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((e) => hits.push({ group: 'Enquiries', title: e.customerName, subtitle: `${e.referenceNumber} • ${e.status}`, path: `/enquiries` }));
    quotations
      .filter((qt) => qt.referenceNumber.toLowerCase().includes(q) || qt.projectName.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((qt) => hits.push({ group: 'Quotations', title: qt.referenceNumber, subtitle: `${qt.projectName} • ${qt.status}`, path: `/quotations/${qt.id}` }));
    materials
      .filter((m) => m.name.toLowerCase().includes(q) || m.brand.toLowerCase().includes(q))
      .slice(0, 4)
      .forEach((m) => hits.push({ group: 'Materials', title: m.name, subtitle: `${m.brand} • ${m.category}`, path: `/catalogue/materials` }));
    return hits;
  }, [query, open]);

  return (
    <Modal open={open} onClose={onClose} title="Global Search" subtitle="Search projects, clients, enquiries, quotations, and materials" maxWidth="max-w-xl">
      <div className="relative mb-3">
        <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
        <Input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type at least 2 characters (e.g. Ivory, QT-, Coimbatore, Plywood)..."
          className="pl-9"
        />
      </div>
      <div className="space-y-1.5 max-h-80 overflow-y-auto">
        {query.trim().length < 2 ? (
          <p className="text-xs text-brand-muted text-center py-6">Start typing to search across all studio records.</p>
        ) : results && results.length > 0 ? (
          results.map((r, i) => (
            <button
              key={i}
              onClick={() => {
                onClose();
                navigate(r.path);
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg border border-transparent hover:border-brand-border hover:bg-brand-surface-alt flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-brand-text truncate">{r.title}</p>
                <p className="text-xs text-brand-muted truncate">{r.subtitle}</p>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-brand-surface-alt text-brand-primary shrink-0">
                {r.group}
              </span>
            </button>
          ))
        ) : (
          <p className="text-xs text-brand-muted text-center py-6">No matching records found for “{query}”.</p>
        )}
      </div>
    </Modal>
  );
};
