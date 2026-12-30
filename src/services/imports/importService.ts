import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import type {
  Customer,
  PaymentMethod,
  Product,
  ProductCategory,
  Sale,
  SaleStatus,
  Staff,
  Supplier,
} from '../../types';

export type ImportType = 'Sales' | 'Inventory';

export interface ParsedFileResult {
  filename: string;
  headers: string[];
  rows: Record<string, unknown>[];
}

export const SALES_REQUIRED_COLUMNS = [
  'Transaction ID',
  'Date',
  'Product SKU',
  'Quantity',
  'Unit Selling Price',
];

export const INVENTORY_REQUIRED_COLUMNS = [
  'SKU',
  'Product Name',
  'Category',
  'Quantity',
  'Minimum Stock',
  'Selling Price',
  'Purchase Cost',
];

export async function parseImportFile(file: File): Promise<ParsedFileResult> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (!ext || !['csv', 'xlsx', 'xls'].includes(ext)) {
    throw new Error('Unsupported file format. Please upload a .csv, .xlsx, or .xls file.');
  }

  if (ext === 'csv') {
    const text = await file.text();
    const result = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
    });
    if (result.errors.length > 0 && result.data.length === 0) {
      throw new Error(`CSV parsing failed: ${result.errors[0].message}`);
    }
    const headers = result.meta.fields ?? [];
    return {
      filename: file.name,
      headers,
      rows: result.data,
    };
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheet = workbook.SheetNames[0];
  if (!firstSheet) {
    throw new Error('The uploaded Excel workbook contains no sheets.');
  }
  const worksheet = workbook.Sheets[firstSheet];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, { defval: '' });
  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];
  return {
    filename: file.name,
    headers,
    rows,
  };
}

export interface ValidatedSalesRow {
  rowIndex: number;
  transactionId: string;
  date: string;
  sku: string;
  productName: string;
  quantity: number;
  unitSellingPrice: number;
  discount: number;
  customerName: string;
  staffName: string;
  paymentMethod: PaymentMethod;
  status: SaleStatus;
  errors: string[];
  warnings: string[];
  matchedProduct?: Product;
  matchedCustomer?: Customer;
  matchedStaff?: Staff;
}

export function validateSalesImportRows(
  rows: Record<string, unknown>[],
  mapping: Record<string, string>,
  existingSales: Sale[],
  products: Product[],
  customers: Customer[],
  staff: Staff[]
): ValidatedSalesRow[] {
  const existingSaleIds = new Set(existingSales.map((s) => s.id.toUpperCase()));
  const seenInFile = new Set<string>();
  const productBySku = new Map(products.map((p) => [p.sku.toUpperCase(), p]));
  const customerByName = new Map(customers.map((c) => [c.fullName.toLowerCase(), c]));
  const staffByName = new Map(staff.map((s) => [s.fullName.toLowerCase(), s]));

  // Track cumulative stock usage across rows in this file for completed sales
  const pendingDeductions = new Map<string, number>();

  return rows.map((raw, idx) => {
    const getVal = (col: string) => {
      const mapped = mapping[col] || col;
      return String(raw[mapped] ?? '').trim();
    };

    const transactionId = getVal('Transaction ID');
    const date = getVal('Date');
    const sku = getVal('Product SKU').toUpperCase();
    const productName = getVal('Product Name');
    const quantity = Number(getVal('Quantity'));
    const unitSellingPrice = Number(getVal('Unit Selling Price'));
    const discount = Number(getVal('Discount') || 0);
    const customerName = getVal('Customer Name');
    const staffName = getVal('Staff Name');
    const rawMethod = getVal('Payment Method') || 'Cash';
    const rawStatus = getVal('Status') || 'Completed';

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!transactionId) errors.push('Missing Transaction ID');
    if (transactionId && existingSaleIds.has(transactionId.toUpperCase())) {
      errors.push(`Duplicate Transaction ID (${transactionId} already exists)`);
    }
    if (transactionId && seenInFile.has(transactionId.toUpperCase())) {
      errors.push(`Duplicate Transaction ID within file (${transactionId})`);
    }
    if (transactionId) seenInFile.add(transactionId.toUpperCase());

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors.push('Invalid Date (expected YYYY-MM-DD)');
    }

    const matchedProduct = productBySku.get(sku);
    if (!sku) {
      errors.push('Missing Product SKU');
    } else if (!matchedProduct) {
      errors.push(`Unmatched Product SKU: ${sku}`);
    }

    if (!Number.isFinite(quantity) || quantity <= 0 || !Number.isInteger(quantity)) {
      errors.push('Quantity must be a positive whole number');
    }

    if (!Number.isFinite(unitSellingPrice) || unitSellingPrice <= 0) {
      errors.push('Unit Selling Price must be greater than 0');
    }

    if (!Number.isFinite(discount) || discount < 0) {
      errors.push('Discount cannot be negative');
    }

    const status: SaleStatus =
      rawStatus.toLowerCase() === 'cancelled' ? 'Cancelled' : 'Completed';

    if (matchedProduct && status === 'Completed' && Number.isFinite(quantity) && quantity > 0) {
      const alreadyUsed = pendingDeductions.get(matchedProduct.id) ?? 0;
      if (alreadyUsed + quantity > matchedProduct.quantity) {
        errors.push(
          `Insufficient stock for ${matchedProduct.sku} (available: ${matchedProduct.quantity - alreadyUsed}, requested: ${quantity})`
        );
      } else {
        pendingDeductions.set(matchedProduct.id, alreadyUsed + quantity);
      }
    }

    const paymentMethod: PaymentMethod =
      rawMethod === 'POS' || rawMethod === 'Bank transfer' || rawMethod === 'Cash'
        ? rawMethod
        : 'Cash';
    if (rawMethod && !['POS', 'Bank transfer', 'Cash'].includes(rawMethod)) {
      warnings.push(`Unknown payment method "${rawMethod}", defaulting to Cash`);
    }

    const matchedCustomer = customerName
      ? customerByName.get(customerName.toLowerCase())
      : undefined;
    if (customerName && customerName.toLowerCase() !== 'walk-in customer' && !matchedCustomer) {
      warnings.push(`Customer "${customerName}" not found — will import as Walk-in`);
    }

    const matchedStaff = staffName ? staffByName.get(staffName.toLowerCase()) : undefined;
    if (staffName && !matchedStaff) {
      warnings.push(`Staff "${staffName}" not found — will assign to Store Manager`);
    }

    return {
      rowIndex: idx + 1,
      transactionId,
      date,
      sku,
      productName: matchedProduct?.name ?? productName,
      quantity,
      unitSellingPrice,
      discount,
      customerName,
      staffName,
      paymentMethod,
      status,
      errors,
      warnings,
      matchedProduct,
      matchedCustomer,
      matchedStaff,
    };
  });
}

export interface ValidatedInventoryRow {
  rowIndex: number;
  sku: string;
  productName: string;
  category: ProductCategory;
  description: string;
  quantity: number;
  minimumStock: number;
  sellingPrice: number;
  purchaseCost: number;
  supplierName: string;
  isExisting: boolean;
  existingProduct?: Product;
  matchedSupplier?: Supplier;
  errors: string[];
  warnings: string[];
}

const VALID_CATEGORIES: ProductCategory[] = ['Skincare', 'Makeup', 'Haircare', 'Accessories'];

export function validateInventoryImportRows(
  rows: Record<string, unknown>[],
  mapping: Record<string, string>,
  products: Product[],
  suppliers: Supplier[]
): ValidatedInventoryRow[] {
  const productBySku = new Map(products.map((p) => [p.sku.toUpperCase(), p]));
  const supplierByName = new Map(suppliers.map((s) => [s.companyName.toLowerCase(), s]));
  const seenSkus = new Set<string>();

  return rows.map((raw, idx) => {
    const getVal = (col: string) => {
      const mapped = mapping[col] || col;
      return String(raw[mapped] ?? '').trim();
    };

    const sku = getVal('SKU').toUpperCase();
    const productName = getVal('Product Name');
    const rawCat = getVal('Category');
    const description = getVal('Description');
    const quantity = Number(getVal('Quantity'));
    const minimumStock = Number(getVal('Minimum Stock'));
    const sellingPrice = Number(getVal('Selling Price'));
    const purchaseCost = Number(getVal('Purchase Cost'));
    const supplierName = getVal('Supplier Name');

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!sku) errors.push('Missing SKU');
    if (sku && seenSkus.has(sku)) {
      errors.push(`Duplicate SKU within file (${sku})`);
    }
    if (sku) seenSkus.add(sku);

    const existingProduct = productBySku.get(sku);
    if (!productName) errors.push('Missing Product Name');

    const matchedCategory = VALID_CATEGORIES.find(
      (c) => c.toLowerCase() === rawCat.toLowerCase()
    );
    if (!matchedCategory) {
      errors.push(`Invalid Category "${rawCat}" (use Skincare, Makeup, Haircare, or Accessories)`);
    }

    if (!Number.isFinite(quantity) || quantity < 0 || !Number.isInteger(quantity)) {
      errors.push('Quantity must be a non-negative whole number');
    }
    if (!Number.isFinite(minimumStock) || minimumStock < 0 || !Number.isInteger(minimumStock)) {
      errors.push('Minimum Stock must be a non-negative whole number');
    }
    if (!Number.isFinite(sellingPrice) || sellingPrice <= 0) {
      errors.push('Selling Price must be greater than 0');
    }
    if (!Number.isFinite(purchaseCost) || purchaseCost <= 0) {
      errors.push('Purchase Cost must be greater than 0');
    }

    const matchedSupplier = supplierName
      ? supplierByName.get(supplierName.toLowerCase())
      : undefined;
    if (supplierName && !matchedSupplier) {
      warnings.push(`Supplier "${supplierName}" not matched — will assign default supplier`);
    }

    if (existingProduct) {
      warnings.push(
        `Existing SKU: stock will be updated from ${existingProduct.quantity} to ${quantity}`
      );
    }

    return {
      rowIndex: idx + 1,
      sku,
      productName,
      category: matchedCategory ?? 'Skincare',
      description: description || `${productName} beauty product`,
      quantity,
      minimumStock,
      sellingPrice,
      purchaseCost,
      supplierName,
      isExisting: Boolean(existingProduct),
      existingProduct,
      matchedSupplier,
      errors,
      warnings,
    };
  });
}
