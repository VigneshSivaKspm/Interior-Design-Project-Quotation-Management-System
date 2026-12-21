import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import Papa from 'papaparse';
import { BRANDING } from '@/config/branding';
import { formatINR, formatDate, sanitizeCsvCell } from '@/utils/formatters';
import type { Quotation } from '@/types/models';

export interface TableExportColumn<T> {
  header: string;
  key: keyof T | ((row: T) => string | number);
}

export function exportToCSV<T extends Record<string, any>>(
  filename: string,
  rows: T[],
  columns: TableExportColumn<T>[],
): void {
  const headers = columns.map((c) => c.header);
  const data = rows.map((row) =>
    columns.map((c) => {
      const val = typeof c.key === 'function' ? c.key(row) : row[c.key];
      return sanitizeCsvCell(val);
    }),
  );
  const csv = Papa.unparse({ fields: headers, data });
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

export async function exportToExcel<T extends Record<string, any>>(
  filename: string,
  sheetName: string,
  rows: T[],
  columns: TableExportColumn<T>[],
): Promise<void> {
  const wb = new ExcelJS.Workbook();
  wb.creator = BRANDING.shortName;
  wb.created = new Date();
  const ws = wb.addWorksheet(sheetName.slice(0, 31));

  ws.columns = columns.map((c) => ({ header: c.header, width: 20 }));
  const headerRow = ws.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF514438' } };

  rows.forEach((row) => {
    ws.addRow(columns.map((c) => (typeof c.key === 'function' ? c.key(row) : row[c.key] ?? '')));
  });

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  triggerDownload(blob, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportTablePDF<T extends Record<string, any>>(
  title: string,
  rows: T[],
  columns: TableExportColumn<T>[],
  orientation: 'portrait' | 'landscape' = 'landscape',
): void {
  const doc = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
  doc.setFillColor(81, 68, 56);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 18, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.text(`${BRANDING.shortName} — ${title}`, 12, 11);
  doc.setFontSize(8);
  doc.text(
    `Generated: ${new Date().toLocaleDateString('en-IN')} | ${BRANDING.poweredBy}`,
    doc.internal.pageSize.getWidth() - 12,
    11,
    { align: 'right' },
  );

  autoTable(doc, {
    startY: 24,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) =>
      columns.map((c) => {
        const val = typeof c.key === 'function' ? c.key(row) : row[c.key];
        return val == null ? '—' : String(val);
      }),
    ),
    styles: { fontSize: 8, cellPadding: 2.5, textColor: [41, 37, 34] },
    headStyles: { fillColor: [81, 68, 56], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [247, 245, 241] },
    margin: { left: 10, right: 10 },
  });

  doc.save(`${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pdf`);
}

export function exportQuotationPDF(q: Quotation): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pw = doc.internal.pageSize.getWidth();

  // Warm Architectural Header Band
  doc.setFillColor(81, 68, 56);
  doc.rect(0, 0, pw, 34, 'F');
  doc.setFillColor(182, 139, 85);
  doc.rect(0, 34, pw, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('INTERIOR QUOTATION', 14, 15);
  doc.setFontSize(9);
  doc.text(BRANDING.fullName, 14, 22);
  doc.text(BRANDING.defaultAddress, 14, 28);

  doc.setFontSize(10);
  doc.text(q.referenceNumber, pw - 14, 14, { align: 'right' });
  doc.setFontSize(8.5);
  doc.text(`Revision: ${q.revision} | Status: ${q.status}`, pw - 14, 20, { align: 'right' });
  doc.text(`Date: ${formatDate(q.quotationDate)}`, pw - 14, 25, { align: 'right' });
  doc.text(`Valid Until: ${formatDate(q.validityDate)}`, pw - 14, 30, { align: 'right' });

  // Client & Project Box (client-facing only — NO internal costs or margins)
  doc.setTextColor(41, 37, 34);
  doc.setFillColor(247, 245, 241);
  doc.roundedRect(14, 42, pw - 28, 22, 2, 2, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('Prepared For:', 18, 49);
  doc.text('Project:', pw / 2 + 4, 49);
  doc.setFont('helvetica', 'normal');
  doc.text(q.clientName, 18, 55);
  doc.text(`${q.projectName} (${q.propertyType})`, pw / 2 + 4, 55);
  doc.text(`Template: ${q.template}`, 18, 60);
  doc.text(`Prepared By: ${q.preparedBy}`, pw / 2 + 4, 60);

  // Room-wise Line Items (excluding internal unitCost)
  const visibleLines = q.lines.filter((l) => !l.isOptional || l.isSelected);
  autoTable(doc, {
    startY: 70,
    head: [['Room', 'Item & Specification', 'Qty', 'Unit', 'Rate (INR)', 'Amount (INR)']],
    body: visibleLines.map((l) => [
      l.roomName,
      `${l.itemName}\n${l.specification}${l.isOptional ? ' (Optional Selected)' : ''}`,
      String(l.quantity),
      l.unit,
      formatINR(l.sellingRate).replace('₹', 'Rs. '),
      formatINR(l.quantity * l.sellingRate).replace('₹', 'Rs. '),
    ]),
    styles: { fontSize: 8, cellPadding: 2.5, textColor: [41, 37, 34] },
    headStyles: { fillColor: [81, 68, 56], textColor: [255, 255, 255] },
    alternateRowStyles: { fillColor: [250, 248, 245] },
    columnStyles: {
      2: { halign: 'right', cellWidth: 14 },
      3: { halign: 'center', cellWidth: 16 },
      4: { halign: 'right', cellWidth: 26 },
      5: { halign: 'right', cellWidth: 28 },
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 8;
  const sumX = pw - 86;

  doc.setFontSize(9);
  doc.setTextColor(41, 37, 34);
  const rows: Array<[string, string]> = [
    ['Subtotal', formatINR(q.subtotal).replace('₹', 'Rs. ')],
    ['Discount', `- ${formatINR(q.discountAmount).replace('₹', 'Rs. ')}`],
    ['Additional Charges', formatINR(q.additionalCharges).replace('₹', 'Rs. ')],
    ['Taxable Amount', formatINR(q.taxableAmount).replace('₹', 'Rs. ')],
    ['Estimated GST', formatINR(q.taxAmount).replace('₹', 'Rs. ')],
  ];
  let y = finalY;
  rows.forEach(([label, val]) => {
    doc.text(label, sumX, y);
    doc.text(val, pw - 14, y, { align: 'right' });
    y += 5.5;
  });

  doc.setFillColor(81, 68, 56);
  doc.rect(sumX - 2, y - 1, 74, 9, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('GRAND TOTAL', sumX, y + 5);
  doc.text(formatINR(q.finalAmount).replace('₹', 'Rs. '), pw - 14, y + 5, { align: 'right' });

  // Payment milestones
  doc.setTextColor(41, 37, 34);
  doc.setFontSize(9.5);
  doc.text('Payment Milestone Schedule', 14, finalY);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  let my = finalY + 6;
  q.paymentMilestones.forEach((m) => {
    doc.text(`• ${m.name}: ${m.percentage}% (${m.trigger})`, 14, my);
    my += 4.8;
  });

  // Footer
  const ph = doc.internal.pageSize.getHeight();
  doc.setFontSize(7.5);
  doc.setTextColor(116, 109, 101);
  doc.text(
    `Client-facing demonstration quotation. Internal costs & margins are excluded. ${BRANDING.poweredBy} | ${BRANDING.companyWebsite}`,
    pw / 2,
    ph - 10,
    { align: 'center' },
  );

  doc.save(`${q.referenceNumber}-${q.revision}.pdf`);
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
