import { subDays, addDays, format } from 'date-fns';
import { db } from '@/database/db';
import { BRANDING } from '@/config/branding';
import { calculateQuotationTotals, calculateWarrantyExpiry } from '@/services/calculations/engine';
import { formatRefNumber } from '@/utils/formatters';
import type {
  ActivityLog,
  ApprovalRecord,
  BOQRecord,
  Branch,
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
  EnquiryStatus,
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
  ProjectStatus,
  ProjectTask,
  PurchaseOrder,
  PurchaseRequisition,
  Quotation,
  QuotationLine,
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

const TN_CITIES = [
  'Coimbatore',
  'Chennai',
  'Salem',
  'Erode',
  'Tiruppur',
  'Namakkal',
  'Karur',
  'Sivagiri',
  'Gobichettipalayam',
  'Perundurai',
  'Trichy',
  'Madurai',
  'Hosur',
  'Theni',
];

const PROJECT_NAMES = [
  'The Ivory Residence',
  'Urban Nest Apartment',
  'Kongu Heritage Villa',
  'Oakwood Family Home',
  'Casa Verde Interiors',
  'Maple Heights 3BHK',
  'The Minimalist Studio',
  'Aurora Luxury Kitchen',
  'Sandstone Villa',
  'Haven Contemporary Residence',
  'Willow Workspace',
  'Cedar Corporate Office',
  'Atelier Retail Showroom',
  'The Olive Cafe',
  'Meridian Executive Office',
  'Saffron Courtyard Home',
  'Linen & Brass Loft',
  'Kaveri Riverview Flat',
  'Velvet Horizon Penthouse',
  'Banyan Tree Duplex',
  'Teak & Travertine Villa',
  'Pearl Residency 2BHK',
  'Aura Wellness Studio',
  'Summit Tech Office',
];

const CLIENT_NAMES = [
  'Karthik Rajendran',
  'Priya Narayanan',
  'Senthil Kumar',
  'Meenakshi Sundaram',
  'Aravind Balasubramanian',
  'Divya Krishnan',
  'Vijayalakshmi Murugan',
  'Prakash Venkatesan',
  'Ananya Subramanian',
  'Saravanan Natarajan',
  'Kavitha Ramasamy',
  'Deepak Chandrasekar',
  'Lakshmi Menon',
  'Suresh Palanisamy',
  'Nithya Sankar',
  'Ramesh Gopalan',
  'Shruti Iyer',
  'Manoj Prabhu',
  'Gayathri Devi',
  'Bala Vignesh',
  'Harini Selvam',
  'Vinoth Kumar',
  'Aishwarya Mohan',
  'Dinesh Babu',
];

const DESIGNERS = [
  'Anjali Menon',
  'Vikramaditya Rao',
  'Sneha Krishnan',
  'Rohith Sankar',
  'Meera Nair',
  'Kavin Raj',
];

const MANAGERS = ['Arjun Subramanian', 'Pradeep Kumar', 'Selvamani R', 'Nandhini P'];
const SALES_EXECS = ['Keerthi Vasan', 'Santhosh M', 'Swathi B', 'Gokul Nath'];
const PROPERTY_TYPES = [
  'Villa',
  'Apartment',
  'Independent house',
  'Duplex house',
  'Penthouse',
  'Office',
  'Retail showroom',
  'Cafe',
];
const DESIGN_STYLES = [
  'Contemporary',
  'Modern',
  'Indian contemporary',
  'Minimalist',
  'Luxury',
  'Japandi',
  'Scandinavian',
  'Classic',
];
const LEAD_SOURCES = [
  'Instagram',
  'Website',
  'Referral',
  'Google',
  'Architect referral',
  'Builder referral',
  'Walk-in',
  'Exhibition',
];

const ROOM_TYPES = [
  'Living Room',
  'Modular Kitchen',
  'Master Bedroom',
  'Dining Room',
  "Children's Bedroom",
  'Pooja Room',
  'Study Room',
  'Foyer',
];

const COVER_ACCENTS = [
  '#514438',
  '#827566',
  '#B68B55',
  '#3D795B',
  '#527A94',
  '#6E5440',
  '#7A6A58',
  '#4A5D54',
];

function dStr(offsetDays: number): string {
  const base = new Date();
  return format(offsetDays >= 0 ? addDays(base, offsetDays) : subDays(base, Math.abs(offsetDays)), 'yyyy-MM-dd');
}

function isoStr(offsetDays: number): string {
  const base = new Date();
  return (offsetDays >= 0 ? addDays(base, offsetDays) : subDays(base, Math.abs(offsetDays))).toISOString();
}

function pick<T>(arr: T[], idx: number): T {
  return arr[idx % arr.length];
}

export async function ensureDemoDataSeeded(): Promise<boolean> {
  const existingCount = await db.projects.count();
  if (existingCount > 0) return false;
  await seedDemoData();
  return true;
}

export async function resetAndReseedDemoData(): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) {
      await table.clear();
    }
  });
  await seedDemoData();
}

export async function seedDemoData(): Promise<void> {
  const now = new Date().toISOString();
  const yr = new Date().getFullYear();

  // Business Profile & Settings
  await db.businessProfile.put({
    id: 'default',
    businessName: BRANDING.shortName,
    tagline: BRANDING.productTagline,
    logoUrl: BRANDING.officialLogoUrl,
    address: BRANDING.defaultAddress,
    city: BRANDING.defaultCity,
    phone: BRANDING.defaultPhone,
    email: BRANDING.defaultEmail,
    website: BRANDING.companyWebsite,
    gstin: BRANDING.defaultGstin,
    authorizedSignatory: 'Arjun Subramanian — Principal Director',
    defaultTaxRate: 18,
    defaultPaymentTerms: '10% Booking, 20% Design Approval, 30% Production, 25% Delivery, 10% Installation, 5% Handover',
    quotationFooter: 'Powered by Legendary One • Demonstration quotation — internal costs excluded.',
    invoiceFooter: 'Demo tax invoice generated locally for evaluation. Not a certified GST filing.',
    updatedAt: now,
  });

  await db.appSettings.put({
    id: 'default',
    theme: 'light',
    tableDensity: 'comfortable',
    currency: 'INR',
    defaultTaxRate: 18,
    taxInclusive: false,
    defaultWastagePercent: 10,
    defaultMarkupPercent: 32,
    quotationValidityDays: 30,
    updatedAt: now,
  });

  // Branches
  const branches: Branch[] = [
    {
      id: 'br-cbe',
      code: 'CBE',
      name: 'Coimbatore Flagship Studio',
      city: 'Coimbatore',
      address: '42 Race Course Road, Coimbatore 641018',
      managerName: 'Arjun Subramanian',
      phone: '+91 422 450 0190',
      status: 'Active',
      createdAt: isoStr(-365),
      updatedAt: now,
    },
    {
      id: 'br-chn',
      code: 'CHN',
      name: 'Chennai Experience Centre',
      city: 'Chennai',
      address: '18 Khader Nawaz Khan Road, Nungambakkam, Chennai 600006',
      managerName: 'Pradeep Kumar',
      phone: '+91 44 4201 8890',
      status: 'Active',
      createdAt: isoStr(-300),
      updatedAt: now,
    },
    {
      id: 'br-erd',
      code: 'ERD',
      name: 'Erode & Salem Modular Hub',
      city: 'Erode',
      address: '105 Perundurai Road, Erode 638011',
      managerName: 'Selvamani R',
      phone: '+91 424 226 4410',
      status: 'Active',
      createdAt: isoStr(-220),
      updatedAt: now,
    },
  ];
  await db.branches.bulkPut(branches);

  // Clients (24)
  const clients: Client[] = CLIENT_NAMES.map((name, i) => {
    const city = pick(TN_CITIES, i);
    return {
      id: `clt-${i + 1}`,
      referenceNumber: formatRefNumber('CLT', i + 1),
      name,
      companyName: i % 5 === 0 ? `${name.split(' ')[0]} Enterprises` : undefined,
      mobile: `+91 9840${String(100000 + i * 3137).slice(0, 6)}`,
      email: `${name.toLowerCase().replace(/[^a-z]/g, '.')}@demo.local`,
      city,
      district: city,
      state: 'Tamil Nadu',
      pinCode: `6${40 + (i % 9)}${String(100 + i).slice(0, 3)}`,
      billingAddress: `${12 + i * 3}, ${city} Main Road, Tamil Nadu`,
      siteAddress: `Plot ${4 + i}, ${pick(['Green Meadows', 'Heritage Enclave', 'Lotus Gardens', 'Riverfront Avenue'], i)}, ${city}`,
      propertyType: pick(PROPERTY_TYPES, i),
      gstin: i % 5 === 0 ? `33AAACD${1000 + i}F1Z2` : undefined,
      designPreferences: pick(DESIGN_STYLES, i),
      paymentTerms: 'Milestone-based (10/20/30/25/10/5)',
      status: i < 18 ? 'Active' : i < 22 ? 'Completed' : 'Prospect',
      branchId: pick(branches, i).id,
      createdAt: isoStr(-200 + i * 6),
      updatedAt: now,
    };
  });
  await db.clients.bulkPut(clients);

  // Projects (24)
  const projectStatuses: ProjectStatus[] = [
    'Design in progress',
    'Installation in progress',
    'Production',
    'Procurement',
    'Awaiting design approval',
    'Planning',
    'Snag rectification',
    'Ready for handover',
    'Completed',
    'Measurement pending',
    'Finishing',
    'Ready for installation',
  ];

  const projects: Project[] = PROJECT_NAMES.map((name, i) => {
    const client = clients[i];
    const status = i < 18 ? pick(projectStatuses.filter((s) => s !== 'Completed'), i) : i < 22 ? 'Completed' : 'Planning';
    const baseVal = 650000 + (i % 7) * 420000 + (i % 3) * 180000;
    const budget = Math.round(baseVal * 0.68);
    const progress =
      status === 'Completed'
        ? 100
        : status === 'Ready for handover'
          ? 94
          : status === 'Snag rectification'
            ? 88
            : status === 'Finishing'
              ? 78
              : status === 'Installation in progress'
                ? 66
                : status === 'Ready for installation'
                  ? 55
                  : status === 'Production'
                    ? 46
                    : status === 'Procurement'
                      ? 34
                      : status === 'Awaiting design approval'
                        ? 24
                        : status === 'Design in progress'
                          ? 18
                          : 8;
    const actualCost = Math.round(budget * (progress / 100) * (0.94 + (i % 4) * 0.04));
    const invoiced = Math.round(baseVal * Math.min(1, (progress + 10) / 100));
    const collected = Math.round(invoiced * (status === 'Completed' ? 1 : 0.72 + (i % 3) * 0.08));

    return {
      id: `prj-${i + 1}`,
      referenceNumber: formatRefNumber('INT', i + 1, yr),
      name,
      clientId: client.id,
      clientName: client.name,
      propertyType: pick(PROPERTY_TYPES, i),
      projectType: i % 4 === 0 ? 'Modular kitchen' : i % 3 === 0 ? 'Commercial turnkey interiors' : 'Residential turnkey interiors',
      city: client.city,
      siteAddress: client.siteAddress,
      areaSqFt: 1150 + (i % 8) * 380,
      designStyle: pick(DESIGN_STYLES, i),
      assignedDesigner: pick(DESIGNERS, i),
      projectManager: pick(MANAGERS, i),
      siteSupervisor: pick(['Murugan K', 'Rajesh S', 'Siva Kumar', 'Prabu T'], i),
      roomsCount: 4 + (i % 4),
      approvedValue: baseVal,
      budgetAmount: budget,
      actualCost,
      invoicedAmount: invoiced,
      collectedAmount: collected,
      physicalProgress: progress,
      startDate: dStr(-140 + i * 5),
      targetCompletionDate: dStr(status === 'Completed' ? -10 - i : 20 + i * 4),
      status,
      coverAccent: pick(COVER_ACCENTS, i),
      isFavourite: i < 4,
      branchId: pick(branches, i).id,
      createdAt: isoStr(-150 + i * 5),
      updatedAt: now,
    };
  });
  await db.projects.bulkPut(projects);

  // Enquiries (40)
  const enqStatuses: EnquiryStatus[] = [
    'New',
    'Contacted',
    'Qualified',
    'Consultation scheduled',
    'Site visit scheduled',
    'Requirement collected',
    'Quotation requested',
    'Quotation submitted',
    'Negotiation',
    'Converted',
    'Lost',
  ];
  const enquiries: Enquiry[] = Array.from({ length: 40 }, (_, i) => {
    const status = pick(enqStatuses, i);
    const city = pick(TN_CITIES, i);
    return {
      id: `enq-${i + 1}`,
      referenceNumber: formatRefNumber('ENQ', i + 1, yr),
      customerName: i < 24 ? clients[i].name : `Prospect ${pick(['Velmurugan', 'Revathi', 'Sathish', 'Bhuvana', 'Ganesh', 'Janani', 'Madhavan', 'Pavithra'], i)} ${i + 1}`,
      mobile: `+91 9789${String(100000 + i * 2713).slice(0, 6)}`,
      email: `enquiry${i + 1}@demo.local`,
      city,
      propertyType: pick(PROPERTY_TYPES, i),
      propertySizeSqFt: 980 + (i % 9) * 260,
      roomsCount: 2 + (i % 5),
      requirement: pick(
        [
          'Complete 3BHK turnkey interiors with modular kitchen & wardrobes',
          'Luxury L-shaped modular kitchen with quartz countertop',
          'Villa living, dining, master suite & pooja room woodwork',
          'Contemporary corporate office fit-out with workstations',
          'Compact 2BHK minimalist interior package',
          'Retail boutique display units, lighting & reception',
        ],
        i,
      ),
      designStyle: pick(DESIGN_STYLES, i),
      estimatedBudget: 450000 + (i % 10) * 280000,
      leadSource: pick(LEAD_SOURCES, i),
      assignedExecutive: pick(SALES_EXECS, i),
      nextFollowUpDate: dStr((i % 9) - 2),
      status,
      priority: i % 3 === 0 ? 'High' : i % 3 === 1 ? 'Medium' : 'Low',
      daysInStage: 1 + (i % 14),
      lostReason: status === 'Lost' ? pick(['Budget mismatch', 'Project postponed', 'Selected local carpenter'], i) : undefined,
      convertedClientId: status === 'Converted' && i < 24 ? clients[i].id : undefined,
      convertedProjectId: status === 'Converted' && i < 24 ? projects[i].id : undefined,
      branchId: pick(branches, i).id,
      createdAt: isoStr(-90 + i * 2),
      updatedAt: now,
    };
  });
  await db.enquiries.bulkPut(enquiries);

  // Consultations (20) & Site Visits (18) & Requirements (16)
  const consultations: Consultation[] = Array.from({ length: 20 }, (_, i) => ({
    id: `con-${i + 1}`,
    referenceNumber: formatRefNumber('CON', i + 1, yr),
    clientId: pick(clients, i).id,
    clientName: pick(clients, i).name,
    consultationType: pick(
      ['Initial consultation', 'Design consultation', 'Material selection consultation', 'Quotation discussion', 'Design presentation'],
      i,
    ),
    date: dStr((i % 12) - 4),
    startTime: pick(['10:00', '11:30', '14:00', '16:00'], i),
    endTime: pick(['11:00', '12:30', '15:30', '17:30'], i),
    assignedDesigner: pick(DESIGNERS, i),
    location: i % 2 === 0 ? 'Coimbatore Flagship Studio' : 'Client Site',
    estimatedBudget: 800000 + (i % 5) * 450000,
    agenda: 'Review spatial layout, material palette & preliminary budget',
    status: i < 5 ? 'Scheduled' : i < 9 ? 'Confirmed locally' : 'Completed',
    createdAt: isoStr(-40 + i),
    updatedAt: now,
  }));
  await db.consultations.bulkPut(consultations);

  const siteVisits: SiteVisit[] = Array.from({ length: 18 }, (_, i) => ({
    id: `vis-${i + 1}`,
    referenceNumber: formatRefNumber('VIS', i + 1, yr),
    clientName: pick(clients, i).name,
    projectId: pick(projects, i).id,
    projectName: pick(projects, i).name,
    siteAddress: pick(clients, i).siteAddress,
    visitDate: dStr((i % 10) - 5),
    assignedEngineer: pick(['Murugan K', 'Rajesh S', 'Siva Kumar', 'Prabu T'], i),
    purpose: pick(['Initial assessment', 'Site measurement', 'Design verification', 'Installation inspection'], i),
    measurementStatus: i % 3 === 0 ? 'Verified' : i % 3 === 1 ? 'Completed' : 'Pending',
    liftAvailable: i % 2 === 0,
    observations: 'Ceiling slab level checked; electrical conduit points marked.',
    status: i < 4 ? 'Scheduled' : 'Completed',
    createdAt: isoStr(-35 + i),
    updatedAt: now,
  }));
  await db.siteVisits.bulkPut(siteVisits);

  const requirements: ClientRequirement[] = Array.from({ length: 16 }, (_, i) => ({
    id: `req-${i + 1}`,
    referenceNumber: formatRefNumber('REQ', i + 1, yr),
    clientId: pick(clients, i).id,
    clientName: pick(clients, i).name,
    projectId: pick(projects, i).id,
    projectName: pick(projects, i).name,
    propertyType: pick(PROPERTY_TYPES, i),
    areaSqFt: 1200 + i * 120,
    designStyle: pick(DESIGN_STYLES, i),
    colourScheme: pick(['Warm Ivory & Brushed Brass', 'Natural Oak & Charcoal', 'Soft Taupe & Sage', 'Walnut & Cream'], i),
    estimatedBudget: 950000 + i * 180000,
    rooms: ['Living Room', 'Modular Kitchen', 'Master Bedroom', 'Dining Room'],
    kitchenLayout: pick(['L-shaped', 'U-shaped', 'Parallel', 'Island'], i),
    wardrobePreference: pick(['Sliding mirror & matte laminate', 'Hinged teak veneer', 'Walk-in glass profile'], i),
    approvalStatus: i % 3 === 0 ? 'Approved' : i % 3 === 1 ? 'Pending Approval' : 'Draft',
    createdAt: isoStr(-60 + i * 2),
    updatedAt: now,
  }));
  await db.requirements.bulkPut(requirements);

  // Project Rooms (60) & Measurements (48)
  const rooms: ProjectRoom[] = [];
  let rIdx = 1;
  projects.slice(0, 15).forEach((p, pi) => {
    for (let j = 0; j < 4; j++) {
      const rType = pick(ROOM_TYPES, j + pi);
      const len = 10 + ((pi + j) % 8);
      const wid = 9 + ((pi + j * 2) % 6);
      const area = len * wid;
      const est = Math.round(p.approvedValue / 4);
      rooms.push({
        id: `rm-${rIdx}`,
        referenceNumber: formatRefNumber('ROOM', rIdx),
        projectId: p.id,
        projectName: p.name,
        roomName: rType,
        roomType: rType,
        floor: j < 2 ? 'Ground Floor' : 'First Floor',
        lengthFt: len,
        widthFt: wid,
        heightFt: 10,
        areaSqFt: area,
        designStyle: p.designStyle,
        assignedDesigner: p.assignedDesigner,
        estimatedValue: est,
        approvedValue: Math.round(est * 0.96),
        progress: p.physicalProgress,
        status: p.physicalProgress > 80 ? 'Completed' : p.physicalProgress > 55 ? 'Installation' : p.physicalProgress > 35 ? 'Production' : 'Design in progress',
        createdAt: p.createdAt,
        updatedAt: now,
      });
      rIdx++;
    }
  });
  await db.rooms.bulkPut(rooms);

  const measurements: SiteMeasurement[] = rooms.slice(0, 40).map((r, i) => ({
    id: `msr-${i + 1}`,
    referenceNumber: formatRefNumber('MSR', i + 1, yr),
    projectId: r.projectId,
    projectName: r.projectName,
    roomId: r.id,
    roomName: r.roomName,
    category: pick(['Floor area', 'Wall area', 'Kitchen countertop', 'Wardrobe elevation', 'False ceiling', 'TV unit'], i),
    description: `${r.roomName} primary dimension verification`,
    length: r.lengthFt,
    width: r.widthFt,
    height: r.heightFt,
    unit: 'ft',
    deductionsSqFt: i % 3 === 0 ? 18 : 0,
    grossAreaSqFt: r.areaSqFt,
    netAreaSqFt: Math.max(0, r.areaSqFt - (i % 3 === 0 ? 18 : 0)),
    recordedDate: dStr(-50 + i),
    recordedBy: pick(['Murugan K', 'Rajesh S', 'Vikramaditya Rao'], i),
    verificationStatus: i % 4 === 0 ? 'Preliminary' : 'Verified',
    createdAt: isoStr(-50 + i),
    updatedAt: now,
  }));
  await db.measurements.bulkPut(measurements);

  // Materials (24) & Finishes (12) & Samples (12)
  const matTemplates = [
    ['18mm BWP Plywood (Marine)', 'Plywood', 'CenturyPly', 'Raw', '18mm', '8x4 ft', 'Sheet', 2150, 2750, '#C7A97F'],
    ['16mm HDHMR Board', 'HDHMR boards', 'Action Tesa', 'Raw', '16mm', '8x4 ft', 'Sheet', 1780, 2280, '#B9986E'],
    ['6mm Commercial Back Panel', 'Plywood', 'Greenply', 'Raw', '6mm', '8x4 ft', 'Sheet', 680, 920, '#D4BA93'],
    ['Matte Ivory Laminate', 'Laminates', 'Merino', 'Super matte', '1mm', '8x4 ft', 'Sheet', 1120, 1490, '#EFE9DE'],
    ['Natural Oak Laminate', 'Laminates', 'Greenlam', 'Wood grain', '1mm', '8x4 ft', 'Sheet', 1240, 1650, '#C19A6B'],
    ['Walnut Wood-Grain Laminate', 'Laminates', 'Royal Touche', 'Textured', '1mm', '8x4 ft', 'Sheet', 1380, 1840, '#6B4C35'],
    ['High-Gloss Acrylic Shutter', 'Acrylic sheets', 'Rehau', 'High gloss', '1.5mm', '8x4 ft', 'Sheet', 3250, 4200, '#DDD6CC'],
    ['Brushed Brass Profile Handle', 'Handles', 'Hafele', 'Metallic', '200mm', 'Standard', 'Nos', 420, 620, '#B68B55'],
    ['Soft-Close Concealed Hinge', 'Hinges', 'Hettich', 'Metallic', '110°', 'Standard', 'Pair', 240, 360, '#9E9E9E'],
    ['Telescopic Drawer Channel', 'Drawer channels', 'Ebco', 'Metallic', '500mm', 'Heavy duty', 'Set', 580, 820, '#8A8D91'],
    ['Calacatta Quartz Countertop', 'Quartz', 'KalingaStone', 'Marble finish', '20mm', 'Slab', 'Sq.Ft', 480, 690, '#ECEAE4'],
    ['Gypsum Ceiling Board', 'Gypsum boards', 'Saint-Gobain', 'Matte', '12.5mm', '6x4 ft', 'Sheet', 440, 620, '#F3F2EE'],
    ['Warm White COB & LED Strip', 'Lighting', 'Philips', 'Matte', '3000K', '5m roll', 'Roll', 950, 1380, '#F4D58D'],
    ['Fluted Charcoal Wall Panel', 'Decorative panels', 'Euro Pratik', 'Textured', '12mm', '8x0.5 ft', 'Panel', 820, 1180, '#494542'],
    ['Royal Luxury Interior Emulsion', 'Paint', 'Asian Paints', 'Matte', '—', '20 Litre', 'Bucket', 6400, 8200, '#E7E0D4'],
    ['Teak Veneer Sheet', 'Veneers', 'CenturyVeneer', 'Veneer finish', '4mm', '8x4 ft', 'Sheet', 2950, 3850, '#8C5E3C'],
    ['Tinted Bronze Mirror', 'Mirrors', 'Saint-Gobain', 'Glossy', '5mm', 'Custom', 'Sq.Ft', 185, 290, '#967969'],
    ['Sage Green Velvet Upholstery', 'Upholstery', 'D Decor', 'Fabric finish', '—', '54 in', 'Metre', 920, 1320, '#6F8571'],
    ['ABS Edge Band Tape', 'Edge bands', 'Rehau', 'Matte', '2mm', '50m roll', 'Roll', 560, 790, '#D2C5B4'],
    ['D3 Wood Adhesive', 'Adhesives', 'Fevicol', '—', '—', '50 kg', 'Drum', 5900, 7100, '#E0D7C5'],
  ] as const;

  const materials: MaterialItem[] = matTemplates.map((m, i) => ({
    id: `mat-${i + 1}`,
    referenceNumber: formatRefNumber('MAT', i + 1),
    name: m[0],
    category: m[1],
    brand: m[2],
    finish: m[3],
    thickness: m[4],
    size: m[5],
    unit: m[6],
    purchaseRate: m[7],
    sellingRate: m[8],
    wastagePercent: m[1] === 'Plywood' || m[1] === 'Laminates' ? 12 : 5,
    supplierName: pick(['Kongu Timber & Ply', 'Southern Hardware Depot', 'Deccan Surfaces', 'Apex Lighting & Electricals'], i),
    hexColor: m[9],
    stockQty: 18 + (i * 13) % 120,
    reservedQty: 5 + (i * 4) % 24,
    reorderLevel: 20,
    location: pick(['Main warehouse', 'Furniture workshop', 'Material store'], i),
    status: (18 + (i * 13) % 120) < 25 ? 'Low Stock' : 'Active',
    createdAt: isoStr(-120),
    updatedAt: now,
  }));
  await db.materials.bulkPut(materials);

  const finishes: MaterialFinish[] = matTemplates.slice(3, 15).map((m, i) => ({
    id: `fin-${i + 1}`,
    referenceNumber: formatRefNumber('FIN', i + 1),
    name: m[0],
    materialCategory: m[1],
    brand: m[2],
    finishType: m[3],
    hexColor: m[9],
    priceCategory: i % 3 === 0 ? 'Luxury' : i % 3 === 1 ? 'Premium' : 'Standard',
    applicationArea: pick(['Cabinet shutters', 'Wall panelling', 'Countertop', 'Wardrobe'], i),
    status: 'Active',
    createdAt: isoStr(-90),
    updatedAt: now,
  }));
  await db.finishes.bulkPut(finishes);

  const samples: MaterialSample[] = matTemplates.slice(0, 12).map((m, i) => ({
    id: `smp-${i + 1}`,
    referenceNumber: formatRefNumber('SMP', i + 1),
    materialName: m[0],
    finish: m[3],
    brand: m[2],
    storageLocation: `Rack ${String.fromCharCode(65 + (i % 4))}-${i + 1}`,
    assignedProject: i % 2 === 0 ? pick(projects, i).name : undefined,
    assignedClient: i % 2 === 0 ? pick(projects, i).clientName : undefined,
    returnDueDate: i % 2 === 0 ? dStr(5 + i) : undefined,
    status: i % 3 === 0 ? 'With client' : i % 3 === 1 ? 'Available' : 'Issued',
    createdAt: isoStr(-60),
    updatedAt: now,
  }));
  await db.samples.bulkPut(samples);

  const materialSelections: MaterialSelection[] = rooms.slice(0, 18).map((r, i) => {
    const mat = pick(materials, i);
    return {
      id: `msl-${i + 1}`,
      projectId: r.projectId,
      projectName: r.projectName,
      roomName: r.roomName,
      applicationArea: pick(['Shutters', 'Carcass', 'Countertop', 'Feature Wall', 'Ceiling'], i),
      materialName: mat.name,
      finish: mat.finish,
      brand: mat.brand,
      quantity: 4 + (i % 8),
      unit: mat.unit,
      estimatedCost: (4 + (i % 8)) * mat.sellingRate,
      hexColor: mat.hexColor,
      approvalStatus: pick(['Approved', 'Client approval pending', 'Proposed', 'Sample requested'], i),
      createdAt: isoStr(-30 + i),
      updatedAt: now,
    };
  });
  await db.materialSelections.bulkPut(materialSelections);

  // Furniture Catalogue (14) & Specs (16)
  const furnData = [
    ['Modular Kitchen Base Unit', 'Modular kitchen base unit', '600 × 720 × 560 mm', '18mm BWP Ply', 'Acrylic / Matte Lam', 'Super matte', 'Hettich Soft-Close', 'Sq.Ft', 1250, 1850, 18],
    ['Modular Kitchen Wall Unit', 'Modular kitchen wall unit', '600 × 700 × 320 mm', '18mm BWP Ply', 'High-Gloss Acrylic', 'High gloss', 'Hafele Lift-Up', 'Sq.Ft', 1100, 1650, 18],
    ['Tall Pantry Unit', 'Tall kitchen unit', '600 × 2100 × 560 mm', '18mm BWP Ply', 'Matte Laminate', 'Matte', 'Ebco Pull-Out', 'Per Item', 24000, 34500, 22],
    ['Sliding Glass Wardrobe', 'Sliding wardrobe', '2400 × 2400 × 600 mm', '18mm HDHMR', 'Tinted Bronze Glass', 'Glossy', 'Hettich TopLine', 'Sq.Ft', 1420, 2150, 24],
    ['Hinged Full-Height Wardrobe', 'Hinged wardrobe', '1800 × 2400 × 580 mm', '18mm BWP Ply', 'Matte Ivory Lam', 'Super matte', 'Hettich Sensys', 'Sq.Ft', 1180, 1720, 20],
    ['Floating TV Console Unit', 'TV unit', '2400 × 420 × 400 mm', '18mm HDHMR', 'Walnut Veneer', 'Veneer finish', 'Soft-Close Tandem', 'Running Ft', 1650, 2480, 14],
    ['Teak & Brass Pooja Unit', 'Pooja unit', '900 × 2100 × 450 mm', '18mm BWP Ply', 'Teak Veneer', 'PU finish', 'Brushed Brass Knob', 'Per Item', 32000, 48000, 25],
    ['Crockery & Bar Display Unit', 'Crockery unit', '1500 × 2100 × 420 mm', '18mm HDHMR', 'Fluted Glass', 'Metallic', 'Warm LED Profile', 'Sq.Ft', 1350, 1980, 21],
    ['Foyer Shoe Console', 'Shoe rack', '1200 × 900 × 350 mm', '18mm HDHMR', 'Natural Oak Lam', 'Wood grain', 'Soft-Close Hinge', 'Sq.Ft', 980, 1450, 12],
    ['Executive Study Workstation', 'Study table', '1500 × 750 × 600 mm', '18mm HDHMR', 'Natural Oak Lam', 'Matte', 'Telescopic Channel', 'Per Item', 16500, 24500, 14],
    ['Upholstered King Bed', 'Bed', '1900 × 2000 mm', '18mm BWP Ply', 'Sage Velvet', 'Fabric finish', 'Hydraulic Lift', 'Per Item', 38000, 56000, 22],
    ['Modular Office Workstation', 'Office workstation', '1200 × 750 × 600 mm', '25mm Prelam PB', 'Frost White', 'Matte', 'Cable Raceway', 'Per Item', 8800, 13200, 15],
  ] as const;

  const furnitureCatalogue: FurnitureItem[] = furnData.map((f, i) => ({
    id: `fur-${i + 1}`,
    referenceNumber: formatRefNumber('FUR', i + 1),
    name: f[0],
    category: f[1],
    dimensions: f[2],
    carcassMaterial: f[3],
    shutterMaterial: f[4],
    finish: f[5],
    hardware: f[6],
    pricingMethod: f[7],
    standardCost: f[8],
    standardRate: f[9],
    leadTimeDays: f[10],
    status: 'Active',
    createdAt: isoStr(-100),
    updatedAt: now,
  }));
  await db.furnitureCatalogue.bulkPut(furnitureCatalogue);

  const furnitureSpecs: FurnitureSpec[] = rooms.slice(0, 16).map((r, i) => {
    const f = pick(furnitureCatalogue, i);
    return {
      id: `fsp-${i + 1}`,
      referenceNumber: formatRefNumber('FSP', i + 1, yr),
      projectId: r.projectId,
      projectName: r.projectName,
      roomName: r.roomName,
      furnitureName: f.name,
      category: f.category,
      widthMm: 1200 + (i % 4) * 300,
      heightMm: 2100,
      depthMm: 580,
      quantity: 1 + (i % 2),
      carcass: f.carcassMaterial,
      shutter: f.shutterMaterial,
      finish: f.finish,
      hardware: f.hardware,
      drawingRevision: `R0${i % 3}`,
      status: pick(['Approved', 'Production ready', 'In production', 'Client approval pending'], i),
      createdAt: isoStr(-28 + i),
      updatedAt: now,
    };
  });
  await db.furnitureSpecs.bulkPut(furnitureSpecs);

  // Rates, Services, Packages
  const rates: RateItem[] = [
    ['Modular Kitchen (BWP + Laminate)', 'Modular kitchen', '18mm BWP carcass + 1mm Merino matte', 'Sq.Ft', 880, 260, 160, 80, 1380, 1890],
    ['Modular Kitchen (HDHMR + Acrylic)', 'Modular kitchen', '16mm HDHMR + 1.5mm Rehau Acrylic', 'Sq.Ft', 1050, 280, 210, 90, 1630, 2250],
    ['Hinged Wardrobe (BWP + Laminate)', 'Wardrobes', '18mm BWP + Hettich soft-close', 'Sq.Ft', 760, 240, 130, 70, 1200, 1680],
    ['Sliding Wardrobe (Bronze Mirror)', 'Wardrobes', '18mm HDHMR + profile track system', 'Sq.Ft', 960, 280, 220, 90, 1550, 2180],
    ['Gypsum False Ceiling (Plain)', 'False ceiling', 'Saint-Gobain 12.5mm + GI framing', 'Sq.Ft', 55, 32, 0, 10, 97, 135],
    ['Interior Luxury Emulsion Painting', 'Painting', '2 coats putty + primer + 2 coats', 'Sq.Ft', 18, 14, 0, 4, 36, 52],
    ['Fluted Wall Panelling (WPC/MDF)', 'Wall panelling', '12mm fluted + backing & adhesive', 'Sq.Ft', 210, 85, 0, 25, 320, 460],
    ['Electrical Point Shifting & Wiring', 'Electrical', 'Finolex wire + modular switch box', 'Point', 380, 280, 140, 50, 850, 1220],
    ['Quartz Countertop Fabrication', 'Countertops', '20mm KalingaStone + bullnose edge', 'Sq.Ft', 480, 110, 0, 40, 630, 880],
    ['TV Console (Veneer + PU)', 'Modular furniture', '18mm HDHMR + Teak veneer', 'Sq.Ft', 980, 320, 140, 80, 1520, 2120],
  ].map((r, i) => ({
    id: `rt-${i + 1}`,
    referenceNumber: formatRefNumber('RT', i + 1),
    name: r[0] as string,
    category: r[1] as string,
    specification: r[2] as string,
    unit: r[3] as string,
    materialCost: r[4] as number,
    labourCost: r[5] as number,
    hardwareCost: r[6] as number,
    otherCost: r[7] as number,
    totalCost: r[8] as number,
    sellingRate: r[9] as number,
    effectiveDate: dStr(-90),
    status: 'Active',
    createdAt: isoStr(-90),
    updatedAt: now,
  }));
  await db.rates.bulkPut(rates);

  const services: ServiceItem[] = [
    ['Interior Design Consultation', 'Design', 'Sq.Ft', 45, 75, 18, 10],
    ['3D Visualization & Walkthrough', 'Visualization', 'Room', 4500, 7500, 18, 5],
    ['Site Laser Measurement & Survey', 'Site measurement', 'Visit', 2000, 3500, 18, 1],
    ['Modular Kitchen Installation', 'Installation', 'Set', 9500, 14500, 18, 4],
    ['False Ceiling Gypsum Work', 'False ceiling', 'Sq.Ft', 85, 128, 18, 7],
    ['Premium Emulsion Painting', 'Painting', 'Sq.Ft', 32, 48, 18, 6],
    ['Electrical & Lighting Layout', 'Electrical', 'Point', 800, 1200, 18, 5],
    ['Deep Post-Installation Cleaning', 'Handover services', 'Job', 4800, 7500, 18, 1],
  ].map((s, i) => ({
    id: `svc-${i + 1}`,
    referenceNumber: formatRefNumber('SVC', i + 1),
    name: s[0] as string,
    category: s[1] as string,
    unit: s[2] as string,
    baseCost: s[3] as number,
    sellingRate: s[4] as number,
    taxPercent: s[5] as number,
    estimatedDays: s[6] as number,
    status: 'Active',
    createdAt: isoStr(-90),
    updatedAt: now,
  }));
  await db.services.bulkPut(services);

  const packages: InteriorPackage[] = [
    {
      id: 'pkg-1',
      referenceNumber: 'PKG-0001',
      name: 'Essential 2BHK Interiors',
      tier: 'Essential',
      propertyType: 'Apartment',
      includedRooms: ['Living Room', 'Modular Kitchen', 'Master Bedroom', 'Guest Bedroom'],
      materialSummary: '16mm HDHMR + 0.8mm Matte Laminates',
      hardwareSummary: 'Ebco Standard Soft-Close',
      estimatedCost: 410000,
      sellingPrice: 565000,
      durationDays: 45,
      warrantyYears: 5,
      status: 'Active',
      createdAt: isoStr(-90),
      updatedAt: now,
    },
    {
      id: 'pkg-2',
      referenceNumber: 'PKG-0002',
      name: 'Comfort 3BHK Interiors',
      tier: 'Comfort',
      propertyType: 'Apartment',
      includedRooms: ['Living Room', 'Dining', 'Modular Kitchen', '3 Bedrooms', 'Pooja'],
      materialSummary: '18mm BWP Kitchen + HDHMR Wardrobes + Merino Laminate',
      hardwareSummary: 'Hettich Soft-Close Hinges & Channels',
      estimatedCost: 685000,
      sellingPrice: 945000,
      durationDays: 60,
      warrantyYears: 7,
      status: 'Active',
      createdAt: isoStr(-90),
      updatedAt: now,
    },
    {
      id: 'pkg-3',
      referenceNumber: 'PKG-0003',
      name: 'Premium Turnkey Residence',
      tier: 'Premium',
      propertyType: 'Villa',
      includedRooms: ['Living', 'Dining', 'Island Kitchen', '3 Bedrooms', 'Study', 'Foyer'],
      materialSummary: '18mm BWP + Acrylic & Veneer Finishes + Quartz Countertop',
      hardwareSummary: 'Hafele / Hettich Premium Range',
      estimatedCost: 1180000,
      sellingPrice: 1650000,
      durationDays: 85,
      warrantyYears: 10,
      status: 'Active',
      createdAt: isoStr(-90),
      updatedAt: now,
    },
    {
      id: 'pkg-4',
      referenceNumber: 'PKG-0004',
      name: 'Luxury Bespoke Villa',
      tier: 'Luxury',
      propertyType: 'Villa',
      includedRooms: ['Double-Height Living', 'Dry & Wet Kitchen', '4 Suites', 'Home Theatre', 'Pooja'],
      materialSummary: 'Marine BWP + Teak Veneer + PU Polish + Imported Marble',
      hardwareSummary: 'Blum / Hafele Concealed Series',
      estimatedCost: 2250000,
      sellingPrice: 3180000,
      durationDays: 120,
      warrantyYears: 10,
      status: 'Active',
      createdAt: isoStr(-90),
      updatedAt: now,
    },
  ];
  await db.packages.bulkPut(packages);

  // Design Concepts (16), Mood Boards (6), Colour Palettes (6), Drawings (14), Renders (12)
  const concepts: DesignConcept[] = rooms.slice(0, 16).map((r, i) => ({
    id: `des-${i + 1}`,
    referenceNumber: formatRefNumber('DES', i + 1, yr),
    projectId: r.projectId,
    projectName: r.projectName,
    roomName: r.roomName,
    title: `${r.designStyle} ${r.roomName} Concept`,
    designStyle: r.designStyle,
    designer: r.assignedDesigner,
    revision: `R0${i % 3}`,
    submissionDate: dStr(-30 + i * 2),
    estimatedBudget: r.estimatedValue,
    paletteHexes: i % 2 === 0 ? ['#514438', '#B68B55', '#F7F5F1', '#827566'] : ['#3D5A50', '#D9CBB8', '#292522', '#A89F91'],
    description: `Warm architectural palette combining ${r.designStyle.toLowerCase()} geometry with tactile natural laminates, fluted accents, and warm 3000K indirect lighting.`,
    approvalStatus: pick(['Approved', 'Ready for presentation', 'Presented', 'Revision requested', 'Draft'], i),
    createdAt: isoStr(-32 + i),
    updatedAt: now,
  }));
  await db.designConcepts.bulkPut(concepts);

  const moodBoards: MoodBoard[] = [
    {
      id: 'mb-1',
      referenceNumber: formatRefNumber('MB', 1, yr),
      title: 'The Ivory Residence — Living Room',
      projectId: projects[0].id,
      projectName: projects[0].name,
      roomName: 'Living Room',
      designer: 'Anjali Menon',
      boardType: 'Living room',
      backgroundColor: '#F7F5F1',
      revision: 'R01',
      approvalStatus: 'Approved',
      objects: [
        { id: 'o1', type: 'swatch', x: 40, y: 40, width: 150, height: 150, fill: '#514438', label: 'Walnut Veneer' },
        { id: 'o2', type: 'swatch', x: 210, y: 40, width: 150, height: 150, fill: '#B68B55', label: 'Brushed Brass' },
        { id: 'o3', type: 'swatch', x: 380, y: 40, width: 150, height: 150, fill: '#EEE9E2', label: 'Matte Ivory Lam' },
        { id: 'o4', type: 'swatch', x: 550, y: 40, width: 150, height: 150, fill: '#3D795B', label: 'Sage Velvet' },
        { id: 'o5', type: 'rect', x: 40, y: 220, width: 320, height: 180, fill: '#D8C9B5', stroke: '#514438', label: 'Travertine Flooring' },
        { id: 'o6', type: 'text', x: 385, y: 245, width: 300, height: 90, fill: '#292522', fontSize: 22, text: 'Warm Architectural\nMinimalism' },
        { id: 'o7', type: 'label', x: 385, y: 340, width: 220, height: 40, fill: '#514438', text: '3000K Warm Cove LED' },
      ],
      createdAt: isoStr(-25),
      updatedAt: now,
    },
    {
      id: 'mb-2',
      referenceNumber: formatRefNumber('MB', 2, yr),
      title: 'Aurora Luxury Kitchen Palette',
      projectId: projects[7].id,
      projectName: projects[7].name,
      roomName: 'Modular Kitchen',
      designer: 'Sneha Krishnan',
      boardType: 'Kitchen',
      backgroundColor: '#FAF8F5',
      revision: 'R00',
      approvalStatus: 'Ready for presentation',
      objects: [
        { id: 'k1', type: 'swatch', x: 50, y: 50, width: 170, height: 140, fill: '#ECEAE4', label: 'Calacatta Quartz' },
        { id: 'k2', type: 'swatch', x: 240, y: 50, width: 170, height: 140, fill: '#494542', label: 'Charcoal Fluted' },
        { id: 'k3', type: 'swatch', x: 430, y: 50, width: 170, height: 140, fill: '#C19A6B', label: 'Natural Oak' },
        { id: 'k4', type: 'circle', x: 640, y: 70, width: 100, height: 100, fill: '#B68B55', label: 'Brass Pull' },
        { id: 'k5', type: 'text', x: 50, y: 230, width: 520, height: 60, fill: '#392E26', fontSize: 20, text: 'Handleless Acrylic & Quartz Island Concept' },
      ],
      createdAt: isoStr(-12),
      updatedAt: now,
    },
  ];
  await db.moodBoards.bulkPut(moodBoards);

  const palettes: ColourPalette[] = [
    {
      id: 'pal-1',
      name: 'Warm Architectural Ivory',
      projectId: projects[0].id,
      projectName: projects[0].name,
      roomName: 'Living Room',
      designStyle: 'Contemporary',
      colors: [
        { role: 'Primary', name: 'Architectural Brown', hex: '#514438' },
        { role: 'Secondary', name: 'Natural Taupe', hex: '#827566' },
        { role: 'Accent', name: 'Brushed Brass', hex: '#B68B55' },
        { role: 'Neutral', name: 'Warm Ivory', hex: '#F7F5F1' },
      ],
      approvalStatus: 'Approved',
      createdAt: isoStr(-30),
      updatedAt: now,
    },
    {
      id: 'pal-2',
      name: 'Kongu Teak & Sage',
      projectId: projects[2].id,
      projectName: projects[2].name,
      roomName: 'Master Bedroom',
      designStyle: 'Indian contemporary',
      colors: [
        { role: 'Primary', name: 'Aged Teak', hex: '#6B4C35' },
        { role: 'Secondary', name: 'Olive Sage', hex: '#5D7361' },
        { role: 'Accent', name: 'Antique Gold', hex: '#C6A15B' },
        { role: 'Neutral', name: 'Linen Cream', hex: '#EFE9E0' },
      ],
      approvalStatus: 'Approved',
      createdAt: isoStr(-22),
      updatedAt: now,
    },
    {
      id: 'pal-3',
      name: 'Japandi Calm Studio',
      projectId: projects[6].id,
      projectName: projects[6].name,
      roomName: 'Study Room',
      designStyle: 'Japandi',
      colors: [
        { role: 'Primary', name: 'Charcoal Stone', hex: '#3E3A37' },
        { role: 'Secondary', name: 'Light Ash Oak', hex: '#C9B398' },
        { role: 'Accent', name: 'Muted Slate', hex: '#637C8A' },
        { role: 'Neutral', name: 'Chalk White', hex: '#F5F3EF' },
      ],
      approvalStatus: 'Draft',
      createdAt: isoStr(-15),
      updatedAt: now,
    },
  ];
  await db.colourPalettes.bulkPut(palettes);

  const drawings: DesignDrawing[] = rooms.slice(0, 14).map((r, i) => ({
    id: `drw-${i + 1}`,
    referenceNumber: formatRefNumber('DRW', i + 1, yr),
    projectId: r.projectId,
    projectName: r.projectName,
    roomName: r.roomName,
    title: `${r.roomName} — ${pick(['Proposed floor plan', 'Furniture layout', 'Electrical layout', 'Kitchen elevation', 'False ceiling layout', 'Wardrobe elevation'], i)}`,
    drawingType: pick(['Proposed floor plan', 'Furniture layout', 'Electrical layout', 'Kitchen elevation', 'False ceiling layout', 'Wardrobe elevation'], i),
    revision: `R0${i % 3}`,
    designer: r.assignedDesigner,
    issueDate: dStr(-20 + i),
    approvalStatus: pick(['Approved', 'Submitted', 'Draft', 'Superseded'], i),
    createdAt: isoStr(-22 + i),
    updatedAt: now,
  }));
  await db.drawings.bulkPut(drawings);

  const renders: RenderImage[] = rooms.slice(0, 12).map((r, i) => ({
    id: `rnd-${i + 1}`,
    referenceNumber: formatRefNumber('RND', i + 1, yr),
    projectId: r.projectId,
    projectName: r.projectName,
    roomName: r.roomName,
    title: `${r.roomName} — Camera View ${i % 2 === 0 ? 'A' : 'B'}`,
    category: r.roomType,
    designer: r.assignedDesigner,
    revision: `R0${i % 2}`,
    accentColor: pick(COVER_ACCENTS, i),
    secondaryColor: pick(['#D8C4AB', '#B68B55', '#827566', '#6F8571'], i),
    isFavourite: i < 3,
    approvalStatus: pick(['Approved', 'Presented', 'Revision requested', 'Draft'], i),
    createdAt: isoStr(-18 + i),
    updatedAt: now,
  }));
  await db.renders.bulkPut(renders);

  // Quotations (18) computed through our real quotation calculation engine!
  const quotations: Quotation[] = projects.slice(0, 18).map((p, i) => {
    const lines: QuotationLine[] = [
      {
        id: `ql-${i}-1`,
        roomName: 'Modular Kitchen',
        category: 'Modular kitchen',
        itemName: 'L-Shaped Modular Kitchen Base & Wall Units',
        specification: '18mm BWP Marine Ply, 1mm Merino Matte Ivory Laminate, Hettich Soft-Close',
        dimensions: '14 ft × 10 ft',
        quantity: 95 + (i % 5) * 15,
        unit: 'Sq.Ft',
        unitCost: 1320,
        sellingRate: 1890,
        discountType: 'percent',
        discountValue: 0,
        taxRatePercent: 18,
        isOptional: false,
        isSelected: true,
      },
      {
        id: `ql-${i}-2`,
        roomName: 'Master Bedroom',
        category: 'Wardrobes',
        itemName: 'Floor-to-Ceiling Sliding Wardrobe with Loft',
        specification: '18mm HDHMR carcass, Tinted bronze mirror + oak laminate shutters',
        dimensions: '8 ft × 9 ft',
        quantity: 72 + (i % 3) * 12,
        unit: 'Sq.Ft',
        unitCost: 1480,
        sellingRate: 2150,
        discountType: 'percent',
        discountValue: 0,
        taxRatePercent: 18,
        isOptional: false,
        isSelected: true,
      },
      {
        id: `ql-${i}-3`,
        roomName: 'Living Room',
        category: 'Modular furniture',
        itemName: 'Floating TV Console & Fluted Wall Panelling',
        specification: '18mm HDHMR, Walnut veneer with concealed warm LED strip',
        dimensions: '10 ft × 8 ft',
        quantity: 80,
        unit: 'Sq.Ft',
        unitCost: 1120,
        sellingRate: 1620,
        discountType: 'percent',
        discountValue: 5,
        taxRatePercent: 18,
        isOptional: false,
        isSelected: true,
      },
      {
        id: `ql-${i}-4`,
        roomName: 'Living Room',
        category: 'False ceiling',
        itemName: 'Saint-Gobain Gypsum False Ceiling & Cove',
        specification: '12.5mm board with GI framing & putty finish',
        dimensions: 'All main areas',
        quantity: 420 + (i % 4) * 80,
        unit: 'Sq.Ft',
        unitCost: 92,
        sellingRate: 135,
        discountType: 'percent',
        discountValue: 0,
        taxRatePercent: 18,
        isOptional: false,
        isSelected: true,
      },
      {
        id: `ql-${i}-5`,
        roomName: 'Pooja Room',
        category: 'Custom furniture',
        itemName: 'Teak & Brass CNC Lattice Pooja Mandap (Optional)',
        specification: 'Optional decorative upgrade with backlit marble panel',
        dimensions: '3 ft × 7 ft',
        quantity: 1,
        unit: 'Set',
        unitCost: 34000,
        sellingRate: 48500,
        discountType: 'fixed',
        discountValue: 0,
        taxRatePercent: 18,
        isOptional: true,
        isSelected: i % 2 === 0,
      },
    ];

    const calc = calculateQuotationTotals({
      lines,
      projectDiscountType: 'percent',
      projectDiscountValue: i % 3 === 0 ? 5 : 2,
      additionalCharges: 28000,
      additionalChargesTaxRate: 18,
      taxInclusive: false,
      autoRoundToRupee: true,
    });

    const status: Quotation['status'] = pick(
      ['Accepted', 'Issued locally', 'Internal review', 'Revision requested', 'Negotiation', 'Draft', 'Accepted', 'Expired'],
      i,
    );

    return {
      id: `qt-${i + 1}`,
      referenceNumber: formatRefNumber('QT', i + 1, yr),
      revision: i % 4 === 0 ? 'R02' : i % 3 === 0 ? 'R01' : 'R00',
      clientId: p.clientId,
      clientName: p.clientName,
      projectId: p.id,
      projectName: p.name,
      propertyType: p.propertyType,
      title: `${p.name} — Turnkey Interior Proposal`,
      preparedBy: p.assignedDesigner,
      quotationDate: dStr(-45 + i * 2),
      validityDate: dStr(-15 + i * 4),
      template: pick(
        ['Signature Luxury', 'Contemporary Studio', 'Technical Detailed', 'Room-by-Room Presentation'],
        i,
      ),
      lines,
      projectDiscountType: 'percent',
      projectDiscountValue: i % 3 === 0 ? 5 : 2,
      additionalCharges: 28000,
      taxInclusive: false,
      subtotal: calc.subtotal,
      discountAmount: calc.totalLineDiscounts + calc.projectDiscount,
      taxableAmount: calc.taxableAmount,
      taxAmount: calc.totalTax,
      roundingAdjustment: calc.roundingAdjustment,
      finalAmount: calc.finalTotal,
      estimatedDirectCost: calc.estimatedDirectCost,
      estimatedGrossProfit: calc.estimatedGrossProfit,
      estimatedGrossMarginPercent: calc.estimatedGrossMarginPercent,
      paymentMilestones: [
        { id: 'pm1', name: 'Booking Advance', percentage: 10, trigger: 'Quotation acceptance' },
        { id: 'pm2', name: 'Design Approval', percentage: 20, trigger: '3D & material sign-off' },
        { id: 'pm3', name: 'Production Start', percentage: 30, trigger: 'Drawing release to workshop' },
        { id: 'pm4', name: 'Material Delivery', percentage: 25, trigger: 'Dispatch to site' },
        { id: 'pm5', name: 'Installation Complete', percentage: 10, trigger: 'Post-installation QC' },
        { id: 'pm6', name: 'Final Handover', percentage: 5, trigger: 'Snag closure & keys handover' },
      ],
      terms: 'Prices valid for 30 days. Material swatches subject to natural grain variation. GST shown for demonstration purposes.',
      status,
      isFrozen: status === 'Accepted',
      createdAt: isoStr(-45 + i * 2),
      updatedAt: now,
    };
  });
  await db.quotations.bulkPut(quotations);

  // BOQs (8)
  const boqs: BOQRecord[] = projects.slice(0, 8).map((p, i) => {
    const q = quotations[i];
    return {
      id: `boq-${i + 1}`,
      referenceNumber: formatRefNumber('BOQ', i + 1, yr),
      projectId: p.id,
      projectName: p.name,
      title: `${p.name} — Approved Execution BOQ`,
      revision: 'R01',
      status: i % 2 === 0 ? 'Approved' : 'Under review',
      lines: q.lines.map((l, li) => ({
        id: `bl-${i}-${li}`,
        roomName: l.roomName,
        category: l.category,
        description: l.itemName,
        specification: l.specification,
        quantity: l.quantity,
        unit: l.unit,
        unitCost: l.unitCost,
        sellingRate: l.sellingRate,
        executedQty: Math.round((l.quantity * p.physicalProgress) / 100),
        status: p.physicalProgress > 80 ? 'Completed' : 'In Progress',
      })),
      totalAmount: q.subtotal,
      createdAt: isoStr(-35 + i),
      updatedAt: now,
    };
  });
  await db.boqs.bulkPut(boqs);

  // Approvals (16)
  const approvals: ApprovalRecord[] = projects.slice(0, 16).map((p, i) => ({
    id: `apr-${i + 1}`,
    referenceNumber: formatRefNumber('APR', i + 1, yr),
    projectId: p.id,
    projectName: p.name,
    roomName: pick(ROOM_TYPES, i),
    approvalType: pick(['Design concept', 'Material selection', 'Quotation', 'Mood board', 'Production drawing', '3D render'], i),
    relatedRef: i % 2 === 0 ? quotations[i].referenceNumber : `DES-${yr}-000${(i % 9) + 1}`,
    requestedBy: p.assignedDesigner,
    approver: p.clientName,
    requestedDate: dStr(-14 + i),
    dueDate: dStr(2 + i),
    status: pick(['Requested', 'Under review', 'Approved', 'Changes requested'], i),
    createdAt: isoStr(-14 + i),
    updatedAt: now,
  }));
  await db.approvals.bulkPut(approvals);

  // Milestones (24) & Tasks (24) & Change Orders (10)
  const milestones: ProjectMilestone[] = [];
  const defaultMs = [
    ['Site measurement', 10],
    ['Design & 3D approval', 20],
    ['Material selection', 15],
    ['Furniture production', 25],
    ['Installation', 20],
    ['Snag & handover', 10],
  ] as const;
  projects.slice(0, 6).forEach((p, pi) => {
    defaultMs.forEach(([name, weight], mi) => {
      const done = p.physicalProgress >= (mi + 1) * 16;
      milestones.push({
        id: `ms-${pi}-${mi}`,
        projectId: p.id,
        projectName: p.name,
        name,
        sequence: mi + 1,
        plannedStart: dStr(-60 + mi * 14),
        plannedEnd: dStr(-48 + mi * 14),
        responsible: mi < 3 ? p.assignedDesigner : p.projectManager,
        weight,
        progressPercent: done ? 100 : mi === Math.floor(p.physicalProgress / 16) ? 60 : 0,
        status: done ? 'Completed' : mi === Math.floor(p.physicalProgress / 16) ? 'In progress' : 'Not started',
        createdAt: p.createdAt,
        updatedAt: now,
      });
    });
  });
  await db.milestones.bulkPut(milestones);

  const tasks: ProjectTask[] = Array.from({ length: 24 }, (_, i) => {
    const p = pick(projects, i);
    return {
      id: `tsk-${i + 1}`,
      referenceNumber: formatRefNumber('TSK', i + 1, yr),
      projectId: p.id,
      projectName: p.name,
      roomName: pick(ROOM_TYPES, i),
      title: pick(
        [
          'Finalize kitchen hardware list',
          'Update master wardrobe 3D render',
          'Verify electrical outlet heights on site',
          'Release cutting list to workshop',
          'Coordinate quartz countertop templating',
          'Complete living room snag inspection',
        ],
        i,
      ),
      category: pick(['Design', 'Visualization', 'Site measurement', 'Production', 'Procurement', 'Installation'], i),
      assignedTo: pick([...DESIGNERS, ...MANAGERS], i),
      dueDate: dStr((i % 10) - 2),
      estimatedHours: 4 + (i % 6) * 2,
      actualHours: 2 + (i % 5) * 2,
      priority: pick(['High', 'Medium', 'Urgent', 'Low'], i),
      status: pick(['To do', 'In progress', 'Under review', 'Completed'], i),
      createdAt: isoStr(-12 + i),
      updatedAt: now,
    };
  });
  await db.tasks.bulkPut(tasks);

  const changeOrders: ChangeOrder[] = projects.slice(0, 10).map((p, i) => ({
    id: `co-${i + 1}`,
    referenceNumber: formatRefNumber('CO', i + 1, yr),
    projectId: p.id,
    projectName: p.name,
    clientName: p.clientName,
    roomName: pick(ROOM_TYPES, i),
    category: pick(['Material upgrade', 'Additional furniture', 'Hardware upgrade', 'Design modification'], i),
    description: pick(['Upgrade kitchen shutters from matte laminate to Rehau acrylic', 'Add full-height crockery unit with tinted glass', 'Upgrade wardrobe tracks to Hettich TopLine'], i),
    originalValue: p.approvedValue,
    additionalValue: 35000 + i * 18000,
    scheduleImpactDays: 4 + (i % 6),
    requestedBy: p.clientName,
    status: pick(['Approved', 'Client approval pending', 'Internal review', 'Draft'], i),
    createdAt: isoStr(-18 + i),
    updatedAt: now,
  }));
  await db.changeOrders.bulkPut(changeOrders);

  // Suppliers (10), Requisitions (10), POs (14), GRNs (10), StockTx (20)
  const supplierNames = [
    'Kongu Timber & Ply',
    'Southern Hardware Depot',
    'Deccan Surfaces & Quartz',
    'Apex Lighting & Electricals',
    'Coimbatore Glass Works',
    'Merino Laminates Hub',
    'Royal Veneers Chennai',
    'Kovai Paint House',
    'Tamil Nadu Modular Accessories',
    'Prestige Furnishings & Fabrics',
  ];
  const suppliers: Supplier[] = supplierNames.map((name, i) => ({
    id: `sup-${i + 1}`,
    referenceNumber: formatRefNumber('SUP', i + 1),
    name,
    categories: [pick(['Plywood', 'Hardware', 'Laminates', 'Quartz', 'Lighting', 'Glass'], i)],
    brands: [pick(['CenturyPly', 'Hettich', 'Merino', 'KalingaStone', 'Philips', 'Saint-Gobain'], i)],
    contactPerson: pick(['Saravanan R', 'Mahesh K', 'Balaji S', 'Nagaraj P'], i),
    mobile: `+91 9443${String(200000 + i * 4123).slice(0, 6)}`,
    city: pick(TN_CITIES, i),
    purchaseValue: 320000 + i * 145000,
    outstandingAmount: (i % 3 === 0 ? 0 : 48000 + i * 12000),
    onTimeDeliveryPercent: 86 + (i % 12),
    paymentTerms: i % 2 === 0 ? 'Net 30 days' : '50% Advance / 50% Delivery',
    status: 'Active',
    createdAt: isoStr(-180),
    updatedAt: now,
  }));
  await db.suppliers.bulkPut(suppliers);

  const requisitions: PurchaseRequisition[] = projects.slice(0, 10).map((p, i) => ({
    id: `pr-${i + 1}`,
    referenceNumber: formatRefNumber('PR', i + 1, yr),
    projectId: p.id,
    projectName: p.name,
    requestedBy: p.projectManager,
    requiredDate: dStr(5 + i * 2),
    itemsSummary: `${pick(materials, i).name} & accessories`,
    estimatedValue: 48000 + i * 16500,
    priority: pick(['High', 'Medium', 'Low'], i),
    status: pick(['Approved', 'Pending approval', 'Ordered', 'Draft'], i),
    createdAt: isoStr(-14 + i),
    updatedAt: now,
  }));
  await db.purchaseRequisitions.bulkPut(requisitions);

  const purchaseOrders: PurchaseOrder[] = Array.from({ length: 14 }, (_, i) => {
    const sup = pick(suppliers, i);
    const p = pick(projects, i);
    const val = 65000 + i * 22000;
    return {
      id: `po-${i + 1}`,
      referenceNumber: formatRefNumber('PO', i + 1, yr),
      supplierId: sup.id,
      supplierName: sup.name,
      projectId: p.id,
      projectName: p.name,
      orderDate: dStr(-24 + i),
      expectedDelivery: dStr(-4 + i * 2),
      itemsSummary: `${pick(materials, i).name} + edge bands & hardware`,
      itemCount: 3 + (i % 5),
      orderValue: val,
      receivedPercent: i % 3 === 0 ? 100 : i % 3 === 1 ? 60 : 0,
      paymentStatus: i % 3 === 0 ? 'Paid' : i % 3 === 1 ? 'Partially Paid' : 'Unpaid',
      status: i % 3 === 0 ? 'Fully received' : i % 3 === 1 ? 'Partially received' : 'Issued locally',
      createdAt: isoStr(-24 + i),
      updatedAt: now,
    };
  });
  await db.purchaseOrders.bulkPut(purchaseOrders);

  const goodsReceipts: GoodsReceipt[] = purchaseOrders.slice(0, 10).map((po, i) => ({
    id: `grn-${i + 1}`,
    referenceNumber: formatRefNumber('GRN', i + 1, yr),
    poReference: po.referenceNumber,
    supplierName: po.supplierName,
    projectName: po.projectName,
    receiptDate: dStr(-12 + i),
    challanNumber: `DC-${400 + i}`,
    receivedQty: 24 + i * 2,
    acceptedQty: 23 + i * 2,
    rejectedQty: i % 4 === 0 ? 1 : 0,
    status: i % 2 === 0 ? 'Posted' : 'Accepted',
    createdAt: isoStr(-12 + i),
    updatedAt: now,
  }));
  await db.goodsReceipts.bulkPut(goodsReceipts);

  const stockTx: StockTransaction[] = materials.slice(0, 20).map((m, i) => ({
    id: `stx-${i + 1}`,
    referenceNumber: formatRefNumber('STX', i + 1, yr),
    materialId: m.id,
    materialName: m.name,
    projectName: pick(projects, i).name,
    location: m.location,
    transactionType: pick(['Receipt', 'Issue', 'Reservation', 'Return'], i),
    quantity: 8 + (i % 15),
    unitCost: m.purchaseRate,
    date: dStr(-15 + i),
    referenceDoc: i % 2 === 0 ? purchaseOrders[i % purchaseOrders.length].referenceNumber : `MI-${yr}-000${(i % 9) + 1}`,
    createdAt: isoStr(-15 + i),
    updatedAt: now,
  }));
  await db.stockTransactions.bulkPut(stockTx);

  // Production: Work Orders (12), Cutting Lists (14), Dispatches (8)
  const workOrders: FurnitureWorkOrder[] = furnitureSpecs.slice(0, 12).map((fs, i) => ({
    id: `pwo-${i + 1}`,
    referenceNumber: formatRefNumber('PWO', i + 1, yr),
    projectId: fs.projectId,
    projectName: fs.projectName,
    roomName: fs.roomName,
    furnitureItem: fs.furnitureName,
    quantity: fs.quantity,
    productionType: pick(['In-house', 'Outsourced', 'Site fabricated'], i),
    workshop: i % 2 === 0 ? 'Coimbatore Main Factory' : 'Erode Modular Unit',
    startDate: dStr(-18 + i),
    targetCompletion: dStr(6 + i * 2),
    stage: pick(['Cutting', 'Edge banding', 'Assembly', 'Finishing', 'Quality inspection', 'Ready for dispatch', 'Dispatched'], i),
    progress: 25 + (i % 6) * 14,
    drawingApproved: i % 5 !== 0,
    status: i % 5 === 0 ? 'Awaiting drawing' : i % 4 === 0 ? 'Completed' : 'In production',
    createdAt: isoStr(-18 + i),
    updatedAt: now,
  }));
  await db.workOrders.bulkPut(workOrders);

  const cuttingLists: CuttingListPanelRecord[] = Array.from({ length: 14 }, (_, i) => {
    const wo = pick(workOrders, i);
    return {
      id: `cut-${i + 1}`,
      referenceNumber: formatRefNumber('CUT', i + 1, yr),
      workOrderRef: wo.referenceNumber,
      projectName: wo.projectName,
      furnitureItem: wo.furnitureItem,
      panelName: pick(['Left side panel', 'Right side panel', 'Top panel', 'Bottom panel', 'Shelf', 'Shutter', 'Drawer front', 'Back panel'], i),
      material: pick(['18mm BWP Plywood', '16mm HDHMR Board', '6mm Back Panel'], i),
      thicknessMm: i % 3 === 2 ? 6 : 18,
      lengthMm: 700 + (i % 5) * 320,
      widthMm: 450 + (i % 4) * 110,
      quantity: 2 + (i % 4),
      grainDirection: pick(['Length', 'Width', 'None'], i),
      edgeBand: i % 3 === 2 ? 'None' : '2mm ABS Matte Ivory',
      status: pick(['Planned', 'Cut', 'Edge Banded', 'Complete'], i),
      createdAt: isoStr(-10 + i),
      updatedAt: now,
    };
  });
  await db.cuttingLists.bulkPut(cuttingLists);

  const dispatches: DispatchRecord[] = workOrders.slice(0, 8).map((wo, i) => ({
    id: `dsp-${i + 1}`,
    referenceNumber: formatRefNumber('DSP', i + 1, yr),
    projectName: wo.projectName,
    workOrderRef: wo.referenceNumber,
    destination: pick(clients, i).siteAddress,
    dispatchDate: dStr(-4 + i * 2),
    furnitureCount: 4 + (i % 6),
    vehicleRef: `TN 38 BQ ${2100 + i * 47}`,
    status: pick(['Dispatched', 'Received', 'Ready for dispatch', 'Packing'], i),
    createdAt: isoStr(-5 + i),
    updatedAt: now,
  }));
  await db.dispatches.bulkPut(dispatches);

  // Site Execution: Installations (12), DPRs (10), Contractors (8), Contractor Bills (8), Site Issues (10), Snags (14)
  const installations: InstallationSchedule[] = projects.slice(0, 12).map((p, i) => ({
    id: `ins-${i + 1}`,
    referenceNumber: formatRefNumber('INS', i + 1, yr),
    projectId: p.id,
    projectName: p.name,
    roomName: pick(ROOM_TYPES, i),
    furnitureItem: pick(furnitureCatalogue, i).name,
    category: pick(['Modular kitchen', 'Wardrobe', 'TV unit', 'False ceiling', 'Lighting'], i),
    teamName: `Team ${pick(['Alpha', 'Beta', 'Gamma', 'Delta'], i)}`,
    supervisor: p.siteSupervisor,
    plannedStart: dStr(-3 + i),
    plannedFinish: dStr(4 + i),
    siteReady: i % 4 !== 0,
    materialReady: i % 5 !== 0,
    progress: i % 3 === 0 ? 100 : 35 + (i % 5) * 12,
    status: pick(['Scheduled', 'In progress', 'Completed', 'Planned'], i),
    createdAt: isoStr(-8 + i),
    updatedAt: now,
  }));
  await db.installations.bulkPut(installations);

  const dailyReports: DailyProgressReport[] = projects.slice(0, 10).map((p, i) => ({
    id: `dpr-${i + 1}`,
    referenceNumber: formatRefNumber('DPR', i + 1, yr),
    projectId: p.id,
    projectName: p.name,
    reportDate: dStr(-i),
    supervisor: p.siteSupervisor,
    roomsWorked: pick(['Kitchen, Living', 'Master Bedroom', 'Dining & Foyer'], i),
    activitiesCompleted: pick(['Carcass alignment & levelling completed', 'Gypsum boarding & joint taping done', 'Concealed lighting cutouts finished'], i),
    labourCount: 4 + (i % 6),
    dailyExpense: 3200 + i * 650,
    status: pick(['Approved', 'Submitted', 'Draft'], i),
    createdAt: isoStr(-i),
    updatedAt: now,
  }));
  await db.dailyReports.bulkPut(dailyReports);

  const contractors: Contractor[] = [
    ['Sri Murugan Carpentry Works', 'Carpenter', 14],
    ['Kovai Modular Installers', 'Modular furniture installer', 10],
    ['Aura False Ceiling Co.', 'False ceiling contractor', 8],
    ['Shakti Electrical Services', 'Electrician', 6],
    ['Velavan Painting Team', 'Painter', 12],
    ['Classic Glass & Mirrors', 'Glass installer', 5],
    ['Prime Plumbing Crew', 'Plumber', 4],
    ['FinishPro Deep Cleaning', 'Cleaning contractor', 6],
  ].map((c, i) => ({
    id: `ctr-${i + 1}`,
    referenceNumber: formatRefNumber('CTR', i + 1),
    name: c[0] as string,
    trade: c[1] as string,
    mobile: `+91 9865${String(100000 + i * 3317).slice(0, 6)}`,
    city: pick(TN_CITIES, i),
    labourStrength: c[2] as number,
    approvedValue: 185000 + i * 62000,
    paidAmount: 112000 + i * 38000,
    outstandingAmount: 73000 + i * 24000,
    status: 'Active',
    createdAt: isoStr(-150),
    updatedAt: now,
  }));
  await db.contractors.bulkPut(contractors);

  const contractorBills: ContractorBill[] = contractors.map((c, i) => {
    const gross = 42000 + i * 9500;
    const ret = Math.round(gross * 0.05);
    return {
      id: `cb-${i + 1}`,
      referenceNumber: formatRefNumber('CB', i + 1, yr),
      contractorName: c.name,
      projectName: pick(projects, i).name,
      billingPeriod: `${format(subDays(new Date(), 30), 'MMM yyyy')}`,
      verifiedQty: 350 + i * 40,
      rate: 120 + i * 15,
      grossValue: gross,
      retention: ret,
      netPayable: gross - ret,
      status: pick(['Approved', 'Paid', 'Verification pending', 'Partially paid'], i),
      createdAt: isoStr(-14 + i),
      updatedAt: now,
    };
  });
  await db.contractorBills.bulkPut(contractorBills);

  const siteIssues: SiteIssue[] = projects.slice(0, 10).map((p, i) => ({
    id: `iss-${i + 1}`,
    referenceNumber: formatRefNumber('ISS', i + 1, yr),
    projectId: p.id,
    projectName: p.name,
    roomName: pick(ROOM_TYPES, i),
    category: pick(['Measurement mismatch', 'Electrical provision issue', 'Material shortage', 'Site readiness issue'], i),
    description: pick(['Switchboard box 45mm off from kitchen backsplash centerline', 'Ceiling AC duct obstructing cove profile', 'Edge band shade mismatch flagged before assembly'], i),
    priority: pick(['High', 'Medium', 'Critical', 'Low'], i),
    assignedTo: p.siteSupervisor,
    dueDate: dStr(2 + i),
    status: pick(['Open', 'In progress', 'Resolved', 'Assigned'], i),
    createdAt: isoStr(-8 + i),
    updatedAt: now,
  }));
  await db.siteIssues.bulkPut(siteIssues);

  const snags: SnagItem[] = projects.slice(0, 14).map((p, i) => ({
    id: `sng-${i + 1}`,
    referenceNumber: formatRefNumber('SNAG', i + 1, yr),
    projectId: p.id,
    projectName: p.name,
    roomName: pick(ROOM_TYPES, i),
    furnitureItem: pick(furnitureCatalogue, i).name,
    category: pick(['Shutter alignment', 'Scratches', 'Edge band issue', 'Paint defect', 'Drawer issue', 'Hardware issue'], i),
    description: pick(['Left wardrobe shutter gap uneven by 2mm', 'Minor laminate scratch near handle groove', 'Soft-close damper slow on middle tandem drawer', 'Ceiling cove paint touch-up needed'], i),
    priority: pick(['High', 'Medium', 'Low'], i),
    assignedTo: p.siteSupervisor,
    dueDate: dStr((i % 7) - 1),
    status: pick(['Open', 'In progress', 'Verification pending', 'Closed', 'Rectified'], i),
    createdAt: isoStr(-9 + i),
    updatedAt: now,
  }));
  await db.snags.bulkPut(snags);

  // Finance: Expenses (20), Invoices (18), Payments (18), Supplier Bills (10)
  const expenses: ProjectExpense[] = Array.from({ length: 20 }, (_, i) => {
    const p = pick(projects, i);
    return {
      id: `exp-${i + 1}`,
      referenceNumber: formatRefNumber('EXP', i + 1, yr),
      projectId: p.id,
      projectName: p.name,
      roomName: pick(ROOM_TYPES, i),
      expenseDate: dStr(-25 + i),
      category: pick(['Local transportation', 'Installation labour', 'Material purchase', 'Workshop expense', 'Loading and unloading', 'Cleaning'], i),
      vendor: pick(supplierNames, i),
      description: pick(['Tempo transport for modular carcass delivery', 'Site unloading & floor protection sheets', 'Consumables, screws & silicone sealants', 'Post-installation deep cleaning crew'], i),
      amount: 4500 + (i % 7) * 3800,
      paymentMethod: pick(['UPI', 'Bank transfer', 'Cash'], i),
      status: pick(['Paid', 'Approved', 'Submitted'], i),
      createdAt: isoStr(-25 + i),
      updatedAt: now,
    };
  });
  await db.expenses.bulkPut(expenses);

  const invoices: ClientInvoice[] = projects.slice(0, 18).map((p, i) => {
    const taxable = Math.round(p.invoicedAmount / 1.18);
    const tax = p.invoicedAmount - taxable;
    const paid = i % 3 === 0 ? p.invoicedAmount : i % 3 === 1 ? Math.round(p.invoicedAmount * 0.6) : 0;
    const out = Math.max(0, p.invoicedAmount - paid);
    return {
      id: `inv-${i + 1}`,
      referenceNumber: formatRefNumber('INV', i + 1, yr),
      clientId: p.clientId,
      clientName: p.clientName,
      projectId: p.id,
      projectName: p.name,
      invoiceType: pick(['Booking invoice', 'Milestone invoice', 'Material supply invoice', 'Installation invoice'], i),
      milestoneName: pick(['Booking Advance (10%)', 'Design Approval (20%)', 'Production Start (30%)', 'Material Delivery (25%)'], i),
      invoiceDate: dStr(-40 + i * 2),
      dueDate: dStr(-10 + i * 3),
      taxableAmount: taxable,
      taxAmount: tax,
      totalAmount: p.invoicedAmount,
      paidAmount: paid,
      outstandingAmount: out,
      status: out === 0 ? 'Paid' : paid > 0 ? 'Partially paid' : i < 4 ? 'Overdue' : 'Issued locally',
      createdAt: isoStr(-40 + i * 2),
      updatedAt: now,
    };
  });
  await db.invoices.bulkPut(invoices);

  const payments: ClientPayment[] = invoices
    .filter((inv) => inv.paidAmount > 0)
    .map((inv, i) => ({
      id: `pay-${i + 1}`,
      referenceNumber: formatRefNumber('REC', i + 1, yr),
      clientId: inv.clientId,
      clientName: inv.clientName,
      projectId: inv.projectId,
      projectName: inv.projectName,
      invoiceId: inv.id,
      invoiceRef: inv.referenceNumber,
      paymentDate: dStr(-20 + i * 2),
      paymentMethod: pick(['Bank transfer', 'UPI', 'Cheque', 'Card'], i),
      amount: inv.paidAmount,
      allocatedAmount: inv.paidAmount,
      unallocatedAmount: 0,
      transactionRef: `UTR${20260000 + i * 197}`,
      status: 'Confirmed',
      createdAt: isoStr(-20 + i * 2),
      updatedAt: now,
    }));
  await db.payments.bulkPut(payments);

  const supplierBills: SupplierBill[] = purchaseOrders.slice(0, 10).map((po, i) => {
    const paid = i % 2 === 0 ? po.orderValue : Math.round(po.orderValue * 0.4);
    return {
      id: `sb-${i + 1}`,
      referenceNumber: formatRefNumber('SB', i + 1, yr),
      supplierName: po.supplierName,
      projectName: po.projectName,
      poReference: po.referenceNumber,
      invoiceRef: `SUP-INV-${880 + i}`,
      invoiceDate: dStr(-16 + i),
      dueDate: dStr(14 + i),
      amount: po.orderValue,
      paidAmount: paid,
      matchStatus: i % 4 === 0 ? 'Exception pending' : 'Matched',
      status: paid >= po.orderValue ? 'Paid' : 'Partially paid',
      createdAt: isoStr(-16 + i),
      updatedAt: now,
    };
  });
  await db.supplierBills.bulkPut(supplierBills);

  // Team: Employees (14), Timesheets (18)
  const empData = [
    ['Arjun Subramanian', 'Studio Manager', 'Leadership', 'Coimbatore', 8, 92, 95000],
    ['Anjali Menon', 'Senior Interior Designer', 'Design', 'Coimbatore', 6, 88, 72000],
    ['Vikramaditya Rao', 'Interior Designer', 'Design', 'Chennai', 5, 84, 58000],
    ['Sneha Krishnan', 'Interior Designer', 'Design', 'Coimbatore', 5, 91, 56000],
    ['Rohith Sankar', '3D Visualization Designer', 'Design', 'Chennai', 7, 94, 52000],
    ['Meera Nair', '2D Designer', 'Design', 'Erode', 4, 76, 44000],
    ['Pradeep Kumar', 'Project Manager', 'Projects', 'Chennai', 6, 89, 78000],
    ['Selvamani R', 'Project Manager', 'Projects', 'Erode', 5, 82, 74000],
    ['Keerthi Vasan', 'Sales Executive', 'Sales', 'Coimbatore', 9, 86, 42000],
    ['Santhosh M', 'Estimation Executive', 'Estimation', 'Coimbatore', 7, 90, 54000],
    ['Divakar S', 'Procurement Executive', 'Procurement', 'Coimbatore', 6, 78, 48000],
    ['Senthil Nathan', 'Production Manager', 'Production', 'Erode', 8, 87, 65000],
    ['Murugan K', 'Site Supervisor', 'Execution', 'Coimbatore', 4, 93, 38000],
    ['Lakshmi Priya', 'Accountant', 'Finance', 'Coimbatore', 12, 85, 52000],
  ] as const;

  const employees: Employee[] = empData.map((e, i) => ({
    id: `emp-${i + 1}`,
    referenceNumber: formatRefNumber('EMP', i + 1),
    name: e[0],
    designation: e[1],
    department: e[2],
    branchCity: e[3],
    mobile: `+91 9842${String(100000 + i * 2419).slice(0, 6)}`,
    email: `${e[0].toLowerCase().replace(/[^a-z]/g, '.')}@leointeriors.demo`,
    activeProjects: e[4],
    activeTasks: 3 + (i % 7),
    utilizationPercent: e[5],
    monthlySalary: e[6],
    joiningDate: dStr(-600 + i * 32),
    status: 'Active',
    createdAt: isoStr(-600 + i * 32),
    updatedAt: now,
  }));
  await db.employees.bulkPut(employees);

  const timesheets: TimesheetRecord[] = Array.from({ length: 18 }, (_, i) => ({
    id: `ts-${i + 1}`,
    employeeName: pick(employees, i).name,
    projectName: pick(projects, i).name,
    taskTitle: pick(tasks, i).title,
    workDate: dStr(-7 + (i % 7)),
    billableHours: 5 + (i % 4),
    nonBillableHours: i % 3 === 0 ? 1 : 0.5,
    status: pick(['Approved', 'Submitted', 'Draft'], i),
    createdAt: isoStr(-7 + (i % 7)),
    updatedAt: now,
  }));
  await db.timesheets.bulkPut(timesheets);

  // Handover, Warranties, Service Requests, Feedback, Documents
  const handovers: HandoverRecord[] = projects.slice(16, 22).map((p, i) => ({
    id: `hnd-${i + 1}`,
    referenceNumber: formatRefNumber('HND', i + 1, yr),
    projectId: p.id,
    projectName: p.name,
    clientName: p.clientName,
    handoverDate: dStr(-15 + i * 5),
    projectManager: p.projectManager,
    completedRooms: p.roomsCount,
    openExceptions: i % 3 === 0 ? 1 : 0,
    checklistCompletedPercent: i < 4 ? 100 : 86,
    status: i < 4 ? 'Handed over' : 'Ready for handover',
    createdAt: isoStr(-15 + i * 5),
    updatedAt: now,
  }));
  await db.handovers.bulkPut(handovers);

  const warranties: WarrantyRecord[] = projects.slice(12, 22).map((p, i) => {
    const start = dStr(-180 + i * 18);
    const months = i % 2 === 0 ? 120 : 60;
    return {
      id: `war-${i + 1}`,
      referenceNumber: formatRefNumber('WAR', i + 1, yr),
      projectId: p.id,
      projectName: p.name,
      clientName: p.clientName,
      roomName: pick(ROOM_TYPES, i),
      furnitureItem: pick(furnitureCatalogue, i).name,
      category: pick(['Modular furniture', 'Hardware', 'Furniture workmanship', 'Installation'], i),
      provider: i % 2 === 0 ? 'LEO Interior Studio (Demo)' : 'Hettich Demo Term',
      startDate: start,
      durationMonths: months,
      expiryDate: calculateWarrantyExpiry(start, months),
      status: i === 0 ? 'Expiring soon' : 'Active',
      createdAt: start,
      updatedAt: now,
    };
  });
  await db.warranties.bulkPut(warranties);

  const serviceRequests: ServiceRequest[] = warranties.slice(0, 8).map((w, i) => ({
    id: `srv-${i + 1}`,
    referenceNumber: formatRefNumber('SRV', i + 1, yr),
    clientName: w.clientName,
    projectName: w.projectName,
    roomName: w.roomName,
    warrantyRef: w.referenceNumber,
    issueCategory: pick(['Hinge adjustment', 'Soft-close damper', 'Edge band peel', 'LED driver replacement'], i),
    description: pick(['Wardrobe middle shutter soft-close hinge requires tuning', 'Under-cabinet warm LED strip flickering', 'Kitchen tandem drawer channel sticking slightly'], i),
    warrantyEligible: pick(['Eligible', 'Under Review', 'Chargeable'], i),
    priority: pick(['Medium', 'High', 'Low'], i),
    assignedTechnician: pick(['Murugan K', 'Rajesh S', 'Siva Kumar'], i),
    scheduledDate: dStr(1 + i),
    status: pick(['New', 'Visit scheduled', 'In progress', 'Resolved'], i),
    createdAt: isoStr(-5 + i),
    updatedAt: now,
  }));
  await db.serviceRequests.bulkPut(serviceRequests);

  const feedbacks: ClientFeedback[] = projects.slice(16, 22).map((p, i) => ({
    id: `fb-${i + 1}`,
    projectName: p.name,
    clientName: p.clientName,
    feedbackDate: dStr(-12 + i * 3),
    designRating: 4 + (i % 2),
    materialRating: 5,
    workmanshipRating: 4 + (i % 2),
    timelineRating: 4,
    overallRating: 4.5 + (i % 2) * 0.5,
    comments: pick([
      'Exceptional finish quality and clear room-wise quotation process.',
      'The mood board and 3D presentation made material selection effortless.',
      'Clean execution team and prompt snag rectification before handover.',
    ], i),
    createdAt: isoStr(-12 + i * 3),
    updatedAt: now,
  }));
  await db.feedbacks.bulkPut(feedbacks);

  const documents: DocumentRecord[] = projects.slice(0, 14).map((p, i) => ({
    id: `doc-${i + 1}`,
    referenceNumber: formatRefNumber('DOC', i + 1, yr),
    title: `${p.name} — ${pick(['Client Agreement', 'Approved Quotation PDF', 'Site Measurement Sheet', 'Material Specification', 'Handover Certificate'], i)}`,
    projectName: p.name,
    roomName: i % 2 === 0 ? pick(ROOM_TYPES, i) : undefined,
    category: pick(['Client agreement', 'Quotation', 'Site measurement', 'Material specification', 'Handover document'], i),
    revision: `R0${i % 2}`,
    uploadedDate: dStr(-20 + i),
    uploadedBy: p.assignedDesigner,
    approvalStatus: pick(['Approved', 'Pending', 'Draft'], i),
    createdAt: isoStr(-20 + i),
    updatedAt: now,
  }));
  await db.documents.bulkPut(documents);

  // Notifications (10)
  const notifications: NotificationItem[] = [
    { id: 'ntf-1', title: 'Quotation awaiting approval', description: `${quotations[2].referenceNumber} for ${quotations[2].projectName} needs internal review.`, category: 'Quotation', priority: 'High', linkPath: `/quotations/${quotations[2].id}`, isRead: false, createdAt: isoStr(-1), updatedAt: now },
    { id: 'ntf-2', title: 'Design approval overdue', description: `${approvals[1].projectName} — ${approvals[1].roomName} concept awaiting client sign-off.`, category: 'Design', priority: 'High', linkPath: '/design/approvals', isRead: false, createdAt: isoStr(-1), updatedAt: now },
    { id: 'ntf-3', title: 'Invoice payment overdue', description: `${invoices[0].referenceNumber} for ${invoices[0].clientName} is past due date.`, category: 'Finance', priority: 'High', linkPath: '/finance/receivables', isRead: false, createdAt: isoStr(-2), updatedAt: now },
    { id: 'ntf-4', title: 'Low material stock alert', description: '18mm BWP Plywood (Marine) is below reorder level at Main warehouse.', category: 'Procurement', priority: 'Medium', linkPath: '/inventory', isRead: false, createdAt: isoStr(-2), updatedAt: now },
    { id: 'ntf-5', title: 'Open snag item due tomorrow', description: `${snags[0].projectName} — ${snags[0].description}`, category: 'Execution', priority: 'Medium', linkPath: '/execution/snags', isRead: false, createdAt: isoStr(-1), updatedAt: now },
    { id: 'ntf-6', title: 'Work order awaiting drawing', description: `${workOrders[0].referenceNumber} cannot be released until drawing is approved.`, category: 'Production', priority: 'Medium', linkPath: '/production/work-orders', isRead: true, createdAt: isoStr(-3), updatedAt: now },
    { id: 'ntf-7', title: 'Warranty expiring soon', description: `${warranties[0].referenceNumber} for ${warranties[0].projectName} expires soon.`, category: 'Warranty', priority: 'Low', linkPath: '/warranties', isRead: true, createdAt: isoStr(-4), updatedAt: now },
    { id: 'ntf-8', title: 'New enquiry assigned', description: `${enquiries[0].customerName} (${enquiries[0].city}) — ${enquiries[0].propertyType}.`, category: 'Sales', priority: 'Medium', linkPath: '/enquiries', isRead: false, createdAt: now, updatedAt: now },
  ];
  await db.notifications.bulkPut(notifications);

  // Activity Log (12)
  const activityLogs: ActivityLog[] = [
    { id: 'act-1', user: 'Arjun Subramanian', action: 'Accepted Quotation', entityType: 'Quotation', entityRef: quotations[0].referenceNumber, projectName: projects[0].name, description: 'Recorded local client acceptance and froze quotation snapshot.', createdAt: isoStr(-1), updatedAt: now },
    { id: 'act-2', user: 'Anjali Menon', action: 'Updated Mood Board', entityType: 'MoodBoard', entityRef: 'MB-2026-0001', projectName: projects[0].name, description: 'Added Brushed Brass and Travertine flooring swatches.', createdAt: isoStr(-1), updatedAt: now },
    { id: 'act-3', user: 'Divakar S', action: 'Posted GRN', entityType: 'GoodsReceipt', entityRef: goodsReceipts[0].referenceNumber, projectName: projects[0].name, description: 'Accepted 23 sheets into Main warehouse after inspection.', createdAt: isoStr(-2), updatedAt: now },
    { id: 'act-4', user: 'Senthil Nathan', action: 'Released Work Order', entityType: 'WorkOrder', entityRef: workOrders[1].referenceNumber, projectName: workOrders[1].projectName, description: 'Approved drawing verified; moved to Cutting stage.', createdAt: isoStr(-2), updatedAt: now },
    { id: 'act-5', user: 'Lakshmi Priya', action: 'Recorded Payment', entityType: 'Payment', entityRef: payments[0].referenceNumber, projectName: payments[0].projectName, description: 'Allocated confirmed bank transfer against milestone invoice.', createdAt: isoStr(-3), updatedAt: now },
    { id: 'act-6', user: 'Keerthi Vasan', action: 'Created Enquiry', entityType: 'Enquiry', entityRef: enquiries[0].referenceNumber, projectName: undefined, description: `New ${enquiries[0].propertyType} enquiry from ${enquiries[0].city}.`, createdAt: isoStr(-3), updatedAt: now },
  ];
  await db.activityLogs.bulkPut(activityLogs);
}
