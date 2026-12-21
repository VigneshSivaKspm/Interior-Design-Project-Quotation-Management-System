import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { db } from '@/database/db';
import { formatINR, formatDate, formatINRCompact } from '@/utils/formatters';
import { KpiCard, StatusBadge, Card, Button } from '@/components/ui/primitives';
import { StudioDashboard } from '@/features/dashboard/StudioDashboard';
import { RoleWorkspace } from '@/features/dashboard/RoleWorkspace';
import { EnquiriesPage } from '@/features/sales/EnquiriesPage';
import { LeadPipelinePage } from '@/features/sales/LeadPipelinePage';
import { ClientsPage } from '@/features/sales/ClientsPage';
import { ProjectsPage } from '@/features/projects/ProjectsPage';
import { ProjectDetailPage } from '@/features/projects/ProjectDetailPage';
import { MoodBoardsPage } from '@/features/design/MoodBoardsPage';
import { QuotationsPage } from '@/features/quotations/QuotationsPage';
import { QuotationBuilderPage } from '@/features/quotations/QuotationBuilderPage';
import { QuotationPreviewPage } from '@/features/quotations/QuotationPreviewPage';
import { EstimatorsPage } from '@/features/estimation/EstimatorsPage';
import { ReportsCenterPage } from '@/features/reports/ReportsCenterPage';
import { SettingsPage } from '@/features/settings/SettingsPage';
import {
  ApprovalsPage,
  ColourPalettesPage,
  CuttingListsPage,
  MaterialLibraryPage,
  NotificationsPage,
  ProfitabilityPage,
  RateLibraryPage,
  RenderGalleryPage,
  SimpleTablePage,
} from '@/components/common/ModulePages';

export const AppRouter: React.FC = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/dashboard" element={<StudioDashboard />} />
    <Route path="/workspace" element={<RoleWorkspace />} />
    <Route
      path="/today"
      element={
        <SimpleTablePage
          title="Today's Schedule"
          subtitle="Upcoming client consultations and studio appointments."
          queryFn={() => db.consultations.toArray()}
          statusOptions={['Scheduled', 'Confirmed locally', 'Completed']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Ref #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'client', header: 'Client', accessor: (r) => r.clientName, className: 'font-medium' },
            { key: 'type', header: 'Type', accessor: (r) => r.consultationType },
            { key: 'date', header: 'Date', accessor: (r) => formatDate(r.date) },
            { key: 'time', header: 'Time', accessor: (r) => `${r.startTime} – ${r.endTime}` },
            { key: 'des', header: 'Designer', accessor: (r) => r.assignedDesigner },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/activity"
      element={
        <SimpleTablePage
          title="Activity Centre"
          subtitle="Local browser-recorded business events and actions."
          queryFn={() => db.activityLogs.orderBy('createdAt').reverse().toArray()}
          columns={[
            { key: 'time', header: 'Timestamp', accessor: (r) => formatDate(r.createdAt, 'dd MMM yy HH:mm') },
            { key: 'user', header: 'User', accessor: (r) => r.user, className: 'font-medium' },
            { key: 'act', header: 'Action', accessor: (r) => r.action },
            { key: 'ref', header: 'Ref #', accessor: (r) => r.entityRef, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName ?? '—' },
            { key: 'desc', header: 'Description', accessor: (r) => r.description },
          ]}
        />
      }
    />

    {/* Sales & Clients */}
    <Route path="/enquiries" element={<EnquiriesPage />} />
    <Route path="/leads/pipeline" element={<LeadPipelinePage />} />
    <Route path="/leads/follow-ups" element={<EnquiriesPage />} />
    <Route path="/clients" element={<ClientsPage />} />
    <Route
      path="/consultations"
      element={
        <SimpleTablePage
          title="Consultations"
          subtitle="Design, budget, material selection, and presentation appointments."
          queryFn={() => db.consultations.toArray()}
          statusOptions={['Scheduled', 'Confirmed locally', 'Completed']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Ref #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'client', header: 'Client', accessor: (r) => r.clientName, className: 'font-medium' },
            { key: 'type', header: 'Consultation Type', accessor: (r) => r.consultationType },
            { key: 'date', header: 'Date', accessor: (r) => formatDate(r.date) },
            { key: 'loc', header: 'Location', accessor: (r) => r.location },
            { key: 'des', header: 'Designer', accessor: (r) => r.assignedDesigner },
            { key: 'budget', header: 'Budget', accessor: (r) => r.estimatedBudget, render: (r) => formatINR(r.estimatedBudget), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/site-visits"
      element={
        <SimpleTablePage
          title="Site Visits"
          subtitle="Site inspections, measurements, lift/access observations, and readiness checks."
          queryFn={() => db.siteVisits.toArray()}
          statusOptions={['Scheduled', 'In progress', 'Completed']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Visit #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'client', header: 'Client', accessor: (r) => r.clientName, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName ?? '—' },
            { key: 'date', header: 'Date', accessor: (r) => formatDate(r.visitDate) },
            { key: 'eng', header: 'Engineer', accessor: (r) => r.assignedEngineer },
            { key: 'purp', header: 'Purpose', accessor: (r) => r.purpose },
            { key: 'meas', header: 'Measurements', accessor: (r) => r.measurementStatus, render: (r) => <StatusBadge status={r.measurementStatus} /> },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/requirements"
      element={
        <SimpleTablePage
          title="Client Requirements"
          subtitle="Structured room-wise interior requirements, kitchen layout & wardrobe preferences."
          queryFn={() => db.requirements.toArray()}
          statusOptions={['Draft', 'Pending Approval', 'Approved']}
          getStatus={(r) => r.approvalStatus}
          columns={[
            { key: 'ref', header: 'Ref #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'client', header: 'Client', accessor: (r) => r.clientName, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName ?? '—' },
            { key: 'style', header: 'Style', accessor: (r) => r.designStyle },
            { key: 'kitchen', header: 'Kitchen Layout', accessor: (r) => r.kitchenLayout ?? '—' },
            { key: 'budget', header: 'Budget', accessor: (r) => r.estimatedBudget, render: (r) => formatINR(r.estimatedBudget), align: 'right' },
            { key: 'status', header: 'Approval', accessor: (r) => r.approvalStatus, render: (r) => <StatusBadge status={r.approvalStatus} /> },
          ]}
        />
      }
    />

    {/* Projects */}
    <Route path="/projects" element={<ProjectsPage filterMode="all" />} />
    <Route path="/projects/active" element={<ProjectsPage filterMode="active" />} />
    <Route path="/projects/completed" element={<ProjectsPage filterMode="completed" />} />
    <Route path="/projects/pipeline" element={<ProjectsPage filterMode="pipeline" />} />
    <Route path="/projects/:id" element={<ProjectDetailPage />} />
    <Route
      path="/rooms"
      element={
        <SimpleTablePage
          title="Room Management"
          subtitle="Room-wise dimensions, design progress, estimated and approved values."
          queryFn={() => db.rooms.toArray()}
          statusOptions={['Design in progress', 'Production', 'Installation', 'Completed']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Code', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'room', header: 'Room', accessor: (r) => r.roomName },
            { key: 'floor', header: 'Floor', accessor: (r) => r.floor },
            { key: 'area', header: 'Area (Sq.Ft)', accessor: (r) => r.areaSqFt, align: 'right' },
            { key: 'est', header: 'Est. Value', accessor: (r) => r.estimatedValue, render: (r) => formatINR(r.estimatedValue), align: 'right' },
            { key: 'prog', header: 'Progress', accessor: (r) => `${r.progress}%`, align: 'center' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route path="/measurements" element={<EstimatorsPage mode="measurement" />} />
    <Route
      path="/planning/milestones"
      element={
        <SimpleTablePage
          title="Project Milestones"
          subtitle="Lifecycle milestones weighted for physical progress tracking."
          queryFn={() => db.milestones.toArray()}
          statusOptions={['Not started', 'In progress', 'Completed']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'seq', header: '#', accessor: (r) => r.sequence, align: 'center' },
            { key: 'name', header: 'Milestone', accessor: (r) => r.name },
            { key: 'owner', header: 'Responsible', accessor: (r) => r.responsible },
            { key: 'end', header: 'Planned End', accessor: (r) => formatDate(r.plannedEnd) },
            { key: 'wt', header: 'Weight %', accessor: (r) => r.weight, align: 'center' },
            { key: 'prog', header: 'Progress', accessor: (r) => `${r.progressPercent}%`, align: 'center' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/planning/tasks"
      element={
        <SimpleTablePage
          title="Project Tasks"
          subtitle="Assignments across design, visualization, estimation, procurement, and site teams."
          queryFn={() => db.tasks.toArray()}
          statusOptions={['To do', 'In progress', 'Under review', 'Completed']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Task #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'title', header: 'Task', accessor: (r) => r.title, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'owner', header: 'Assigned To', accessor: (r) => r.assignedTo },
            { key: 'due', header: 'Due Date', accessor: (r) => formatDate(r.dueDate) },
            { key: 'prio', header: 'Priority', accessor: (r) => r.priority, render: (r) => <StatusBadge status={r.priority} /> },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/planning/calendar"
      element={
        <SimpleTablePage
          title="Project Schedule & Calendar"
          subtitle="Upcoming installations, site visits, and milestones."
          queryFn={() => db.installations.toArray()}
          columns={[
            { key: 'ref', header: 'Ref #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'start', header: 'Start Date', accessor: (r) => formatDate(r.plannedStart) },
            { key: 'end', header: 'Finish Date', accessor: (r) => formatDate(r.plannedFinish) },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'room', header: 'Room', accessor: (r) => r.roomName },
            { key: 'team', header: 'Team', accessor: (r) => r.teamName },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />

    {/* Design Studio */}
    <Route
      path="/design/concepts"
      element={
        <SimpleTablePage
          title="Design Concepts"
          subtitle="Room-wise design concepts, revision numbers, and client presentation statuses."
          queryFn={() => db.designConcepts.toArray()}
          statusOptions={['Draft', 'Ready for presentation', 'Presented', 'Revision requested', 'Approved']}
          getStatus={(r) => r.approvalStatus}
          columns={[
            { key: 'ref', header: 'Concept #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'title', header: 'Concept Title', accessor: (r) => r.title, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
            { key: 'room', header: 'Room', accessor: (r) => r.roomName },
            { key: 'des', header: 'Designer', accessor: (r) => r.designer },
            { key: 'rev', header: 'Rev', accessor: (r) => r.revision, className: 'font-mono text-xs' },
            { key: 'bud', header: 'Est. Budget', accessor: (r) => r.estimatedBudget, render: (r) => formatINR(r.estimatedBudget), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.approvalStatus, render: (r) => <StatusBadge status={r.approvalStatus} /> },
          ]}
        />
      }
    />
    <Route path="/design/mood-boards" element={<MoodBoardsPage />} />
    <Route path="/design/colour-palettes" element={<ColourPalettesPage />} />
    <Route
      path="/design/material-selections"
      element={
        <SimpleTablePage
          title="Project Material Selections"
          subtitle="Room-wise approved material & finish selections."
          queryFn={() => db.materialSelections.toArray()}
          statusOptions={['Proposed', 'Sample requested', 'Client approval pending', 'Approved']}
          getStatus={(r) => r.approvalStatus}
          columns={[
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'room', header: 'Room', accessor: (r) => r.roomName },
            { key: 'area', header: 'Application', accessor: (r) => r.applicationArea },
            { key: 'mat', header: 'Material', accessor: (r) => r.materialName },
            { key: 'fin', header: 'Finish', accessor: (r) => r.finish },
            { key: 'brand', header: 'Brand', accessor: (r) => r.brand },
            { key: 'cost', header: 'Est. Cost', accessor: (r) => r.estimatedCost, render: (r) => formatINR(r.estimatedCost), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.approvalStatus, render: (r) => <StatusBadge status={r.approvalStatus} /> },
          ]}
        />
      }
    />
    <Route
      path="/design/furniture-specifications"
      element={
        <SimpleTablePage
          title="Project Furniture Specifications"
          subtitle="Production-ready carcass, shutter, hardware & dimension specifications."
          queryFn={() => db.furnitureSpecs.toArray()}
          statusOptions={['Draft', 'Client approval pending', 'Approved', 'Production ready', 'In production']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Spec #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'furn', header: 'Furniture Item', accessor: (r) => r.furnitureName },
            { key: 'dim', header: 'W×H×D (mm)', accessor: (r) => `${r.widthMm}×${r.heightMm}×${r.depthMm}`, className: 'font-mono text-xs' },
            { key: 'car', header: 'Carcass', accessor: (r) => r.carcass },
            { key: 'hw', header: 'Hardware', accessor: (r) => r.hardware },
            { key: 'rev', header: 'Rev', accessor: (r) => r.drawingRevision, className: 'font-mono text-xs' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/design/floor-plans"
      element={
        <SimpleTablePage
          title="Floor Plans & Drawings"
          subtitle="Controlled revision register for layouts and elevations."
          queryFn={() => db.drawings.toArray()}
          statusOptions={['Draft', 'Submitted', 'Approved', 'Superseded']}
          getStatus={(r) => r.approvalStatus}
          columns={[
            { key: 'ref', header: 'Drawing #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'title', header: 'Title', accessor: (r) => r.title, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
            { key: 'type', header: 'Type', accessor: (r) => r.drawingType },
            { key: 'rev', header: 'Rev', accessor: (r) => r.revision, className: 'font-mono text-xs' },
            { key: 'date', header: 'Issue Date', accessor: (r) => formatDate(r.issueDate) },
            { key: 'status', header: 'Status', accessor: (r) => r.approvalStatus, render: (r) => <StatusBadge status={r.approvalStatus} /> },
          ]}
        />
      }
    />
    <Route path="/design/drawings" element={<Navigate to="/design/floor-plans" replace />} />
    <Route path="/design/renders" element={<RenderGalleryPage />} />
    <Route path="/design/revisions" element={<Navigate to="/design/concepts" replace />} />
    <Route path="/design/approvals" element={<ApprovalsPage />} />

    {/* Catalogue & Estimation */}
    <Route path="/catalogue/materials" element={<MaterialLibraryPage />} />
    <Route
      path="/catalogue/finishes"
      element={
        <SimpleTablePage
          title="Finish & Texture Library"
          subtitle="Visual finish swatches across laminates, acrylic, PU, veneer, stone, and fabric."
          queryFn={() => db.finishes.toArray()}
          columns={[
            { key: 'ref', header: 'Code', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            {
              key: 'swatch',
              header: 'Swatch',
              sortable: false,
              exportable: false,
              accessor: (r) => r.hexColor,
              render: (r) => <span className="inline-block w-6 h-6 rounded border border-brand-border" style={{ backgroundColor: r.hexColor }} />,
            },
            { key: 'name', header: 'Finish Name', accessor: (r) => r.name, className: 'font-medium' },
            { key: 'cat', header: 'Category', accessor: (r) => r.materialCategory },
            { key: 'type', header: 'Type', accessor: (r) => r.finishType },
            { key: 'brand', header: 'Brand', accessor: (r) => r.brand },
            { key: 'tier', header: 'Tier', accessor: (r) => r.priceCategory, render: (r) => <StatusBadge status={r.priceCategory} /> },
          ]}
        />
      }
    />
    <Route
      path="/catalogue/samples"
      element={
        <SimpleTablePage
          title="Material Sample Tracking"
          subtitle="Physical sample library issue, client tracking, and return status."
          queryFn={() => db.samples.toArray()}
          statusOptions={['Available', 'Issued', 'With client', 'Returned']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Sample #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'mat', header: 'Material', accessor: (r) => r.materialName, className: 'font-medium' },
            { key: 'brand', header: 'Brand', accessor: (r) => r.brand },
            { key: 'loc', header: 'Rack Location', accessor: (r) => r.storageLocation },
            { key: 'proj', header: 'Assigned Project', accessor: (r) => r.assignedProject ?? '—' },
            { key: 'due', header: 'Return Due', accessor: (r) => formatDate(r.returnDueDate) },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/catalogue/furniture"
      element={
        <SimpleTablePage
          title="Furniture & Modular Unit Catalogue"
          subtitle="Reusable modular kitchen, wardrobe, TV unit, and custom furniture templates."
          queryFn={() => db.furnitureCatalogue.toArray()}
          columns={[
            { key: 'ref', header: 'Code', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'name', header: 'Furniture Item', accessor: (r) => r.name, className: 'font-medium' },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'dim', header: 'Std. Dimensions', accessor: (r) => r.dimensions, className: 'font-mono text-xs' },
            { key: 'mat', header: 'Carcass / Shutter', accessor: (r) => `${r.carcassMaterial} / ${r.shutterMaterial}` },
            { key: 'rate', header: 'Std. Rate', accessor: (r) => r.standardRate, render: (r) => `${formatINR(r.standardRate)} / ${r.pricingMethod}`, align: 'right' },
            { key: 'lead', header: 'Lead Time', accessor: (r) => `${r.leadTimeDays} days`, align: 'center' },
          ]}
        />
      }
    />
    <Route
      path="/catalogue/services"
      element={
        <SimpleTablePage
          title="Interior Service Catalogue"
          subtitle="Standard service and labour rates for estimation and BOQ preparation."
          queryFn={() => db.services.toArray()}
          columns={[
            { key: 'ref', header: 'Code', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'name', header: 'Service', accessor: (r) => r.name, className: 'font-medium' },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'unit', header: 'Unit', accessor: (r) => r.unit },
            { key: 'cost', header: 'Base Cost', accessor: (r) => r.baseCost, render: (r) => formatINR(r.baseCost), align: 'right' },
            { key: 'sell', header: 'Selling Rate', accessor: (r) => r.sellingRate, render: (r) => formatINR(r.sellingRate), align: 'right' },
            { key: 'tax', header: 'GST %', accessor: (r) => `${r.taxPercent}%`, align: 'center' },
          ]}
        />
      }
    />
    <Route path="/catalogue/rates" element={<RateLibraryPage />} />
    <Route
      path="/catalogue/packages"
      element={
        <SimpleTablePage
          title="Interior Packages"
          subtitle="Configurable Essential, Comfort, Premium, and Luxury turnkey interior packages."
          queryFn={() => db.packages.toArray()}
          columns={[
            { key: 'ref', header: 'Code', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'name', header: 'Package Name', accessor: (r) => r.name, className: 'font-bold' },
            { key: 'tier', header: 'Tier', accessor: (r) => r.tier, render: (r) => <StatusBadge status={r.tier} /> },
            { key: 'prop', header: 'Property', accessor: (r) => r.propertyType },
            { key: 'mat', header: 'Material Spec', accessor: (r) => r.materialSummary },
            { key: 'price', header: 'Selling Price', accessor: (r) => r.sellingPrice, render: (r) => formatINR(r.sellingPrice), align: 'right' },
            { key: 'dur', header: 'Duration', accessor: (r) => `${r.durationDays} days`, align: 'center' },
            { key: 'war', header: 'Warranty', accessor: (r) => `${r.warrantyYears} yrs`, align: 'center' },
          ]}
        />
      }
    />
    <Route path="/estimation/rooms" element={<EstimatorsPage mode="measurement" />} />
    <Route path="/estimation/kitchens" element={<EstimatorsPage mode="kitchen" />} />
    <Route path="/estimation/wardrobes" element={<EstimatorsPage mode="wardrobe" />} />
    <Route
      path="/estimation/boq"
      element={
        <SimpleTablePage
          title="Bill of Quantities (BOQ)"
          subtitle="Approved execution BOQ registers derived from project quotations."
          queryFn={() => db.boqs.toArray()}
          statusOptions={['Draft', 'Under review', 'Approved']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'BOQ #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'title', header: 'Title', accessor: (r) => r.title },
            { key: 'rev', header: 'Rev', accessor: (r) => r.revision, className: 'font-mono text-xs' },
            { key: 'cnt', header: 'Line Items', accessor: (r) => r.lines.length, align: 'center' },
            { key: 'val', header: 'Total Value', accessor: (r) => r.totalAmount, render: (r) => formatINR(r.totalAmount), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />

    {/* Quotations & Change Orders */}
    <Route path="/quotations" element={<QuotationsPage />} />
    <Route path="/quotations/approved" element={<QuotationsPage approvedOnly />} />
    <Route path="/quotations/new" element={<QuotationBuilderPage />} />
    <Route path="/quotations/:id" element={<QuotationBuilderPage />} />
    <Route path="/quotations/:id/preview" element={<QuotationPreviewPage />} />
    <Route path="/quotations/templates" element={<Navigate to="/quotations/qt-1/preview" replace />} />
    <Route
      path="/change-orders"
      element={
        <SimpleTablePage
          title="Change Orders"
          subtitle="Formal variation approvals protecting accepted original quotation snapshots."
          queryFn={() => db.changeOrders.toArray()}
          statusOptions={['Draft', 'Internal review', 'Client approval pending', 'Approved']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'CO #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'room', header: 'Room', accessor: (r) => r.roomName },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'desc', header: 'Description', accessor: (r) => r.description },
            { key: 'add', header: 'Additional Value', accessor: (r) => r.additionalValue, render: (r) => formatINR(r.additionalValue), align: 'right' },
            { key: 'days', header: '+Days', accessor: (r) => r.scheduleImpactDays, align: 'center' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />

    {/* Procurement & Inventory */}
    <Route path="/procurement/requirements" element={<MaterialLibraryPage />} />
    <Route
      path="/procurement/suppliers"
      element={
        <SimpleTablePage
          title="Suppliers"
          subtitle="Material vendors, delivery performance, and outstanding payables."
          queryFn={() => db.suppliers.toArray()}
          columns={[
            { key: 'ref', header: 'ID', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'name', header: 'Supplier', accessor: (r) => r.name, className: 'font-medium' },
            { key: 'city', header: 'City', accessor: (r) => r.city },
            { key: 'contact', header: 'Contact', accessor: (r) => r.contactPerson },
            { key: 'val', header: 'Purchases', accessor: (r) => r.purchaseValue, render: (r) => formatINR(r.purchaseValue), align: 'right' },
            { key: 'out', header: 'Outstanding', accessor: (r) => r.outstandingAmount, render: (r) => formatINR(r.outstandingAmount), align: 'right' },
            { key: 'otd', header: 'On-Time %', accessor: (r) => `${r.onTimeDeliveryPercent}%`, align: 'center' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/procurement/requisitions"
      element={
        <SimpleTablePage
          title="Purchase Requisitions"
          subtitle="Project material shortage requisitions awaiting order conversion."
          queryFn={() => db.purchaseRequisitions.toArray()}
          statusOptions={['Draft', 'Pending approval', 'Approved', 'Ordered']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'PR #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'req', header: 'Requested By', accessor: (r) => r.requestedBy },
            { key: 'items', header: 'Summary', accessor: (r) => r.itemsSummary },
            { key: 'date', header: 'Required Date', accessor: (r) => formatDate(r.requiredDate) },
            { key: 'val', header: 'Est. Value', accessor: (r) => r.estimatedValue, render: (r) => formatINR(r.estimatedValue), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route path="/procurement/quotations" element={<Navigate to="/procurement/purchase-orders" replace />} />
    <Route
      path="/procurement/purchase-orders"
      element={
        <SimpleTablePage
          title="Purchase Orders"
          subtitle="Issued procurement commitments tracked separately from stock receipts."
          queryFn={() => db.purchaseOrders.toArray()}
          statusOptions={['Draft', 'Issued locally', 'Partially received', 'Fully received']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'PO #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'sup', header: 'Supplier', accessor: (r) => r.supplierName, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
            { key: 'date', header: 'Order Date', accessor: (r) => formatDate(r.orderDate) },
            { key: 'val', header: 'Order Value', accessor: (r) => r.orderValue, render: (r) => formatINR(r.orderValue), align: 'right' },
            { key: 'rec', header: 'Received', accessor: (r) => `${r.receivedPercent}%`, align: 'center' },
            { key: 'pay', header: 'Payment', accessor: (r) => r.paymentStatus, render: (r) => <StatusBadge status={r.paymentStatus} /> },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/procurement/goods-receipts"
      element={
        <SimpleTablePage
          title="Goods Receipts (GRN)"
          subtitle="Inspected material deliveries. Only accepted posted quantities increase stock."
          queryFn={() => db.goodsReceipts.toArray()}
          statusOptions={['Pending inspection', 'Accepted', 'Posted']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'GRN #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'po', header: 'PO #', accessor: (r) => r.poReference, className: 'font-mono text-xs' },
            { key: 'sup', header: 'Supplier', accessor: (r) => r.supplierName, className: 'font-medium' },
            { key: 'date', header: 'Receipt Date', accessor: (r) => formatDate(r.receiptDate) },
            { key: 'rcvd', header: 'Received', accessor: (r) => r.receivedQty, align: 'right' },
            { key: 'acc', header: 'Accepted', accessor: (r) => r.acceptedQty, align: 'right' },
            { key: 'rej', header: 'Rejected', accessor: (r) => r.rejectedQty, align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/inventory"
      element={
        <SimpleTablePage
          title="Inventory & Stock Ledger"
          subtitle="Real-time material transactions across warehouse, store & workshop locations."
          queryFn={() => db.stockTransactions.toArray()}
          statusOptions={['Receipt', 'Issue', 'Reservation', 'Return']}
          getStatus={(r) => r.transactionType}
          columns={[
            { key: 'ref', header: 'TX #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'date', header: 'Date', accessor: (r) => formatDate(r.date) },
            { key: 'mat', header: 'Material', accessor: (r) => r.materialName, className: 'font-medium' },
            { key: 'type', header: 'Type', accessor: (r) => r.transactionType, render: (r) => <StatusBadge status={r.transactionType} /> },
            { key: 'loc', header: 'Location', accessor: (r) => r.location },
            { key: 'qty', header: 'Qty', accessor: (r) => r.quantity, align: 'right' },
            { key: 'cost', header: 'Unit Cost', accessor: (r) => r.unitCost, render: (r) => formatINR(r.unitCost), align: 'right' },
            { key: 'doc', header: 'Ref Doc', accessor: (r) => r.referenceDoc, className: 'font-mono text-xs' },
          ]}
        />
      }
    />
    <Route path="/inventory/allocations" element={<Navigate to="/inventory" replace />} />
    <Route path="/inventory/returns" element={<Navigate to="/inventory" replace />} />

    {/* Production */}
    <Route
      path="/production"
      element={
        <SimpleTablePage
          title="Furniture Production Dashboard"
          subtitle="Workshop and outsourced modular furniture production tracking."
          queryFn={() => db.workOrders.toArray()}
          statusOptions={['Awaiting drawing', 'Approved', 'In production', 'Completed']}
          getStatus={(r) => r.status}
          kpis={(rows) => (
            <>
              <KpiCard label="Total Work Orders" value={rows.length} accent="primary" />
              <KpiCard label="In Production" value={rows.filter((w) => w.status === 'In production').length} accent="warning" />
              <KpiCard label="Awaiting Drawing" value={rows.filter((w) => !w.drawingApproved).length} accent="danger" />
              <KpiCard label="Completed" value={rows.filter((w) => w.status === 'Completed').length} accent="success" />
            </>
          )}
          columns={[
            { key: 'ref', header: 'WO #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'item', header: 'Furniture Item', accessor: (r) => r.furnitureItem },
            { key: 'type', header: 'Type', accessor: (r) => r.productionType },
            { key: 'stage', header: 'Stage', accessor: (r) => r.stage, render: (r) => <StatusBadge status={r.stage} /> },
            { key: 'prog', header: 'Progress', accessor: (r) => `${r.progress}%`, align: 'center' },
            { key: 'due', header: 'Target Date', accessor: (r) => formatDate(r.targetCompletion) },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route path="/production/work-orders" element={<Navigate to="/production" replace />} />
    <Route path="/production/cutting-lists" element={<CuttingListsPage />} />
    <Route path="/production/schedule" element={<Navigate to="/production" replace />} />
    <Route path="/production/tracking" element={<Navigate to="/production" replace />} />
    <Route path="/production/quality" element={<Navigate to="/production" replace />} />
    <Route
      path="/production/dispatch"
      element={
        <SimpleTablePage
          title="Dispatch Management"
          subtitle="Packing lists, vehicle tracking, and site delivery acknowledgements."
          queryFn={() => db.dispatches.toArray()}
          columns={[
            { key: 'ref', header: 'Dispatch #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'wo', header: 'Work Order', accessor: (r) => r.workOrderRef, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'date', header: 'Dispatch Date', accessor: (r) => formatDate(r.dispatchDate) },
            { key: 'cnt', header: 'Units', accessor: (r) => r.furnitureCount, align: 'center' },
            { key: 'veh', header: 'Vehicle', accessor: (r) => r.vehicleRef, className: 'font-mono text-xs' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />

    {/* Site Execution */}
    <Route
      path="/execution/installations"
      element={
        <SimpleTablePage
          title="Installation Schedule"
          subtitle="Coordinate site teams, material readiness, and room-wise installation progress."
          queryFn={() => db.installations.toArray()}
          statusOptions={['Planned', 'Scheduled', 'In progress', 'Completed']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Ref #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'room', header: 'Room', accessor: (r) => r.roomName },
            { key: 'item', header: 'Furniture / Scope', accessor: (r) => r.furnitureItem },
            { key: 'team', header: 'Team', accessor: (r) => r.teamName },
            { key: 'start', header: 'Start', accessor: (r) => formatDate(r.plannedStart, 'dd MMM') },
            { key: 'prog', header: 'Progress', accessor: (r) => `${r.progress}%`, align: 'center' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route path="/execution/site-readiness" element={<Navigate to="/execution/installations" replace />} />
    <Route
      path="/execution/daily-reports"
      element={
        <SimpleTablePage
          title="Daily Site Progress Reports (DPR)"
          subtitle="Daily labour counts, completed room activities, and site expenses."
          queryFn={() => db.dailyReports.toArray()}
          columns={[
            { key: 'ref', header: 'DPR #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'date', header: 'Date', accessor: (r) => formatDate(r.reportDate) },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'sup', header: 'Supervisor', accessor: (r) => r.supervisor },
            { key: 'act', header: 'Activities', accessor: (r) => r.activitiesCompleted },
            { key: 'lab', header: 'Labour', accessor: (r) => r.labourCount, align: 'center' },
            { key: 'exp', header: 'Daily Exp.', accessor: (r) => r.dailyExpense, render: (r) => formatINR(r.dailyExpense), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/contractors"
      element={
        <SimpleTablePage
          title="Contractors & Trade Teams"
          subtitle="Carpentry, false ceiling, electrical, painting, glass, and installation teams."
          queryFn={() => db.contractors.toArray()}
          columns={[
            { key: 'ref', header: 'ID', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'name', header: 'Contractor', accessor: (r) => r.name, className: 'font-medium' },
            { key: 'trade', header: 'Trade', accessor: (r) => r.trade },
            { key: 'city', header: 'City', accessor: (r) => r.city },
            { key: 'str', header: 'Labour', accessor: (r) => r.labourStrength, align: 'center' },
            { key: 'val', header: 'Approved Value', accessor: (r) => r.approvedValue, render: (r) => formatINR(r.approvedValue), align: 'right' },
            { key: 'out', header: 'Outstanding', accessor: (r) => r.outstandingAmount, render: (r) => formatINR(r.outstandingAmount), align: 'right' },
          ]}
        />
      }
    />
    <Route path="/contractors/work-orders" element={<Navigate to="/contractors" replace />} />
    <Route
      path="/contractors/bills"
      element={
        <SimpleTablePage
          title="Contractor Bills"
          subtitle="Verified work bills with retention deductions and payment status."
          queryFn={() => db.contractorBills.toArray()}
          columns={[
            { key: 'ref', header: 'Bill #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'ctr', header: 'Contractor', accessor: (r) => r.contractorName, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
            { key: 'per', header: 'Period', accessor: (r) => r.billingPeriod },
            { key: 'gross', header: 'Gross', accessor: (r) => r.grossValue, render: (r) => formatINR(r.grossValue), align: 'right' },
            { key: 'ret', header: 'Retention', accessor: (r) => r.retention, render: (r) => formatINR(r.retention), align: 'right' },
            { key: 'net', header: 'Net Payable', accessor: (r) => r.netPayable, render: (r) => formatINR(r.netPayable), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/execution/site-issues"
      element={
        <SimpleTablePage
          title="Site Issues"
          subtitle="Track measurement mismatches, electrical/plumbing conflicts, and resolution deadlines."
          queryFn={() => db.siteIssues.toArray()}
          statusOptions={['Open', 'Assigned', 'In progress', 'Resolved']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Issue #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'room', header: 'Room', accessor: (r) => r.roomName },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'desc', header: 'Description', accessor: (r) => r.description },
            { key: 'prio', header: 'Priority', accessor: (r) => r.priority, render: (r) => <StatusBadge status={r.priority} /> },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route path="/execution/photographs" element={<RenderGalleryPage />} />
    <Route path="/execution/quality" element={<Navigate to="/execution/snags" replace />} />
    <Route
      path="/execution/snags"
      element={
        <SimpleTablePage
          title="Snag List Management"
          subtitle="Track finishing defects, shutter alignment, edge-band issues, and verified closure."
          queryFn={() => db.snags.toArray()}
          statusOptions={['Open', 'In progress', 'Rectified', 'Verification pending', 'Closed']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Snag #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'room', header: 'Room', accessor: (r) => r.roomName },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'desc', header: 'Description', accessor: (r) => r.description },
            { key: 'prio', header: 'Priority', accessor: (r) => r.priority, render: (r) => <StatusBadge status={r.priority} /> },
            { key: 'due', header: 'Due Date', accessor: (r) => formatDate(r.dueDate) },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />

    {/* Finance */}
    <Route path="/finance" element={<ProfitabilityPage />} />
    <Route path="/finance/budgets" element={<ProfitabilityPage />} />
    <Route path="/finance/profitability" element={<ProfitabilityPage />} />
    <Route
      path="/finance/expenses"
      element={
        <SimpleTablePage
          title="Project Expenses"
          subtitle="Site overhead, transport, consumables, and installation expenses."
          queryFn={() => db.expenses.toArray()}
          statusOptions={['Submitted', 'Approved', 'Paid']}
          getStatus={(r) => r.status}
          columns={[
            { key: 'ref', header: 'Exp #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'date', header: 'Date', accessor: (r) => formatDate(r.expenseDate) },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'vendor', header: 'Vendor', accessor: (r) => r.vendor },
            { key: 'amt', header: 'Amount', accessor: (r) => r.amount, render: (r) => formatINR(r.amount), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/finance/invoices"
      element={
        <SimpleTablePage
          title="Client Invoices"
          subtitle="Milestone billing invoices, GST summaries, and outstanding balances."
          queryFn={() => db.invoices.toArray()}
          statusOptions={['Issued locally', 'Partially paid', 'Paid', 'Overdue']}
          getStatus={(r) => r.status}
          kpis={(rows) => (
            <>
              <KpiCard label="Total Invoiced" value={formatINRCompact(rows.reduce((s, r) => s + r.totalAmount, 0))} accent="primary" />
              <KpiCard label="Total Collected" value={formatINRCompact(rows.reduce((s, r) => s + r.paidAmount, 0))} accent="success" />
              <KpiCard label="Outstanding" value={formatINRCompact(rows.reduce((s, r) => s + r.outstandingAmount, 0))} accent="danger" />
              <KpiCard label="Overdue Count" value={rows.filter((r) => r.status === 'Overdue').length} accent="warning" />
            </>
          )}
          columns={[
            { key: 'ref', header: 'Invoice #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'client', header: 'Client', accessor: (r) => r.clientName, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
            { key: 'ms', header: 'Milestone', accessor: (r) => r.milestoneName ?? r.invoiceType },
            { key: 'due', header: 'Due Date', accessor: (r) => formatDate(r.dueDate) },
            { key: 'tot', header: 'Total', accessor: (r) => r.totalAmount, render: (r) => formatINR(r.totalAmount), align: 'right' },
            { key: 'out', header: 'Outstanding', accessor: (r) => r.outstandingAmount, render: (r) => formatINR(r.outstandingAmount), align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route path="/finance/payment-milestones" element={<Navigate to="/finance/invoices" replace />} />
    <Route path="/finance/receivables" element={<Navigate to="/finance/invoices" replace />} />
    <Route
      path="/finance/payments"
      element={
        <SimpleTablePage
          title="Client Payments"
          subtitle="Confirmed local payment receipts allocated against milestone invoices."
          queryFn={() => db.payments.toArray()}
          columns={[
            { key: 'ref', header: 'Receipt #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'date', header: 'Date', accessor: (r) => formatDate(r.paymentDate) },
            { key: 'client', header: 'Client', accessor: (r) => r.clientName, className: 'font-medium' },
            { key: 'inv', header: 'Invoice #', accessor: (r) => r.invoiceRef ?? '—', className: 'font-mono text-xs' },
            { key: 'method', header: 'Method', accessor: (r) => r.paymentMethod },
            { key: 'amt', header: 'Amount', accessor: (r) => r.amount, render: (r) => formatINR(r.amount), align: 'right' },
            { key: 'utr', header: 'Ref / UTR', accessor: (r) => r.transactionRef, className: 'font-mono text-xs' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/finance/supplier-bills"
      element={
        <SimpleTablePage
          title="Supplier Bills (3-Way Matching)"
          subtitle="PO, GRN, and supplier invoice verification status."
          queryFn={() => db.supplierBills.toArray()}
          columns={[
            { key: 'ref', header: 'Bill #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'sup', header: 'Supplier', accessor: (r) => r.supplierName, className: 'font-medium' },
            { key: 'po', header: 'PO #', accessor: (r) => r.poReference, className: 'font-mono text-xs' },
            { key: 'inv', header: 'Vendor Inv #', accessor: (r) => r.invoiceRef, className: 'font-mono text-xs' },
            { key: 'amt', header: 'Amount', accessor: (r) => r.amount, render: (r) => formatINR(r.amount), align: 'right' },
            { key: 'match', header: '3-Way Match', accessor: (r) => r.matchStatus, render: (r) => <StatusBadge status={r.matchStatus} /> },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route path="/finance/supplier-payments" element={<Navigate to="/finance/supplier-bills" replace />} />

    {/* Team */}
    <Route
      path="/team/employees"
      element={
        <SimpleTablePage
          title="Employees & Studio Team"
          subtitle="Designers, project managers, site supervisors, and active workload."
          queryFn={() => db.employees.toArray()}
          columns={[
            { key: 'ref', header: 'ID', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'name', header: 'Name', accessor: (r) => r.name, className: 'font-medium' },
            { key: 'desig', header: 'Designation', accessor: (r) => r.designation },
            { key: 'dept', header: 'Department', accessor: (r) => r.department },
            { key: 'branch', header: 'Branch', accessor: (r) => r.branchCity },
            { key: 'projs', header: 'Projects', accessor: (r) => r.activeProjects, align: 'center' },
            { key: 'util', header: 'Utilization', accessor: (r) => `${r.utilizationPercent}%`, align: 'center' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route path="/team/designers" element={<Navigate to="/team/employees" replace />} />
    <Route path="/team/workload" element={<Navigate to="/team/employees" replace />} />
    <Route path="/team/labour" element={<Navigate to="/contractors" replace />} />
    <Route path="/team/attendance" element={<Navigate to="/team/timesheets" replace />} />
    <Route path="/team/payroll" element={<Navigate to="/team/employees" replace />} />
    <Route
      path="/team/timesheets"
      element={
        <SimpleTablePage
          title="Timesheets"
          subtitle="Billable vs non-billable design and execution hours."
          queryFn={() => db.timesheets.toArray()}
          columns={[
            { key: 'emp', header: 'Employee', accessor: (r) => r.employeeName, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
            { key: 'task', header: 'Task', accessor: (r) => r.taskTitle },
            { key: 'date', header: 'Date', accessor: (r) => formatDate(r.workDate) },
            { key: 'bill', header: 'Billable Hrs', accessor: (r) => r.billableHours, align: 'right' },
            { key: 'non', header: 'Non-Billable', accessor: (r) => r.nonBillableHours, align: 'right' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />

    {/* Handover & Service */}
    <Route
      path="/handover"
      element={
        <SimpleTablePage
          title="Project Handover Checklist"
          subtitle="Completion readiness, open exceptions, and client handover records."
          queryFn={() => db.handovers.toArray()}
          columns={[
            { key: 'ref', header: 'Handover #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'client', header: 'Client', accessor: (r) => r.clientName },
            { key: 'date', header: 'Handover Date', accessor: (r) => formatDate(r.handoverDate) },
            { key: 'chk', header: 'Checklist %', accessor: (r) => `${r.checklistCompletedPercent}%`, align: 'center' },
            { key: 'exc', header: 'Exceptions', accessor: (r) => r.openExceptions, align: 'center' },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/warranties"
      element={
        <SimpleTablePage
          title="Warranty Register"
          subtitle="Demonstration warranty coverage periods calculated from handover dates."
          queryFn={() => db.warranties.toArray()}
          columns={[
            { key: 'ref', header: 'Warranty #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'item', header: 'Furniture / Item', accessor: (r) => r.furnitureItem },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'start', header: 'Start', accessor: (r) => formatDate(r.startDate) },
            { key: 'exp', header: 'Expiry Date', accessor: (r) => formatDate(r.expiryDate) },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/service-requests"
      element={
        <SimpleTablePage
          title="After-Sales Service Requests"
          subtitle="Track post-handover warranty assessments, technician visits, and resolution."
          queryFn={() => db.serviceRequests.toArray()}
          columns={[
            { key: 'ref', header: 'SRV #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'client', header: 'Client', accessor: (r) => r.clientName, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
            { key: 'issue', header: 'Issue', accessor: (r) => r.issueCategory },
            { key: 'war', header: 'Warranty', accessor: (r) => r.warrantyEligible, render: (r) => <StatusBadge status={r.warrantyEligible} /> },
            { key: 'tech', header: 'Technician', accessor: (r) => r.assignedTechnician },
            { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
          ]}
        />
      }
    />
    <Route
      path="/client-feedback"
      element={
        <SimpleTablePage
          title="Client Feedback"
          subtitle="Post-handover satisfaction ratings across design, materials, workmanship & timeline."
          queryFn={() => db.feedbacks.toArray()}
          columns={[
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
            { key: 'client', header: 'Client', accessor: (r) => r.clientName },
            { key: 'date', header: 'Date', accessor: (r) => formatDate(r.feedbackDate) },
            { key: 'des', header: 'Design', accessor: (r) => `${r.designRating}/5`, align: 'center' },
            { key: 'mat', header: 'Material', accessor: (r) => `${r.materialRating}/5`, align: 'center' },
            { key: 'ovr', header: 'Overall', accessor: (r) => `${r.overallRating}/5`, align: 'center' },
            { key: 'cmt', header: 'Comments', accessor: (r) => r.comments },
          ]}
        />
      }
    />

    {/* Documents & Notifications */}
    <Route
      path="/documents"
      element={
        <SimpleTablePage
          title="Project Documents"
          subtitle="Agreements, quotations, measurements, material specs & handover certificates."
          queryFn={() => db.documents.toArray()}
          columns={[
            { key: 'ref', header: 'Doc #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
            { key: 'title', header: 'Title', accessor: (r) => r.title, className: 'font-medium' },
            { key: 'proj', header: 'Project', accessor: (r) => r.projectName },
            { key: 'cat', header: 'Category', accessor: (r) => r.category },
            { key: 'rev', header: 'Rev', accessor: (r) => r.revision, className: 'font-mono text-xs' },
            { key: 'date', header: 'Uploaded', accessor: (r) => formatDate(r.uploadedDate) },
            { key: 'status', header: 'Status', accessor: (r) => r.approvalStatus, render: (r) => <StatusBadge status={r.approvalStatus} /> },
          ]}
        />
      }
    />
    <Route path="/notifications" element={<NotificationsPage />} />

    {/* Reports */}
    <Route path="/reports" element={<ReportsCenterPage defaultCategory="sales" />} />
    <Route path="/reports/:category" element={<ReportsCenterPage />} />

    {/* Settings */}
    <Route path="/settings" element={<SettingsPage />} />
    <Route path="/settings/*" element={<SettingsPage />} />

    {/* 404 */}
    <Route
      path="*"
      element={
        <Card className="p-12 text-center max-w-lg mx-auto mt-10">
          <h2 className="font-serif text-4xl font-bold text-brand-primary">404</h2>
          <p className="text-sm text-brand-muted mt-2">The requested studio page could not be found.</p>
          <Button className="mt-4" onClick={() => (window.location.href = '/dashboard')}>
            Return to Studio Dashboard
          </Button>
        </Card>
      }
    />
  </Routes>
);
