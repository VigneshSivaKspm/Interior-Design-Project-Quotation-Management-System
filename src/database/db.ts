import Dexie, { type Table } from 'dexie';
import type {
  ActivityLog,
  AppSettings,
  ApprovalRecord,
  BOQRecord,
  Branch,
  BusinessProfile,
  ChangeOrder,
  Client,
  ClientFeedback,
  ClientInvoice,
  ClientPayment,
  ClientRequirement,
  ColourPalette,
  Consultation,
  Contractor,
  ContractorBill,
  CuttingListPanelRecord,
  DailyProgressReport,
  DesignConcept,
  DesignDrawing,
  DispatchRecord,
  DocumentRecord,
  Employee,
  Enquiry,
  FurnitureItem,
  FurnitureSpec,
  FurnitureWorkOrder,
  GoodsReceipt,
  HandoverRecord,
  InstallationSchedule,
  InteriorPackage,
  MaterialFinish,
  MaterialItem,
  MaterialSample,
  MaterialSelection,
  MoodBoard,
  NotificationItem,
  Project,
  ProjectExpense,
  ProjectMilestone,
  ProjectRoom,
  ProjectTask,
  PurchaseOrder,
  PurchaseRequisition,
  Quotation,
  RateItem,
  RenderImage,
  ServiceItem,
  ServiceRequest,
  SiteIssue,
  SiteMeasurement,
  SiteVisit,
  SnagItem,
  StockTransaction,
  Supplier,
  SupplierBill,
  TimesheetRecord,
  WarrantyRecord,
} from '@/types/models';

export class LeoInteriorDatabase extends Dexie {
  businessProfile!: Table<BusinessProfile, string>;
  appSettings!: Table<AppSettings, string>;
  branches!: Table<Branch, string>;
  enquiries!: Table<Enquiry, string>;
  clients!: Table<Client, string>;
  consultations!: Table<Consultation, string>;
  siteVisits!: Table<SiteVisit, string>;
  requirements!: Table<ClientRequirement, string>;
  projects!: Table<Project, string>;
  rooms!: Table<ProjectRoom, string>;
  measurements!: Table<SiteMeasurement, string>;
  designConcepts!: Table<DesignConcept, string>;
  moodBoards!: Table<MoodBoard, string>;
  colourPalettes!: Table<ColourPalette, string>;
  materials!: Table<MaterialItem, string>;
  finishes!: Table<MaterialFinish, string>;
  samples!: Table<MaterialSample, string>;
  materialSelections!: Table<MaterialSelection, string>;
  furnitureCatalogue!: Table<FurnitureItem, string>;
  furnitureSpecs!: Table<FurnitureSpec, string>;
  rates!: Table<RateItem, string>;
  services!: Table<ServiceItem, string>;
  packages!: Table<InteriorPackage, string>;
  boqs!: Table<BOQRecord, string>;
  quotations!: Table<Quotation, string>;
  approvals!: Table<ApprovalRecord, string>;
  drawings!: Table<DesignDrawing, string>;
  renders!: Table<RenderImage, string>;
  milestones!: Table<ProjectMilestone, string>;
  tasks!: Table<ProjectTask, string>;
  changeOrders!: Table<ChangeOrder, string>;
  suppliers!: Table<Supplier, string>;
  purchaseRequisitions!: Table<PurchaseRequisition, string>;
  purchaseOrders!: Table<PurchaseOrder, string>;
  goodsReceipts!: Table<GoodsReceipt, string>;
  stockTransactions!: Table<StockTransaction, string>;
  workOrders!: Table<FurnitureWorkOrder, string>;
  cuttingLists!: Table<CuttingListPanelRecord, string>;
  dispatches!: Table<DispatchRecord, string>;
  installations!: Table<InstallationSchedule, string>;
  dailyReports!: Table<DailyProgressReport, string>;
  contractors!: Table<Contractor, string>;
  contractorBills!: Table<ContractorBill, string>;
  siteIssues!: Table<SiteIssue, string>;
  snags!: Table<SnagItem, string>;
  expenses!: Table<ProjectExpense, string>;
  invoices!: Table<ClientInvoice, string>;
  payments!: Table<ClientPayment, string>;
  supplierBills!: Table<SupplierBill, string>;
  employees!: Table<Employee, string>;
  timesheets!: Table<TimesheetRecord, string>;
  handovers!: Table<HandoverRecord, string>;
  warranties!: Table<WarrantyRecord, string>;
  serviceRequests!: Table<ServiceRequest, string>;
  feedbacks!: Table<ClientFeedback, string>;
  documents!: Table<DocumentRecord, string>;
  notifications!: Table<NotificationItem, string>;
  activityLogs!: Table<ActivityLog, string>;

  constructor() {
    super('leo-interior-studio');
    this.version(1).stores({
      businessProfile: 'id',
      appSettings: 'id',
      branches: 'id, code, status',
      enquiries: 'id, referenceNumber, status, city, assignedExecutive, leadSource',
      clients: 'id, referenceNumber, name, city, status',
      consultations: 'id, referenceNumber, date, assignedDesigner, status',
      siteVisits: 'id, referenceNumber, visitDate, projectId, status',
      requirements: 'id, referenceNumber, clientId, projectId, approvalStatus',
      projects: 'id, referenceNumber, clientId, status, city, assignedDesigner, projectManager',
      rooms: 'id, referenceNumber, projectId, roomType, status',
      measurements: 'id, referenceNumber, projectId, roomId, verificationStatus',
      designConcepts: 'id, referenceNumber, projectId, approvalStatus',
      moodBoards: 'id, referenceNumber, projectId, approvalStatus',
      colourPalettes: 'id, projectId, designStyle',
      materials: 'id, referenceNumber, category, brand, status',
      finishes: 'id, referenceNumber, materialCategory, finishType',
      samples: 'id, referenceNumber, status',
      materialSelections: 'id, projectId, approvalStatus',
      furnitureCatalogue: 'id, referenceNumber, category, status',
      furnitureSpecs: 'id, referenceNumber, projectId, status',
      rates: 'id, referenceNumber, category, status',
      services: 'id, referenceNumber, category, status',
      packages: 'id, referenceNumber, tier, status',
      boqs: 'id, referenceNumber, projectId, status',
      quotations: 'id, referenceNumber, clientId, projectId, status, quotationDate',
      approvals: 'id, referenceNumber, projectId, approvalType, status',
      drawings: 'id, referenceNumber, projectId, drawingType, approvalStatus',
      renders: 'id, referenceNumber, projectId, category, approvalStatus',
      milestones: 'id, projectId, sequence, status',
      tasks: 'id, referenceNumber, projectId, assignedTo, status, priority',
      changeOrders: 'id, referenceNumber, projectId, status',
      suppliers: 'id, referenceNumber, city, status',
      purchaseRequisitions: 'id, referenceNumber, projectId, status',
      purchaseOrders: 'id, referenceNumber, supplierId, projectId, status',
      goodsReceipts: 'id, referenceNumber, poReference, status',
      stockTransactions: 'id, referenceNumber, materialId, transactionType, date',
      workOrders: 'id, referenceNumber, projectId, stage, status',
      cuttingLists: 'id, referenceNumber, workOrderRef, status',
      dispatches: 'id, referenceNumber, workOrderRef, status',
      installations: 'id, referenceNumber, projectId, plannedStart, status',
      dailyReports: 'id, referenceNumber, projectId, reportDate, status',
      contractors: 'id, referenceNumber, trade, status',
      contractorBills: 'id, referenceNumber, contractorName, status',
      siteIssues: 'id, referenceNumber, projectId, priority, status',
      snags: 'id, referenceNumber, projectId, priority, status',
      expenses: 'id, referenceNumber, projectId, category, expenseDate, status',
      invoices: 'id, referenceNumber, clientId, projectId, status, dueDate',
      payments: 'id, referenceNumber, clientId, projectId, invoiceId, status',
      supplierBills: 'id, referenceNumber, supplierName, status',
      employees: 'id, referenceNumber, designation, department, status',
      timesheets: 'id, employeeName, projectName, workDate, status',
      handovers: 'id, referenceNumber, projectId, status',
      warranties: 'id, referenceNumber, projectId, status, expiryDate',
      serviceRequests: 'id, referenceNumber, priority, status',
      feedbacks: 'id, projectName, feedbackDate',
      documents: 'id, referenceNumber, category, projectName, approvalStatus',
      notifications: 'id, category, priority, isRead, createdAt',
      activityLogs: 'id, entityType, createdAt',
    });
  }
}

export const db = new LeoInteriorDatabase();

export async function logActivity(
  user: string,
  action: string,
  entityType: string,
  entityRef: string,
  description: string,
  projectName?: string,
): Promise<void> {
  const now = new Date().toISOString();
  await db.activityLogs.add({
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    user,
    action,
    entityType,
    entityRef,
    projectName,
    description,
    createdAt: now,
    updatedAt: now,
  });
}

export async function exportFullBackup(): Promise<Record<string, unknown>> {
  const tables = db.tables;
  const payload: Record<string, unknown> = {
    app: 'LEO Interior Design Project & Quotation Management System',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {},
  };
  const dataMap: Record<string, unknown[]> = {};
  for (const t of tables) {
    dataMap[t.name] = await t.toArray();
  }
  payload.data = dataMap;
  return payload;
}

export async function restoreFullBackup(payload: any): Promise<number> {
  if (!payload || typeof payload !== 'object' || !payload.data || typeof payload.data !== 'object') {
    throw new Error('Invalid backup file structure.');
  }
  let count = 0;
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) {
      const rows = payload.data[t.name];
      if (Array.isArray(rows)) {
        await t.clear();
        if (rows.length > 0) {
          await t.bulkPut(rows);
          count += rows.length;
        }
      }
    }
  });
  return count;
}
