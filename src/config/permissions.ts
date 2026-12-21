export type UserRole =
  | 'Super Administrator'
  | 'Business Owner'
  | 'Studio Manager'
  | 'Sales Executive'
  | 'Interior Designer'
  | 'Visualization Designer'
  | 'Estimation Executive'
  | 'Project Manager'
  | 'Procurement Executive'
  | 'Production Manager'
  | 'Workshop Supervisor'
  | 'Site Supervisor'
  | 'Installation Supervisor'
  | 'Accountant'
  | 'Service Executive'
  | 'Client Viewer';

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'archive'
  | 'delete'
  | 'assign'
  | 'submit'
  | 'approve'
  | 'reject'
  | 'post'
  | 'reverse'
  | 'export'
  | 'view_internal_costs'
  | 'view_profitability'
  | 'manage_settings';

export const ALL_ROLES: UserRole[] = [
  'Super Administrator',
  'Business Owner',
  'Studio Manager',
  'Sales Executive',
  'Interior Designer',
  'Visualization Designer',
  'Estimation Executive',
  'Project Manager',
  'Procurement Executive',
  'Production Manager',
  'Workshop Supervisor',
  'Site Supervisor',
  'Installation Supervisor',
  'Accountant',
  'Service Executive',
  'Client Viewer',
];

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  'Super Administrator': 'Complete application access across all modules and settings.',
  'Business Owner': 'Executive access to projects, profitability, approvals, finance, and reports.',
  'Studio Manager': 'Studio operations, designers, assignments, and design approvals.',
  'Sales Executive': 'Enquiries, lead pipeline, clients, consultations, and follow-ups.',
  'Interior Designer': 'Assigned projects, rooms, concepts, mood boards, materials, and revisions.',
  'Visualization Designer': 'Design tasks, 3D render gallery, and presentation records.',
  'Estimation Executive': 'Measurements, rate library, BOQ, estimates, and quotations.',
  'Project Manager': 'Project milestones, procurement, production, installation, budgets, issues.',
  'Procurement Executive': 'Material requirements, suppliers, requisitions, POs, GRNs, inventory.',
  'Production Manager': 'Furniture work orders, cutting lists, workshop schedule, QC, dispatch.',
  'Workshop Supervisor': 'Assigned production activities and workshop updates.',
  'Site Supervisor': 'Site readiness, installation progress, labour, photos, and snag lists.',
  'Installation Supervisor': 'Assigned installation sites, teams, progress, and snags.',
  'Accountant': 'Invoices, payments, expenses, supplier bills, contractor bills, reports.',
  'Service Executive': 'Handover, warranties, service requests, and client feedback.',
  'Client Viewer': 'Read-only access to approved quotations, designs, invoices, and warranties.',
};

const COST_ROLES: Set<UserRole> = new Set([
  'Super Administrator',
  'Business Owner',
  'Studio Manager',
  'Estimation Executive',
  'Project Manager',
  'Procurement Executive',
  'Production Manager',
  'Accountant',
]);

const PROFITABILITY_ROLES: Set<UserRole> = new Set([
  'Super Administrator',
  'Business Owner',
  'Accountant',
  'Project Manager',
]);

const SETTINGS_ROLES: Set<UserRole> = new Set([
  'Super Administrator',
  'Business Owner',
]);

export function canViewInternalCosts(role: UserRole): boolean {
  return COST_ROLES.has(role);
}

export function canViewProfitability(role: UserRole): boolean {
  return PROFITABILITY_ROLES.has(role);
}

export function canManageSettings(role: UserRole): boolean {
  return SETTINGS_ROLES.has(role);
}

export function isClientViewer(role: UserRole): boolean {
  return role === 'Client Viewer';
}

export function canMutate(role: UserRole): boolean {
  return role !== 'Client Viewer';
}

export function canAccessRoute(role: UserRole, path: string): boolean {
  if (role === 'Super Administrator' || role === 'Business Owner') return true;
  if (role === 'Client Viewer') {
    const allowed = [
      '/',
      '/dashboard',
      '/projects',
      '/quotations',
      '/design/concepts',
      '/design/mood-boards',
      '/design/renders',
      '/design/approvals',
      '/finance/invoices',
      '/finance/payments',
      '/warranties',
      '/service-requests',
      '/documents',
      '/notifications',
    ];
    return allowed.some((p) => path === p || path.startsWith(p + '/'));
  }
  if (path.startsWith('/settings/roles') || path.startsWith('/settings/reset')) {
    return canManageSettings(role);
  }
  if (path.startsWith('/finance/profitability')) {
    return canViewProfitability(role);
  }
  return true;
}
