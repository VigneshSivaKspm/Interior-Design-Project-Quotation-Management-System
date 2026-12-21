import React, { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { FileDown, FileSpreadsheet, Download } from 'lucide-react';
import { db } from '@/database/db';
import { formatINRCompact, formatINR } from '@/utils/formatters';
import { exportTablePDF, exportToCSV, exportToExcel } from '@/services/export/exportService';
import { Button, Card, KpiCard, PageHeader, Select } from '@/components/ui/primitives';

export const ReportsCenterPage: React.FC<{ defaultCategory?: string }> = ({ defaultCategory = 'sales' }) => {
  const [category, setCategory] = useState(defaultCategory);
  const enquiries = useLiveQuery(() => db.enquiries.toArray(), []) ?? [];
  const quotations = useLiveQuery(() => db.quotations.toArray(), []) ?? [];
  const projects = useLiveQuery(() => db.projects.toArray(), []) ?? [];
  const invoices = useLiveQuery(() => db.invoices.toArray(), []) ?? [];
  const materials = useLiveQuery(() => db.materials.toArray(), []) ?? [];
  const pos = useLiveQuery(() => db.purchaseOrders.toArray(), []) ?? [];
  const wos = useLiveQuery(() => db.workOrders.toArray(), []) ?? [];
  const snags = useLiveQuery(() => db.snags.toArray(), []) ?? [];
  const warranties = useLiveQuery(() => db.warranties.toArray(), []) ?? [];
  const employees = useLiveQuery(() => db.employees.toArray(), []) ?? [];

  const reportData = useMemo<{
    title: string;
    rows: Array<{ ref: string; name: string; client: string; value: number; status: string }>;
    chart: Array<{ label: string; Value: number }>;
  }>(() => {
    switch (category) {
      case 'quotations':
        return {
          title: 'Quotation Summary Report',
          rows: quotations.map((q) => ({ ref: q.referenceNumber, name: q.projectName, client: q.clientName, value: q.finalAmount, status: q.status })),
          chart: quotations.slice(0, 8).map((q) => ({ label: q.referenceNumber.slice(-4), Value: Math.round(q.finalAmount / 100000 * 10) / 10 })),
        };
      case 'projects':
      case 'profitability':
      case 'finance':
        return {
          title: category === 'finance' ? 'Financial & Invoice Report' : 'Project & Profitability Report',
          rows:
            category === 'finance'
              ? invoices.map((i) => ({ ref: i.referenceNumber, name: i.projectName, client: i.clientName, value: i.totalAmount, status: i.status }))
              : projects.map((p) => ({ ref: p.referenceNumber, name: p.name, client: p.clientName, value: p.approvedValue, status: p.status })),
          chart: projects.slice(0, 8).map((p) => ({ label: p.name.slice(0, 10), Value: Math.round(p.approvedValue / 100000 * 10) / 10 })),
        };
      case 'materials':
      case 'procurement':
        return {
          title: category === 'materials' ? 'Material Stock Report' : 'Procurement PO Report',
          rows:
            category === 'materials'
              ? materials.map((m) => ({ ref: m.referenceNumber, name: m.name, client: m.brand, value: m.stockQty * m.purchaseRate, status: m.status }))
              : pos.map((po) => ({ ref: po.referenceNumber, name: po.projectName, client: po.supplierName, value: po.orderValue, status: po.status })),
          chart: pos.slice(0, 8).map((po) => ({ label: po.referenceNumber.slice(-4), Value: Math.round(po.orderValue / 1000) })),
        };
      case 'production':
        return {
          title: 'Furniture Production Report',
          rows: wos.map((w) => ({ ref: w.referenceNumber, name: w.furnitureItem, client: w.projectName, value: w.quantity, status: w.stage })),
          chart: wos.slice(0, 8).map((w) => ({ label: w.referenceNumber.slice(-4), Value: w.progress })),
        };
      case 'installation':
        return {
          title: 'Installation & Snag Report',
          rows: snags.map((s) => ({ ref: s.referenceNumber, name: s.description, client: s.projectName, value: 1, status: s.status })),
          chart: snags.slice(0, 8).map((s) => ({ label: s.roomName.slice(0, 8), Value: 1 })),
        };
      case 'service':
        return {
          title: 'Warranty & After-Sales Report',
          rows: warranties.map((w) => ({ ref: w.referenceNumber, name: w.furnitureItem, client: w.clientName, value: w.durationMonths, status: w.status })),
          chart: warranties.slice(0, 8).map((w) => ({ label: w.referenceNumber.slice(-4), Value: w.durationMonths })),
        };
      case 'team':
        return {
          title: 'Team Utilization Report',
          rows: employees.map((e) => ({ ref: e.referenceNumber, name: e.name, client: e.designation, value: e.utilizationPercent, status: e.status })),
          chart: employees.slice(0, 8).map((e) => ({ label: e.name.split(' ')[0], Value: e.utilizationPercent })),
        };
      default:
        return {
          title: 'Sales & Enquiry Report',
          rows: enquiries.map((e) => ({ ref: e.referenceNumber, name: e.customerName, client: e.leadSource, value: e.estimatedBudget, status: e.status })),
          chart: enquiries.slice(0, 8).map((e) => ({ label: e.referenceNumber.slice(-4), Value: Math.round(e.estimatedBudget / 100000 * 10) / 10 })),
        };
    }
  }, [category, enquiries, quotations, projects, invoices, materials, pos, wos, snags, warranties, employees]);

  const cols = [
    { header: 'Reference', key: 'ref' as const },
    { header: 'Description / Name', key: 'name' as const },
    { header: 'Client / Source / Brand', key: 'client' as const },
    { header: 'Value / Metric', key: 'value' as const },
    { header: 'Status', key: 'status' as const },
  ];

  const totalVal = reportData.rows.reduce((s, r) => s + (typeof r.value === 'number' ? r.value : 0), 0);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Business Reports & Analytics"
        subtitle="Dynamic reports compiled directly from IndexedDB records with PDF, Excel, and CSV export."
        actions={
          <>
            <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-auto py-1.5 text-xs">
              <option value="sales">Sales & Enquiries</option>
              <option value="quotations">Quotations</option>
              <option value="projects">Projects</option>
              <option value="profitability">Profitability</option>
              <option value="finance">Finance & Invoices</option>
              <option value="materials">Materials & Stock</option>
              <option value="procurement">Procurement & POs</option>
              <option value="production">Production</option>
              <option value="installation">Installation & Snags</option>
              <option value="team">Team Utilization</option>
              <option value="service">Warranty & Service</option>
            </Select>
            <Button variant="outline" size="sm" onClick={() => exportToCSV(category + '-report', reportData.rows, cols)}>
              <Download className="w-3.5 h-3.5" /> CSV
            </Button>
            <Button variant="outline" size="sm" onClick={() => exportToExcel(category + '-report', reportData.title, reportData.rows, cols)}>
              <FileSpreadsheet className="w-3.5 h-3.5" /> Excel
            </Button>
            <Button variant="primary" size="sm" onClick={() => exportTablePDF(reportData.title, reportData.rows, cols)}>
              <FileDown className="w-3.5 h-3.5" /> PDF
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <KpiCard label="Report Dataset" value={reportData.title} accent="primary" />
        <KpiCard label="Total Records" value={reportData.rows.length} accent="info" />
        <KpiCard label="Summed Value / Metric" value={totalVal > 10000 ? formatINRCompact(totalVal) : totalVal.toLocaleString('en-IN')} accent="accent" />
      </div>

      <Card className="p-4">
        <h3 className="text-sm font-bold font-heading mb-3">{reportData.title} — Visual Breakdown</h3>
        <div className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reportData.chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="Value" fill="#B68B55" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-brand-surface-alt/40 border-b border-brand-border text-brand-muted uppercase text-[10px]">
                <th className="p-3 text-left">Ref #</th>
                <th className="p-3 text-left">Description</th>
                <th className="p-3 text-left">Related</th>
                <th className="p-3 text-right">Value</th>
                <th className="p-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/60">
              {reportData.rows.slice(0, 30).map((r, i) => (
                <tr key={i} className="hover:bg-brand-surface-alt/30">
                  <td className="p-3 font-mono">{r.ref}</td>
                  <td className="p-3 font-medium">{r.name}</td>
                  <td className="p-3 text-brand-muted">{r.client}</td>
                  <td className="p-3 text-right tabular-nums">{r.value > 1000 ? formatINR(r.value) : r.value}</td>
                  <td className="p-3">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
