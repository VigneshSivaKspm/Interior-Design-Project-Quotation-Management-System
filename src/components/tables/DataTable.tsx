import React, { useMemo, useState } from 'react';
import {
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  FileSpreadsheet,
  FileText,
  X,
} from 'lucide-react';
import { Button, Card, Input, Select, EmptyState } from '@/components/ui/primitives';
import { exportToCSV, exportToExcel, exportTablePDF } from '@/services/export/exportService';
import { useAppStore } from '@/stores/useAppStore';
import { cn } from '@/utils/formatters';

export interface DataColumn<T> {
  key: string;
  header: string;
  accessor: (row: T) => string | number | undefined | null;
  render?: (row: T) => React.ReactNode;
  align?: 'left' | 'right' | 'center';
  sortable?: boolean;
  exportable?: boolean;
  className?: string;
}

interface DataTableProps<T extends { id: string }> {
  title: string;
  data: T[];
  columns: DataColumn<T>[];
  searchPlaceholder?: string;
  statusFilterOptions?: string[];
  getStatus?: (row: T) => string;
  onRowClick?: (row: T) => void;
  toolbarExtra?: React.ReactNode;
  pageSizeDefault?: number;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function DataTable<T extends { id: string }>({
  title,
  data,
  columns,
  searchPlaceholder = 'Search records...',
  statusFilterOptions,
  getStatus,
  onRowClick,
  toolbarExtra,
  pageSizeDefault = 10,
  emptyTitle = 'No matching records found',
  emptyDescription = 'Try adjusting your search query or filters.',
}: DataTableProps<T>) {
  const density = useAppStore((s) => s.tableDensity);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeDefault);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((row) => {
      if (statusFilter !== 'ALL' && getStatus && getStatus(row) !== statusFilter) return false;
      if (!q) return true;
      return columns.some((col) => {
        const val = col.accessor(row);
        return val != null && String(val).toLowerCase().includes(q);
      });
    });
  }, [data, search, statusFilter, getStatus, columns]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return filtered;
    return [...filtered].sort((a, b) => {
      const av = col.accessor(a) ?? '';
      const bv = col.accessor(b) ?? '';
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av;
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av));
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(
    () => sorted.slice((safePage - 1) * pageSize, safePage * pageSize),
    [sorted, safePage, pageSize],
  );

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const exportCols = columns
    .filter((c) => c.exportable !== false)
    .map((c) => ({ header: c.header, key: (r: T) => c.accessor(r) ?? '' }));

  const padCell = density === 'compact' ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm';

  return (
    <Card className="overflow-hidden">
      {/* Toolbar */}
      <div className="p-3.5 border-b border-brand-border flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-brand-surface-alt/25">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder}
              className="pl-9 pr-8 py-1.5"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-muted hover:text-brand-text"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {statusFilterOptions && getStatus && (
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-auto min-w-[150px] py-1.5"
              aria-label="Filter by status"
            >
              <option value="ALL">All Statuses ({data.length})</option>
              {statusFilterOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </Select>
          )}
          {(search || statusFilter !== 'ALL') && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
                setPage(1);
              }}
            >
              Reset
            </Button>
          )}
          {toolbarExtra}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportToCSV(title.toLowerCase().replace(/\s+/g, '-'), sorted, exportCols)}
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CSV</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportToExcel(title.toLowerCase().replace(/\s+/g, '-'), title, sorted, exportCols)}
            title="Export Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Excel</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportTablePDF(title, sorted, exportCols)}
            title="Export PDF"
          >
            <FileText className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">PDF</span>
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {pageRows.length === 0 ? (
          <EmptyState title={emptyTitle} description={emptyDescription} />
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-surface-alt/40">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={cn(
                      'px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-brand-muted whitespace-nowrap select-none',
                      col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
                      col.sortable !== false && 'cursor-pointer hover:text-brand-text',
                    )}
                    onClick={() => col.sortable !== false && toggleSort(col.key)}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.header}
                      {col.sortable !== false && <ArrowUpDown className="w-3 h-3 opacity-50" />}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border/70">
              {pageRows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => onRowClick?.(row)}
                  className={cn(
                    'transition-colors hover:bg-brand-surface-alt/40',
                    onRowClick && 'cursor-pointer',
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        padCell,
                        'text-brand-text whitespace-nowrap',
                        col.align === 'right' ? 'text-right tabular-nums' : col.align === 'center' ? 'text-center' : 'text-left',
                        col.className,
                      )}
                    >
                      {col.render ? col.render(row) : (col.accessor(row) ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      <div className="px-4 py-2.5 border-t border-brand-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-brand-surface-alt/20 text-xs text-brand-muted">
        <div className="flex items-center gap-2">
          <span>
            Showing {sorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, sorted.length)} of {sorted.length} records
          </span>
          <Select
            value={String(pageSize)}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="w-auto py-1 px-2 text-xs"
            aria-label="Rows per page"
          >
            {[10, 20, 50].map((sz) => (
              <option key={sz} value={sz}>
                {sz} / page
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </Button>
          <span className="px-2 font-medium text-brand-text">
            Page {safePage} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
