import * as XLSX from 'xlsx';
import Papa from 'papaparse';

export function exportToCSV<T extends Record<string, unknown>>(
  rows: T[],
  filename: string
): void {
  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

export function exportToExcel<T extends Record<string, unknown>>(
  rows: T[],
  filename: string,
  sheetName = 'Sheet1'
): void {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportJsonBackup(data: unknown, filename: string): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  triggerDownload(blob, filename.endsWith('.json') ? filename : `${filename}.json`);
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Sample Sales Import Template (Part 8.2)
 * Uses IDs (SAL-9001..9003) that do NOT duplicate initial dashboard transactions.
 */
export function downloadSampleSalesTemplate(format: 'csv' | 'xlsx' = 'xlsx') {
  const sampleRows = [
    {
      'Transaction ID': 'SAL-9001',
      Date: '2026-12-29',
      'Product SKU': 'SK001',
      'Product Name': 'Hydrating Facial Cleanser',
      Quantity: 2,
      'Unit Selling Price': 6500,
      Discount: 0,
      'Customer Name': 'Amara Okafor',
      'Staff Name': 'Daniel Okafor',
      'Payment Method': 'POS',
      Status: 'Completed',
    },
    {
      'Transaction ID': 'SAL-9002',
      Date: '2026-12-29',
      'Product SKU': 'MK002',
      'Product Name': 'Velvet Matte Lipstick',
      Quantity: 1,
      'Unit Selling Price': 4000,
      Discount: 0,
      'Customer Name': 'Tolu Adeyemi',
      'Staff Name': 'Grace Adeyemi',
      'Payment Method': 'Bank transfer',
      Status: 'Completed',
    },
    {
      'Transaction ID': 'SAL-9003',
      Date: '2026-12-29',
      'Product SKU': 'BA002',
      'Product Name': 'Beauty Blender Sponge',
      Quantity: 3,
      'Unit Selling Price': 2000,
      Discount: 500,
      'Customer Name': 'Walk-in Customer',
      'Staff Name': 'David Eze',
      'Payment Method': 'Cash',
      Status: 'Completed',
    },
  ];

  if (format === 'csv') {
    exportToCSV(sampleRows, 'glow-beauty-sample-sales-template.csv');
  } else {
    exportToExcel(sampleRows, 'glow-beauty-sample-sales-template.xlsx', 'Sales');
  }
}

/**
 * Sample Inventory Import Template (Part 8.2)
 * Uses SKUs (SK901..BA901) that do NOT duplicate initial dashboard products.
 */
export function downloadSampleInventoryTemplate(format: 'csv' | 'xlsx' = 'xlsx') {
  const sampleRows = [
    {
      SKU: 'SK901',
      'Product Name': 'Rosewater Hydrating Mist',
      Category: 'Skincare',
      Description: 'Refreshing botanical facial mist for instant hydration.',
      Quantity: 25,
      'Minimum Stock': 8,
      'Selling Price': 5500,
      'Purchase Cost': 3200,
      'Supplier Name': 'PureGlow Distributors',
    },
    {
      SKU: 'MK901',
      'Product Name': 'Silk Glow Highlighter',
      Category: 'Makeup',
      Description: 'Finely milled champagne-gold baked highlighter.',
      Quantity: 18,
      'Minimum Stock': 6,
      'Selling Price': 7200,
      'Purchase Cost': 4400,
      'Supplier Name': 'BeautySource Wholesale',
    },
    {
      SKU: 'BA901',
      'Product Name': 'Satin Sleep Bonnet',
      Category: 'Accessories',
      Description: 'Double-lined mulberry satin bonnet for overnight hair protection.',
      Quantity: 30,
      'Minimum Stock': 10,
      'Selling Price': 3500,
      'Purchase Cost': 1800,
      'Supplier Name': 'Glamour Trade Hub',
    },
  ];

  if (format === 'csv') {
    exportToCSV(sampleRows, 'glow-beauty-sample-inventory-template.csv');
  } else {
    exportToExcel(sampleRows, 'glow-beauty-sample-inventory-template.xlsx', 'Inventory');
  }
}
