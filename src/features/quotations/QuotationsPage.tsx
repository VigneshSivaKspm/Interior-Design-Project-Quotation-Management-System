import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { Plus, FileDown, Eye, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { db, logActivity } from '@/database/db';
import { useAppStore } from '@/stores/useAppStore';
import { canViewProfitability } from '@/config/permissions';
import type { Quotation } from '@/types/models';
import { formatINR, formatDate, generateId } from '@/utils/formatters';
import { exportQuotationPDF } from '@/services/export/exportService';
import { DataTable, type DataColumn } from '@/components/tables/DataTable';
import { Button, PageHeader, StatusBadge } from '@/components/ui/primitives';

export const QuotationsPage: React.FC<{ approvedOnly?: boolean }> = ({ approvedOnly = false }) => {
  const navigate = useNavigate();
  const { activeUser, activeRole } = useAppStore();
  const showMargin = canViewProfitability(activeRole);
  const allQuotes = useLiveQuery(() => db.quotations.orderBy('createdAt').reverse().toArray(), []) ?? [];
  const data = approvedOnly ? allQuotes.filter((q) => q.status === 'Accepted') : allQuotes;

  const createRevision = async (q: Quotation) => {
    const revNum = parseInt(q.revision.replace(/\D/g, ''), 10) || 0;
    const nextRev = `R${String(revNum + 1).padStart(2, '0')}`;
    const id = generateId();
    const now = new Date().toISOString();
    const copy: Quotation = {
      ...q,
      id,
      parentQuotationId: q.parentQuotationId ?? q.id,
      revision: nextRev,
      status: 'Draft',
      isFrozen: false,
      quotationDate: now.slice(0, 10),
      createdAt: now,
      updatedAt: now,
    };
    await db.quotations.add(copy);
    await logActivity(activeUser, 'Created Quotation Revision', 'Quotation', `${q.referenceNumber}-${nextRev}`, `Branched from ${q.revision}`, q.projectName);
    toast.success(`Created revision ${q.referenceNumber}-${nextRev}`);
    navigate(`/quotations/${id}`);
  };

  const columns: DataColumn<Quotation>[] = [
    { key: 'ref', header: 'Quotation #', accessor: (r) => r.referenceNumber, className: 'font-mono text-xs font-medium' },
    { key: 'rev', header: 'Rev', accessor: (r) => r.revision, className: 'font-mono text-xs' },
    { key: 'client', header: 'Client', accessor: (r) => r.clientName },
    { key: 'proj', header: 'Project', accessor: (r) => r.projectName, className: 'font-medium' },
    { key: 'date', header: 'Date', accessor: (r) => formatDate(r.quotationDate, 'dd MMM yy') },
    { key: 'valid', header: 'Valid Until', accessor: (r) => formatDate(r.validityDate, 'dd MMM yy') },
    { key: 'amount', header: 'Final Amount', accessor: (r) => r.finalAmount, render: (r) => <span className="font-bold">{formatINR(r.finalAmount)}</span>, align: 'right' },
    ...(showMargin
      ? [
          {
            key: 'margin',
            header: 'Margin %',
            accessor: (r: Quotation) => r.estimatedGrossMarginPercent,
            render: (r: Quotation) => (
              <span className={r.estimatedGrossMarginPercent >= 25 ? 'text-brand-success font-medium' : 'text-brand-warning font-medium'}>
                {r.estimatedGrossMarginPercent.toFixed(1)}%
              </span>
            ),
            align: 'right' as const,
          },
        ]
      : []),
    { key: 'status', header: 'Status', accessor: (r) => r.status, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      sortable: false,
      exportable: false,
      accessor: () => '',
      render: (r) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/quotations/${r.id}/preview`)} title="Preview Client Quotation">
            <Eye className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => exportQuotationPDF(r)} title="Download PDF">
            <FileDown className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => createRevision(r)} title="Create Revision">
            <Copy className="w-3.5 h-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title={approvedOnly ? 'Approved Quotations' : 'Interior Quotations'}
        subtitle="Room-wise commercial proposals with immutable revisions, internal margin tracking, and branded client PDF exports."
        actions={
          <Button variant="accent" onClick={() => navigate('/quotations/new')}>
            <Plus className="w-4 h-4" /> New Quotation
          </Button>
        }
      />
      <DataTable
        title={approvedOnly ? 'Approved Quotations' : 'Quotations Register'}
        data={data}
        columns={columns}
        searchPlaceholder="Search quotation #, client, project..."
        statusFilterOptions={['Draft', 'Internal review', 'Issued locally', 'Revision requested', 'Negotiation', 'Accepted', 'Expired']}
        getStatus={(r) => r.status}
        onRowClick={(r) => navigate(`/quotations/${r.id}`)}
      />
    </div>
  );
};
