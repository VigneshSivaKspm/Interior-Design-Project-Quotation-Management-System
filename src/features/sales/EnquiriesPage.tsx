import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import type { Enquiry, EnquiryStatus } from '@/types/models';
import { formatINR, formatDate, generateId, formatRefNumber } from '@/utils/formatters';
import { DataTable, type DataColumn } from '@/components/tables/DataTable';
import { Button, FieldLabel, Input, Modal, PageHeader, Select, StatusBadge, Textarea } from '@/components/ui/primitives';

const ENQUIRY_STATUSES: EnquiryStatus[] = [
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

export const EnquiriesPage: React.FC = () => {
  const activeUser = useAppStore((s) => s.activeUser);
  const enquiries = useLiveQuery(() => db.enquiries.orderBy('createdAt').reverse().toArray(), []) ?? [];
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    customerName: '',
    mobile: '',
    email: '',
    city: 'Coimbatore',
    propertyType: 'Apartment',
    requirement: '',
    estimatedBudget: '850000',
    leadSource: 'Instagram',
    assignedExecutive: 'Keerthi Vasan',
    priority: 'Medium' as Enquiry['priority'],
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.mobile.trim()) {
      toast.error('Customer name and mobile number are required.');
      return;
    }
    const dup = enquiries.find((x) => x.mobile.replace(/\D/g, '') === form.mobile.replace(/\D/g, ''));
    if (dup) {
      toast.warning(`Possible duplicate mobile found: ${dup.referenceNumber} (${dup.customerName})`);
    }
    const now = new Date().toISOString();
    const ref = formatRefNumber('ENQ', enquiries.length + 1, new Date().getFullYear());
    const newEnq: Enquiry = {
      id: generateId(),
      referenceNumber: ref,
      customerName: form.customerName.trim(),
      mobile: form.mobile.trim(),
      email: form.email.trim() || undefined,
      city: form.city,
      propertyType: form.propertyType,
      requirement: form.requirement || `${form.propertyType} interior consultation`,
      estimatedBudget: Number(form.estimatedBudget) || 0,
      leadSource: form.leadSource,
      assignedExecutive: form.assignedExecutive,
      nextFollowUpDate: new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10),
      status: 'New',
      priority: form.priority,
      daysInStage: 0,
      createdAt: now,
      updatedAt: now,
    };
    await db.enquiries.add(newEnq);
    await logActivity(activeUser, 'Created Enquiry', 'Enquiry', ref, `New ${form.propertyType} enquiry for ${newEnq.customerName}`);
    toast.success(`Enquiry ${ref} created.`);
    setOpen(false);
    setForm({ ...form, customerName: '', mobile: '', email: '', requirement: '' });
  };

  const convertToClient = async (enq: Enquiry) => {
    if (enq.convertedClientId) {
      toast.info('This enquiry has already been converted to a client.');
      return;
    }
    const now = new Date().toISOString();
    const clientCount = await db.clients.count();
    const clientRef = formatRefNumber('CLT', clientCount + 1);
    const clientId = generateId();
    await db.clients.add({
      id: clientId,
      referenceNumber: clientRef,
      name: enq.customerName,
      mobile: enq.mobile,
      email: enq.email || '',
      city: enq.city,
      state: 'Tamil Nadu',
      billingAddress: `${enq.city}, Tamil Nadu`,
      siteAddress: `${enq.city}, Tamil Nadu`,
      propertyType: enq.propertyType,
      designPreferences: enq.designStyle,
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    });
    await db.enquiries.update(enq.id, { status: 'Converted', convertedClientId: clientId, updatedAt: now });
    await logActivity(activeUser, 'Converted Enquiry', 'Client', clientRef, `Converted ${enq.referenceNumber} into client ${clientRef}`);
    toast.success(`Converted ${enq.customerName} to Client ${clientRef}`);
  };

  const columns: DataColumn<Enquiry>[] = [
    { key: 'ref', header: 'Enquiry #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs font-medium' },
    { key: 'name', header: 'Customer', accessor: (r) => r.customerName, className: 'font-medium' },
    { key: 'mobile', header: 'Mobile', accessor: (r) => r.mobile },
    { key: 'city', header: 'Location', accessor: (r) => r.city },
    { key: 'prop', header: 'Property', accessor: (r) => r.propertyType },
    { key: 'budget', header: 'Est. Budget', accessor: (r) => r.estimatedBudget, render: (r) => formatINR(r.estimatedBudget), align: 'right' },
    { key: 'src', header: 'Source', accessor: (r) => r.leadSource },
    { key: 'exec', header: 'Assigned', accessor: (r) => r.assignedExecutive },
    { key: 'follow', header: 'Follow-up', accessor: (r) => formatDate(r.nextFollowUpDate, 'dd MMM') },
    { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Action',
      sortable: false,
      exportable: false,
      accessor: () => '',
      render: (r) =>
        !r.convertedClientId && r.status !== 'Lost' ? (
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              convertToClient(r);
            }}
          >
            <UserPlus className="w-3.5 h-3.5" /> Convert
          </Button>
        ) : (
          <span className="text-[11px] text-brand-muted">{r.convertedClientId ? 'Converted' : '—'}</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Enquiries"
        subtitle="Manage incoming interior design enquiries, duplicate checks, follow-ups, and client conversion."
        actions={
          <Button variant="primary" onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" /> New Enquiry
          </Button>
        }
      />

      <DataTable
        title="Enquiries Register"
        data={enquiries}
        columns={columns}
        searchPlaceholder="Search customer, city, mobile, enquiry #..."
        statusFilterOptions={ENQUIRY_STATUSES}
        getStatus={(r) => r.status}
      />

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create Customer Enquiry"
        subtitle="Record a new interior design enquiry with duplicate phone detection."
      >
        <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <FieldLabel required>Customer Name</FieldLabel>
            <Input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} placeholder="e.g. Raghu Raman" required />
          </div>
          <div>
            <FieldLabel required>Mobile Number</FieldLabel>
            <Input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="+91 98400 12345" required />
          </div>
          <div>
            <FieldLabel>Email</FieldLabel>
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" />
          </div>
          <div>
            <FieldLabel>City</FieldLabel>
            <Select value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
              {['Coimbatore', 'Chennai', 'Salem', 'Erode', 'Tiruppur', 'Madurai', 'Trichy', 'Hosur', 'Karur'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel>Property Type</FieldLabel>
            <Select value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })}>
              {['Apartment', 'Villa', 'Independent house', 'Duplex house', 'Penthouse', 'Office', 'Retail showroom', 'Cafe'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel>Estimated Budget (INR)</FieldLabel>
            <Input type="number" min="0" value={form.estimatedBudget} onChange={(e) => setForm({ ...form, estimatedBudget: e.target.value })} />
          </div>
          <div>
            <FieldLabel>Lead Source</FieldLabel>
            <Select value={form.leadSource} onChange={(e) => setForm({ ...form, leadSource: e.target.value })}>
              {['Instagram', 'Website', 'Referral', 'Google', 'Architect referral', 'Walk-in', 'Exhibition'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </div>
          <div>
            <FieldLabel>Priority</FieldLabel>
            <Select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value as Enquiry['priority'] })}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <FieldLabel>Interior Requirement</FieldLabel>
            <Textarea rows={3} value={form.requirement} onChange={(e) => setForm({ ...form, requirement: e.target.value })} placeholder="Describe rooms, modular kitchen, wardrobe, false ceiling requirements..." />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save Enquiry</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
