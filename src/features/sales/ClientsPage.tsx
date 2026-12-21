import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { formatINR, generateId, formatRefNumber } from '@/utils/formatters';
import { DataTable, type DataColumn } from '@/components/tables/DataTable';
import { Button, FieldLabel, Input, Modal, PageHeader, Select, StatusBadge } from '@/components/ui/primitives';

export const ClientsPage: React.FC = () => {
  const activeUser = useAppStore((s) => s.activeUser);
  const clients = useLiveQuery(() => db.clients.toArray(), []) ?? [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', mobile: '', email: '', city: 'Coimbatore', propertyType: 'Apartment', siteAddress: '' });

  const enriched = clients.map((c) => {
    const cProjs = projects.filter((p) => p.clientId === c.id);
    const approvedVal = cProjs.reduce((s, p) => s + p.approvedValue, 0);
    const collected = cProjs.reduce((s, p) => s + p.collectedAmount, 0);
    return { ...c, projectCount: cProjs.length, approvedVal, collected, outstanding: Math.max(0, approvedVal - collected) };
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const ref = formatRefNumber('CLT', clients.length + 1);
    await db.clients.add({
      id: generateId(),
      referenceNumber: ref,
      name: form.name,
      mobile: form.mobile,
      email: form.email,
      city: form.city,
      state: 'Tamil Nadu',
      billingAddress: form.siteAddress || `${form.city}, Tamil Nadu`,
      siteAddress: form.siteAddress || `${form.city}, Tamil Nadu`,
      propertyType: form.propertyType,
      status: 'Active',
      createdAt: now,
      updatedAt: now,
    });
    await logActivity(activeUser, 'Created Client', 'Client', ref, `Added client ${form.name}`);
    toast.success(`Client ${ref} created.`);
    setOpen(false);
    setForm({ name: '', mobile: '', email: '', city: 'Coimbatore', propertyType: 'Apartment', siteAddress: '' });
  };

  const columns: DataColumn<typeof enriched[number]>[] = [
    { key: 'ref', header: 'Client ID', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs' },
    { key: 'name', header: 'Client Name', accessor: (r) => r.name, className: 'font-medium' },
    { key: 'mobile', header: 'Mobile', accessor: (r) => r.mobile },
    { key: 'city', header: 'City', accessor: (r) => r.city },
    { key: 'prop', header: 'Property Type', accessor: (r) => r.propertyType },
    { key: 'projs', header: 'Projects', accessor: (r) => r.projectCount, align: 'center' },
    { key: 'val', header: 'Approved Value', accessor: (r) => r.approvedVal, render: (r) => formatINR(r.approvedVal), align: 'right' },
    { key: 'col', header: 'Collected', accessor: (r) => r.collected, render: (r) => formatINR(r.collected), align: 'right' },
    { key: 'out', header: 'Outstanding', accessor: (r) => r.outstanding, render: (r) => formatINR(r.outstanding), align: 'right' },
    { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Clients"
        subtitle="Consolidated client directory with approved project values, collections, and outstanding statements."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="w-4 h-4" /> Add Client
          </Button>
        }
      />
      <DataTable
        title="Client Register"
        data={enriched}
        columns={columns}
        searchPlaceholder="Search client name, city, ID..."
        statusFilterOptions={['Active', 'Prospect', 'Completed', 'Inactive']}
        getStatus={(r) => r.status}
      />

      <Modal open={open} onClose={() => setOpen(false)} title="Add New Client">
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div><FieldLabel required>Client Name</FieldLabel><Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><FieldLabel required>Mobile</FieldLabel><Input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
          <div><FieldLabel>Email</FieldLabel><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><FieldLabel>City</FieldLabel><Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <div>
            <FieldLabel>Property Type</FieldLabel>
            <Select value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })}>
              {['Apartment', 'Villa', 'Independent house', 'Office', 'Retail showroom'].map((t) => <option key={t}>{t}</option>)}
            </Select>
          </div>
          <div><FieldLabel>Site Address</FieldLabel><Input value={form.siteAddress} onChange={(e) => setForm({ ...form, siteAddress: e.target.value })} /></div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save Client</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
