export interface BaseEntity {
  id: string;
  referenceNumber?: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  branchId?: string;
  archivedAt?: string;
}

export interface Branch extends BaseEntity {
  name: string;
  code: string;
  city: string;
  address: string;
  managerName: string;
  phone: string;
  status: 'Active' | 'Inactive';
}

export interface BusinessProfile {
  id: string;
  businessName: string;
  tagline: string;
  logoUrl: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  website: string;
  gstin: string;
  authorizedSignatory: string;
  defaultTaxRate: number;
  defaultPaymentTerms: string;
  quotationFooter: string;
  invoiceFooter: string;
  updatedAt: string;
}

export type EnquiryStatus =
  | 'New'
  | 'Contacted'
  | 'Qualified'
  | 'Consultation scheduled'
  | 'Site visit scheduled'
  | 'Requirement collected'
  | 'Quotation requested'
  | 'Quotation submitted'
  | 'Negotiation'
  | 'Converted'
  | 'Lost'
  | 'On hold';

export interface Enquiry extends BaseEntity {
  referenceNumber: string;
  customerName: string;
  mobile: string;
  email?: string;
  city: string;
  address?: string;
  propertyType: string;
  propertySizeSqFt?: number;
  roomsCount?: number;
  requirement: string;
  designStyle?: string;
  estimatedBudget: number;
  leadSource: string;
  assignedExecutive: string;
  nextFollowUpDate?: string;
  status: EnquiryStatus;
  priority: 'Low' | 'Medium' | 'High';
  daysInStage?: number;
  lostReason?: string;
  notes?: string;
  convertedClientId?: string;
  convertedProjectId?: string;
}

export interface Client extends BaseEntity {
  referenceNumber: string;
  name: string;
  companyName?: string;
  mobile: string;
  email: string;
  city: string;
  district?: string;
  state: string;
  pinCode?: string;
  billingAddress: string;
  siteAddress: string;
  propertyType: string;
  gstin?: string;
  designPreferences?: string;
  paymentTerms?: string;
  status: 'Active' | 'Prospect' | 'Completed' | 'Inactive';
  notes?: string;
}

export interface Consultation extends BaseEntity {
  referenceNumber: string;
  clientId?: string;
  clientName: string;
  enquiryId?: string;
  consultationType: string;
  date: string;
  startTime: string;
  endTime: string;
  assignedDesigner: string;
  location: string;
  estimatedBudget: number;
  agenda?: string;
  notes?: string;
  status: 'Scheduled' | 'Confirmed locally' | 'In progress' | 'Completed' | 'Rescheduled' | 'Cancelled';
}

export interface SiteVisit extends BaseEntity {
  referenceNumber: string;
  clientName: string;
  projectId?: string;
  projectName?: string;
  siteAddress: string;
  visitDate: string;
  assignedEngineer: string;
  purpose: string;
  measurementStatus: 'Pending' | 'In progress' | 'Completed' | 'Verified';
  liftAvailable: boolean;
  observations?: string;
  status: 'Scheduled' | 'In progress' | 'Completed' | 'Rescheduled' | 'Cancelled';
}

export interface ClientRequirement extends BaseEntity {
  referenceNumber: string;
  clientId?: string;
  clientName: string;
  projectId?: string;
  projectName?: string;
  propertyType: string;
  areaSqFt: number;
  designStyle: string;
  colourScheme: string;
  estimatedBudget: number;
  rooms: string[];
  kitchenLayout?: string;
  wardrobePreference?: string;
  specialNotes?: string;
  approvalStatus: 'Draft' | 'Pending Approval' | 'Approved';
}

export type ProjectStatus =
  | 'Planning'
  | 'Measurement pending'
  | 'Design in progress'
  | 'Awaiting design approval'
  | 'Procurement'
  | 'Production'
  | 'Ready for installation'
  | 'Installation in progress'
  | 'Finishing'
  | 'Snag rectification'
  | 'Ready for handover'
  | 'Completed'
  | 'On hold';

export interface Project extends BaseEntity {
  referenceNumber: string;
  name: string;
  clientId: string;
  clientName: string;
  propertyType: string;
  projectType: string;
  city: string;
  siteAddress: string;
  areaSqFt: number;
  designStyle: string;
  assignedDesigner: string;
  projectManager: string;
  siteSupervisor: string;
  roomsCount: number;
  approvedValue: number;
  budgetAmount: number;
  actualCost: number;
  invoicedAmount: number;
  collectedAmount: number;
  physicalProgress: number;
  startDate: string;
  targetCompletionDate: string;
  status: ProjectStatus;
  coverImage?: string;
  coverAccent?: string;
  isFavourite?: boolean;
  notes?: string;
}

export interface ProjectRoom extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName: string;
  roomType: string;
  floor: string;
  lengthFt: number;
  widthFt: number;
  heightFt: number;
  areaSqFt: number;
  designStyle: string;
  assignedDesigner: string;
  estimatedValue: number;
  approvedValue: number;
  progress: number;
  status:
    | 'Requirements pending'
    | 'Measurement pending'
    | 'Design in progress'
    | 'Design approved'
    | 'Estimation complete'
    | 'Procurement'
    | 'Production'
    | 'Installation'
    | 'Completed';
}

export interface SiteMeasurement extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomId: string;
  roomName: string;
  category: string;
  description: string;
  length: number;
  width: number;
  height: number;
  unit: 'ft' | 'mm' | 'cm' | 'm' | 'in';
  deductionsSqFt: number;
  grossAreaSqFt: number;
  netAreaSqFt: number;
  recordedDate: string;
  recordedBy: string;
  verificationStatus: 'Preliminary' | 'Verified' | 'Revision Required';
}

export interface DesignConcept extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName: string;
  title: string;
  designStyle: string;
  designer: string;
  revision: string;
  submissionDate: string;
  estimatedBudget: number;
  paletteHexes: string[];
  description: string;
  approvalStatus: 'Draft' | 'Internal review' | 'Ready for presentation' | 'Presented' | 'Revision requested' | 'Approved' | 'Rejected';
}

export interface MoodBoardObject {
  id: string;
  type: 'rect' | 'swatch' | 'text' | 'circle' | 'label';
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  stroke?: string;
  text?: string;
  fontSize?: number;
  rotation?: number;
  label?: string;
}

export interface MoodBoard extends BaseEntity {
  referenceNumber: string;
  title: string;
  projectId: string;
  projectName: string;
  roomName: string;
  designer: string;
  boardType: string;
  backgroundColor: string;
  revision: string;
  approvalStatus: 'Draft' | 'Ready for presentation' | 'Approved' | 'Revision requested';
  objects: MoodBoardObject[];
  notes?: string;
}

export interface ColourPalette extends BaseEntity {
  name: string;
  projectId?: string;
  projectName?: string;
  roomName?: string;
  designStyle: string;
  colors: Array<{ role: string; name: string; hex: string }>;
  approvalStatus: 'Draft' | 'Approved';
}

export interface MaterialItem extends BaseEntity {
  referenceNumber: string;
  name: string;
  category: string;
  brand: string;
  series?: string;
  finish: string;
  thickness: string;
  size: string;
  unit: string;
  purchaseRate: number;
  sellingRate: number;
  wastagePercent: number;
  supplierName: string;
  hexColor: string;
  stockQty: number;
  reservedQty: number;
  reorderLevel: number;
  location: string;
  status: 'Active' | 'Low Stock' | 'Discontinued';
}

export interface MaterialFinish extends BaseEntity {
  referenceNumber: string;
  name: string;
  materialCategory: string;
  brand: string;
  finishType: string;
  hexColor: string;
  priceCategory: 'Standard' | 'Premium' | 'Luxury';
  applicationArea: string;
  status: 'Active' | 'Discontinued';
}

export interface MaterialSample extends BaseEntity {
  referenceNumber: string;
  materialName: string;
  finish: string;
  brand: string;
  storageLocation: string;
  assignedProject?: string;
  assignedClient?: string;
  returnDueDate?: string;
  status: 'Available' | 'Issued' | 'With client' | 'Returned' | 'Damaged';
}

export interface MaterialSelection extends BaseEntity {
  projectId: string;
  projectName: string;
  roomName: string;
  applicationArea: string;
  materialName: string;
  finish: string;
  brand: string;
  quantity: number;
  unit: string;
  estimatedCost: number;
  hexColor: string;
  approvalStatus: 'Proposed' | 'Sample requested' | 'Client approval pending' | 'Approved' | 'Replacement requested';
}

export interface FurnitureItem extends BaseEntity {
  referenceNumber: string;
  name: string;
  category: string;
  dimensions: string;
  carcassMaterial: string;
  shutterMaterial: string;
  finish: string;
  hardware: string;
  pricingMethod: 'Sq.Ft' | 'Running Ft' | 'Per Item' | 'Fixed';
  standardCost: number;
  standardRate: number;
  leadTimeDays: number;
  status: 'Active' | 'Custom' | 'Archived';
}

export interface FurnitureSpec extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName: string;
  furnitureName: string;
  category: string;
  widthMm: number;
  heightMm: number;
  depthMm: number;
  quantity: number;
  carcass: string;
  shutter: string;
  finish: string;
  hardware: string;
  drawingRevision: string;
  status: 'Draft' | 'Client approval pending' | 'Approved' | 'Production ready' | 'In production' | 'Installed';
}

export interface RateItem extends BaseEntity {
  referenceNumber: string;
  name: string;
  category: string;
  specification: string;
  unit: string;
  materialCost: number;
  labourCost: number;
  hardwareCost: number;
  otherCost: number;
  totalCost: number;
  sellingRate: number;
  effectiveDate: string;
  status: 'Active' | 'Archived';
}

export interface ServiceItem extends BaseEntity {
  referenceNumber: string;
  name: string;
  category: string;
  unit: string;
  baseCost: number;
  sellingRate: number;
  taxPercent: number;
  estimatedDays: number;
  status: 'Active' | 'Inactive';
}

export interface InteriorPackage extends BaseEntity {
  referenceNumber: string;
  name: string;
  tier: 'Essential' | 'Comfort' | 'Premium' | 'Luxury';
  propertyType: string;
  includedRooms: string[];
  materialSummary: string;
  hardwareSummary: string;
  estimatedCost: number;
  sellingPrice: number;
  durationDays: number;
  warrantyYears: number;
  status: 'Active' | 'Draft';
}

export interface BOQLine {
  id: string;
  roomName: string;
  category: string;
  description: string;
  specification: string;
  quantity: number;
  unit: string;
  unitCost: number;
  sellingRate: number;
  executedQty: number;
  status: 'Draft' | 'Approved' | 'In Progress' | 'Completed';
}

export interface BOQRecord extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  title: string;
  revision: string;
  status: 'Draft' | 'Under review' | 'Approved' | 'Revised';
  lines: BOQLine[];
  totalAmount: number;
}

export interface QuotationLine {
  id: string;
  roomName: string;
  category: string;
  itemName: string;
  specification: string;
  dimensions?: string;
  quantity: number;
  unit: string;
  unitCost: number;
  sellingRate: number;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  taxRatePercent: number;
  isOptional: boolean;
  isSelected: boolean;
  isAlternative?: boolean;
  includedInPackage?: boolean;
}

export interface PaymentMilestoneSpec {
  id: string;
  name: string;
  percentage: number;
  trigger: string;
}

export type QuotationStatus =
  | 'Draft'
  | 'Internal review'
  | 'Approved internally'
  | 'Issued locally'
  | 'Revision requested'
  | 'Negotiation'
  | 'Accepted'
  | 'Rejected'
  | 'Expired'
  | 'Superseded';

export interface Quotation extends BaseEntity {
  referenceNumber: string;
  revision: string;
  parentQuotationId?: string;
  optionLabel?: string;
  clientId: string;
  clientName: string;
  projectId?: string;
  projectName: string;
  propertyType: string;
  title: string;
  preparedBy: string;
  quotationDate: string;
  validityDate: string;
  template: 'Signature Luxury' | 'Contemporary Studio' | 'Technical Detailed' | 'Room-by-Room Presentation';
  lines: QuotationLine[];
  projectDiscountType: 'percent' | 'fixed';
  projectDiscountValue: number;
  additionalCharges: number;
  taxInclusive: boolean;
  subtotal: number;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  roundingAdjustment: number;
  finalAmount: number;
  estimatedDirectCost: number;
  estimatedGrossProfit: number;
  estimatedGrossMarginPercent: number;
  paymentMilestones: PaymentMilestoneSpec[];
  terms?: string;
  status: QuotationStatus;
  isFrozen?: boolean;
}

export interface ApprovalRecord extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName?: string;
  approvalType: string;
  relatedRef: string;
  requestedBy: string;
  approver: string;
  requestedDate: string;
  dueDate: string;
  comments?: string;
  status: 'Requested' | 'Under review' | 'Approved' | 'Rejected' | 'Changes requested';
}

export interface DesignDrawing extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName: string;
  title: string;
  drawingType: string;
  revision: string;
  designer: string;
  issueDate: string;
  approvalStatus: 'Draft' | 'Submitted' | 'Approved' | 'Superseded';
}

export interface RenderImage extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName: string;
  title: string;
  category: string;
  designer: string;
  revision: string;
  accentColor: string;
  secondaryColor: string;
  isFavourite?: boolean;
  approvalStatus: 'Draft' | 'Presented' | 'Approved' | 'Revision requested';
}

export interface ProjectMilestone extends BaseEntity {
  projectId: string;
  projectName: string;
  name: string;
  sequence: number;
  plannedStart: string;
  plannedEnd: string;
  actualEnd?: string;
  responsible: string;
  weight: number;
  progressPercent: number;
  status: 'Not started' | 'In progress' | 'Blocked' | 'Delayed' | 'Completed';
}

export interface ProjectTask extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName?: string;
  title: string;
  category: string;
  assignedTo: string;
  dueDate: string;
  estimatedHours: number;
  actualHours: number;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'To do' | 'In progress' | 'Under review' | 'Blocked' | 'Completed';
}

export interface ChangeOrder extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  clientName: string;
  roomName: string;
  category: string;
  description: string;
  originalValue: number;
  additionalValue: number;
  scheduleImpactDays: number;
  requestedBy: string;
  status: 'Draft' | 'Internal review' | 'Client approval pending' | 'Approved' | 'Rejected';
}

export interface Supplier extends BaseEntity {
  referenceNumber: string;
  name: string;
  categories: string[];
  brands: string[];
  contactPerson: string;
  mobile: string;
  city: string;
  purchaseValue: number;
  outstandingAmount: number;
  onTimeDeliveryPercent: number;
  paymentTerms: string;
  status: 'Active' | 'Inactive';
}

export interface PurchaseOrder extends BaseEntity {
  referenceNumber: string;
  supplierId: string;
  supplierName: string;
  projectId: string;
  projectName: string;
  orderDate: string;
  expectedDelivery: string;
  itemsSummary: string;
  itemCount: number;
  orderValue: number;
  receivedPercent: number;
  paymentStatus: 'Unpaid' | 'Partially Paid' | 'Paid';
  status: 'Draft' | 'Approved' | 'Issued locally' | 'Partially received' | 'Fully received' | 'Cancelled';
}

export interface PurchaseRequisition extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  requestedBy: string;
  requiredDate: string;
  itemsSummary: string;
  estimatedValue: number;
  priority: 'Low' | 'Medium' | 'High';
  status: 'Draft' | 'Pending approval' | 'Approved' | 'Ordered' | 'Rejected';
}

export interface GoodsReceipt extends BaseEntity {
  referenceNumber: string;
  poReference: string;
  supplierName: string;
  projectName: string;
  receiptDate: string;
  challanNumber: string;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  status: 'Pending inspection' | 'Accepted' | 'Partially accepted' | 'Posted';
}

export interface StockTransaction extends BaseEntity {
  referenceNumber: string;
  materialId: string;
  materialName: string;
  projectName?: string;
  location: string;
  transactionType: 'Receipt' | 'Issue' | 'Reservation' | 'Return' | 'Transfer' | 'Adjustment';
  quantity: number;
  unitCost: number;
  date: string;
  referenceDoc: string;
}

export interface FurnitureWorkOrder extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName: string;
  furnitureItem: string;
  quantity: number;
  productionType: 'In-house' | 'Outsourced' | 'Site fabricated';
  workshop: string;
  startDate: string;
  targetCompletion: string;
  stage:
    | 'Planning'
    | 'Cutting'
    | 'Edge banding'
    | 'Assembly'
    | 'Finishing'
    | 'Quality inspection'
    | 'Packing'
    | 'Ready for dispatch'
    | 'Dispatched';
  progress: number;
  drawingApproved: boolean;
  status: 'Awaiting drawing' | 'Approved' | 'In production' | 'Quality inspection' | 'Completed' | 'Dispatched';
}

export interface CuttingListPanelRecord extends BaseEntity {
  referenceNumber: string;
  workOrderRef: string;
  projectName: string;
  furnitureItem: string;
  panelName: string;
  material: string;
  thicknessMm: number;
  lengthMm: number;
  widthMm: number;
  quantity: number;
  grainDirection: 'Length' | 'Width' | 'None';
  edgeBand: string;
  status: 'Planned' | 'Cut' | 'Edge Banded' | 'Complete';
}

export interface DispatchRecord extends BaseEntity {
  referenceNumber: string;
  projectName: string;
  workOrderRef: string;
  destination: string;
  dispatchDate: string;
  furnitureCount: number;
  vehicleRef: string;
  status: 'Packing' | 'Ready for dispatch' | 'Dispatched' | 'Received';
}

export interface InstallationSchedule extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName: string;
  furnitureItem: string;
  category: string;
  teamName: string;
  supervisor: string;
  plannedStart: string;
  plannedFinish: string;
  siteReady: boolean;
  materialReady: boolean;
  progress: number;
  status: 'Planned' | 'Scheduled' | 'In progress' | 'Completed' | 'Approved';
}

export interface DailyProgressReport extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  reportDate: string;
  supervisor: string;
  roomsWorked: string;
  activitiesCompleted: string;
  labourCount: number;
  dailyExpense: number;
  status: 'Draft' | 'Submitted' | 'Approved';
}

export interface Contractor extends BaseEntity {
  referenceNumber: string;
  name: string;
  trade: string;
  mobile: string;
  city: string;
  labourStrength: number;
  approvedValue: number;
  paidAmount: number;
  outstandingAmount: number;
  status: 'Active' | 'Inactive';
}

export interface ContractorBill extends BaseEntity {
  referenceNumber: string;
  contractorName: string;
  projectName: string;
  billingPeriod: string;
  verifiedQty: number;
  rate: number;
  grossValue: number;
  retention: number;
  netPayable: number;
  status: 'Verification pending' | 'Approved' | 'Partially paid' | 'Paid';
}

export interface SiteIssue extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName: string;
  category: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  assignedTo: string;
  dueDate: string;
  status: 'Open' | 'Assigned' | 'In progress' | 'Resolved' | 'Closed';
}

export interface SnagItem extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName: string;
  furnitureItem: string;
  category: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  assignedTo: string;
  dueDate: string;
  status: 'Open' | 'Assigned' | 'In progress' | 'Rectified' | 'Verification pending' | 'Closed';
}

export interface ProjectExpense extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  roomName?: string;
  expenseDate: string;
  category: string;
  vendor: string;
  description: string;
  amount: number;
  paymentMethod: string;
  status: 'Draft' | 'Submitted' | 'Approved' | 'Paid' | 'Rejected';
}

export interface ClientInvoice extends BaseEntity {
  referenceNumber: string;
  clientId: string;
  clientName: string;
  projectId: string;
  projectName: string;
  invoiceType: string;
  milestoneName?: string;
  invoiceDate: string;
  dueDate: string;
  taxableAmount: number;
  taxAmount: number;
  totalAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  status: 'Draft' | 'Issued locally' | 'Partially paid' | 'Paid' | 'Overdue' | 'Cancelled';
}

export interface ClientPayment extends BaseEntity {
  referenceNumber: string;
  clientId: string;
  clientName: string;
  projectId: string;
  projectName: string;
  invoiceId?: string;
  invoiceRef?: string;
  paymentDate: string;
  paymentMethod: 'Cash' | 'UPI' | 'Bank transfer' | 'Cheque' | 'Card';
  amount: number;
  allocatedAmount: number;
  unallocatedAmount: number;
  transactionRef: string;
  status: 'Pending verification' | 'Confirmed' | 'Reversed';
}

export interface SupplierBill extends BaseEntity {
  referenceNumber: string;
  supplierName: string;
  projectName: string;
  poReference: string;
  invoiceRef: string;
  invoiceDate: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  matchStatus: 'Matched' | 'Verification pending' | 'Exception pending';
  status: 'Verification pending' | 'Approved' | 'Partially paid' | 'Paid';
}

export interface Employee extends BaseEntity {
  referenceNumber: string;
  name: string;
  designation: string;
  department: string;
  branchCity: string;
  mobile: string;
  email: string;
  activeProjects: number;
  activeTasks: number;
  utilizationPercent: number;
  monthlySalary: number;
  joiningDate: string;
  status: 'Active' | 'On Leave' | 'Inactive';
}

export interface TimesheetRecord extends BaseEntity {
  employeeName: string;
  projectName: string;
  taskTitle: string;
  workDate: string;
  billableHours: number;
  nonBillableHours: number;
  status: 'Draft' | 'Submitted' | 'Approved';
}

export interface HandoverRecord extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  clientName: string;
  handoverDate: string;
  projectManager: string;
  completedRooms: number;
  openExceptions: number;
  checklistCompletedPercent: number;
  status: 'Preparation' | 'Inspection pending' | 'Ready for handover' | 'Handed over' | 'Closed';
}

export interface WarrantyRecord extends BaseEntity {
  referenceNumber: string;
  projectId: string;
  projectName: string;
  clientName: string;
  roomName: string;
  furnitureItem: string;
  category: string;
  provider: string;
  startDate: string;
  durationMonths: number;
  expiryDate: string;
  status: 'Active' | 'Expiring soon' | 'Expired' | 'Claim open';
}

export interface ServiceRequest extends BaseEntity {
  referenceNumber: string;
  clientName: string;
  projectName: string;
  roomName: string;
  warrantyRef?: string;
  issueCategory: string;
  description: string;
  warrantyEligible: 'Under Review' | 'Eligible' | 'Chargeable';
  priority: 'Low' | 'Medium' | 'High';
  assignedTechnician: string;
  scheduledDate: string;
  status: 'New' | 'Assigned' | 'Visit scheduled' | 'In progress' | 'Resolved' | 'Closed';
}

export interface ClientFeedback extends BaseEntity {
  projectName: string;
  clientName: string;
  feedbackDate: string;
  designRating: number;
  materialRating: number;
  workmanshipRating: number;
  timelineRating: number;
  overallRating: number;
  comments: string;
}

export interface DocumentRecord extends BaseEntity {
  referenceNumber: string;
  title: string;
  projectName: string;
  roomName?: string;
  category: string;
  revision: string;
  uploadedDate: string;
  uploadedBy: string;
  approvalStatus: 'Draft' | 'Pending' | 'Approved' | 'Superseded';
}

export interface NotificationItem extends BaseEntity {
  title: string;
  description: string;
  category: 'Sales' | 'Quotation' | 'Design' | 'Procurement' | 'Production' | 'Execution' | 'Finance' | 'Warranty';
  priority: 'Low' | 'Medium' | 'High';
  linkPath: string;
  isRead: boolean;
}

export interface ActivityLog extends BaseEntity {
  user: string;
  action: string;
  entityType: string;
  entityRef: string;
  projectName?: string;
  description: string;
}

export interface AppSettings {
  id: string;
  theme: 'light' | 'dark' | 'system';
  tableDensity: 'comfortable' | 'compact';
  currency: 'INR';
  defaultTaxRate: number;
  taxInclusive: boolean;
  defaultWastagePercent: number;
  defaultMarkupPercent: number;
  quotationValidityDays: number;
  updatedAt: string;
}
