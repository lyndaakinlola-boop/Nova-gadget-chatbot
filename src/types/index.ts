export type ProductCategory = 'Skincare' | 'Makeup' | 'Haircare' | 'Accessories';

export type PaymentMethod = 'Cash' | 'POS' | 'Bank transfer';

export type SaleStatus = 'Completed' | 'Cancelled' | 'Refunded' | 'Partially Refunded';
export type SalePaymentStatus = 'Paid' | 'Pending' | 'Refunded' | 'Partially Refunded';

export type PurchaseDeliveryStatus =
  | 'Draft'
  | 'Ordered'
  | 'Partially received'
  | 'Received'
  | 'Cancelled';

export type PurchasePaymentStatus = 'Paid' | 'Unpaid' | 'Partial';

export type StockMovementType =
  | 'Opening stock'
  | 'Sale'
  | 'Restock'
  | 'Purchase received'
  | 'Return'
  | 'Damaged stock'
  | 'Lost stock'
  | 'Manual adjustment'
  | 'Import adjustment';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'On Leave';

export type ExpenseCategory =
  | 'Rent'
  | 'Electricity'
  | 'Internet'
  | 'Logistics'
  | 'Packaging'
  | 'Marketing'
  | 'Cleaning'
  | 'Maintenance'
  | 'Miscellaneous';

export type ReturnStatus = 'Restocked' | 'Damaged' | 'Pending Inspection';

export type CustomerType = 'New' | 'Returning' | 'Regular';

export type DateRangePreset =
  | 'today'
  | 'last_7_days'
  | 'last_30_days'
  | 'this_month'
  | 'last_month'
  | 'all_time'
  | 'custom';

export interface DateRange {
  preset: DateRangePreset;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}

export interface BusinessSettings {
  businessId: string;
  name: string;
  type: string;
  location: string;
  address: string;
  email: string;
  phone: string;
  currency: string;
  status: 'Active' | 'Inactive';
  operatingDays: string;
  openingTime: string;
  closingTime: string;
  monthlySalesTarget: number;
  defaultLowStockThreshold: number;
  lateArrivalThreshold: string;
  autoDeductStockOnSale: boolean;
  dateFormat: 'DD MMM YYYY' | 'YYYY-MM-DD' | 'DD/MM/YYYY';
  description: string;
  logoDataUrl?: string;
  notificationPreferences: {
    lowStock: boolean;
    sales: boolean;
    purchases: boolean;
    payroll: boolean;
    soundEnabled: boolean;
  };
}

export interface Supplier {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  categories: ProductCategory[];
  paymentTerms: '30 days' | '14 days' | 'Cash';
  status: 'Active' | 'Archived';
  registrationDate: string;
  outstandingBalance: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  description: string;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
  minimumStock: number;
  supplierId: string;
  status: 'Active' | 'Archived';
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  registrationDate: string;
  customerType: CustomerType;
  status: 'Active' | 'Archived';
}

export interface Staff {
  id: string;
  fullName: string;
  role: string;
  department: string;
  employmentDate: string;
  basicSalary: number;
  allowances: number;
  status: 'Active' | 'On Leave' | 'Archived';
  email: string;
  phone?: string;
}

export interface SaleItem {
  productId: string;
  sku: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  discount: number;
  lineTotal: number;
}

export interface Sale {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO string
  customerId?: string;
  staffId: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: SalePaymentStatus;
  status: SaleStatus;
  notes?: string;
}

export interface PurchaseOrderItem {
  productId: string;
  sku: string;
  productName: string;
  orderedQty: number;
  receivedQty: number;
  unitCost: number;
  lineTotal: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  orderDate: string;
  expectedDeliveryDate: string;
  receivedDate?: string;
  items: PurchaseOrderItem[];
  totalAmount: number;
  paymentStatus: PurchasePaymentStatus;
  deliveryStatus: PurchaseDeliveryStatus;
  notes?: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  sku: string;
  productName: string;
  movementType: StockMovementType;
  quantityChange: number; // positive for increase, negative for decrease
  previousStock: number;
  newStock: number;
  date: string;
  relatedId?: string;
  supplierId?: string;
  reason: string;
  staffId?: string;
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  clockIn: string; // HH:mm or '-'
  clockOut: string; // HH:mm or '-'
  status: AttendanceStatus;
  latenessReason?: string;
  notes?: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  payrollMonth: string; // YYYY-MM
  basicSalary: number;
  allowances: number;
  bonus: number;
  deductions: number;
  grossPay: number;
  netPay: number;
  paymentStatus: 'Paid' | 'Unpaid';
  paymentDate?: string;
  notes?: string;
}

export interface Expense {
  id: string;
  description: string;
  category: ExpenseCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Pending';
  notes?: string;
}

export interface ProductReturn {
  id: string;
  originalSaleId: string;
  customerId?: string;
  productId: string;
  quantityReturned: number;
  reason: string;
  refundAmount: number;
  returnDate: string;
  returnStatus: ReturnStatus;
}

export type NotificationType =
  | 'low_stock'
  | 'out_of_stock'
  | 'sale'
  | 'purchase'
  | 'payroll'
  | 'target'
  | 'system';

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  date: string;
  read: boolean;
  link?: string;
  productId?: string;
  sku?: string;
  currentStock?: number;
  minimumStock?: number;
  isDirectorAlert?: boolean;
}

export type ActivityCategory =
  | 'sale'
  | 'inventory'
  | 'customer'
  | 'supplier'
  | 'purchase'
  | 'staff'
  | 'attendance'
  | 'payroll'
  | 'expense'
  | 'return'
  | 'import'
  | 'settings';

export interface ActivityLog {
  id: string;
  action: string;
  description: string;
  category: ActivityCategory;
  staffName: string;
  date: string;
  relatedId?: string;
}

export interface ImportHistoryRecord {
  id: string;
  filename: string;
  importType: 'Sales' | 'Inventory';
  date: string;
  totalRows: number;
  successfulRows: number;
  failedRows: number;
  status: 'Completed' | 'Partial' | 'Failed';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  description?: string;
}
