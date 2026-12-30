import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  ActivityCategory,
  ActivityLog,
  AppNotification,
  AttendanceRecord,
  BusinessSettings,
  Customer,
  DateRange,
  Expense,
  ImportHistoryRecord,
  PayrollRecord,
  Product,
  ProductReturn,
  PurchaseOrder,
  Sale,
  SaleItem,
  Staff,
  StockMovement,
  StockMovementType,
  Supplier,
  ToastMessage,
} from '../types';
import {
  deleteRecord,
  loadAllBusinessData,
  putManyRecords,
  putRecord,
  resetDemoDatabase,
} from '../services/database/db';
import {
  BUSINESS_CURRENT_DATE,
  generateNextId,
  getDateRangeFromPreset,
} from '../utils/formatters';
import { calculatePayrollPay } from '../services/calculations/businessCalculations';
import type { ValidatedInventoryRow, ValidatedSalesRow } from '../services/imports/importService';
import { INITIAL_BUSINESS_SETTINGS } from '../data/initialBusiness';
import { playNotificationSound } from '../utils/notificationSound';

interface BusinessContextValue {
  loading: boolean;
  error: string | null;
  settings: BusinessSettings;
  products: Product[];
  customers: Customer[];
  suppliers: Supplier[];
  sales: Sale[];
  purchases: PurchaseOrder[];
  stockMovements: StockMovement[];
  staff: Staff[];
  attendance: AttendanceRecord[];
  payroll: PayrollRecord[];
  expenses: Expense[];
  returns: ProductReturn[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
  importHistory: ImportHistoryRecord[];
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  toasts: ToastMessage[];
  lastNotificationAt: number;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Actions
  recordSale: (input: {
    date: string;
    customerId?: string;
    staffId: string;
    items: Array<{ productId: string; quantity: number; unitPrice: number }>;
    discount: number;
    paymentMethod: Sale['paymentMethod'];
    notes?: string;
  }) => Promise<Sale>;
  cancelSale: (saleId: string) => Promise<void>;

  addProduct: (input: Omit<Product, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => Promise<Product>;
  updateProduct: (product: Product) => Promise<void>;
  restockProduct: (input: {
    productId: string;
    quantity: number;
    unitCost: number;
    supplierId: string;
    date: string;
    reference?: string;
    notes?: string;
  }) => Promise<void>;
  adjustStock: (input: {
    productId: string;
    newQuantity: number;
    movementType: Extract<StockMovementType, 'Damaged stock' | 'Lost stock' | 'Manual adjustment'>;
    reason: string;
  }) => Promise<void>;
  deleteOrArchiveProduct: (productId: string) => Promise<'deleted' | 'archived'>;

  addCustomer: (input: Omit<Customer, 'id' | 'status'>) => Promise<Customer>;
  updateCustomer: (customer: Customer) => Promise<void>;
  deleteOrArchiveCustomer: (customerId: string) => Promise<'deleted' | 'archived'>;

  addSupplier: (input: Omit<Supplier, 'id' | 'status'>) => Promise<Supplier>;
  updateSupplier: (supplier: Supplier) => Promise<void>;
  archiveSupplier: (supplierId: string) => Promise<void>;

  createPurchaseOrder: (input: Omit<PurchaseOrder, 'id'>) => Promise<PurchaseOrder>;
  updatePurchaseOrder: (po: PurchaseOrder) => Promise<void>;
  markPurchaseOrdered: (poId: string) => Promise<void>;
  receivePurchaseOrder: (
    poId: string,
    receivedItems: Array<{ productId: string; receiveQty: number }>,
    receivedDate: string
  ) => Promise<void>;
  cancelPurchaseOrder: (poId: string) => Promise<void>;

  addStaff: (input: Omit<Staff, 'id'>) => Promise<Staff>;
  updateStaff: (staffMember: Staff) => Promise<void>;
  archiveStaff: (staffId: string) => Promise<void>;

  recordAttendance: (input: Omit<AttendanceRecord, 'id'>) => Promise<AttendanceRecord>;
  clockInStaff: (input: {
    employeeId: string;
    date: string;
    clockInTime: string;
    latenessReason?: string;
    notes?: string;
  }) => Promise<AttendanceRecord>;
  clockOutStaff: (input: {
    employeeId: string;
    date: string;
    clockOutTime: string;
  }) => Promise<AttendanceRecord>;
  updateAttendance: (record: AttendanceRecord) => Promise<void>;
  deleteAttendance: (id: string) => Promise<void>;

  processPayroll: (input: {
    employeeId: string;
    payrollMonth: string;
    basicSalary: number;
    allowances: number;
    bonus: number;
    deductions: number;
    notes?: string;
  }) => Promise<PayrollRecord>;
  updatePayroll: (record: PayrollRecord) => Promise<void>;
  markPayrollPaid: (payrollId: string, paymentDate: string) => Promise<void>;
  markPayrollUnpaid: (payrollId: string) => Promise<void>;

  addExpense: (input: Omit<Expense, 'id'>) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;

  recordReturn: (input: Omit<ProductReturn, 'id'>) => Promise<ProductReturn>;

  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  updateSettings: (settings: BusinessSettings) => Promise<void>;
  importSalesRows: (filename: string, validRows: ValidatedSalesRow[]) => Promise<number>;
  importInventoryRows: (filename: string, validRows: ValidatedInventoryRow[]) => Promise<number>;
  resetDemoData: () => Promise<void>;
}

const BusinessContext = createContext<BusinessContextValue | null>(null);

export function BusinessProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<BusinessSettings>(INITIAL_BUSINESS_SETTINGS);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [purchases, setPurchases] = useState<PurchaseOrder[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [payroll, setPayroll] = useState<PayrollRecord[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [returns, setReturns] = useState<ProductReturn[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [importHistory, setImportHistory] = useState<ImportHistoryRecord[]>([]);
  const [dateRange, setDateRange] = useState<DateRange>(() =>
    getDateRangeFromPreset('last_30_days', BUSINESS_CURRENT_DATE)
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [lastNotificationAt, setLastNotificationAt] = useState<number>(0);

  const addToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      if (toast.type === 'success') {
        playNotificationSound(settings.notificationPreferences?.soundEnabled ?? true);
      }
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    [settings.notificationPreferences?.soundEnabled]
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshData = useCallback(async () => {
    try {
      const data = await loadAllBusinessData();
      setSettings(data.settings);
      setProducts(data.products);
      setCustomers(data.customers);
      setSuppliers(data.suppliers);
      setSales(data.sales);
      setPurchases(data.purchases);
      setStockMovements(data.stockMovements);
      setStaff(data.staff);
      setAttendance(data.attendance);
      setPayroll(data.payroll);
      setExpenses(data.expenses);
      setReturns(data.returns);
      setNotifications(data.notifications);
      setActivityLogs(data.activityLogs);
      setImportHistory(data.importHistory);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load business database');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const appendActivity = useCallback(
    async (
      action: string,
      description: string,
      category: ActivityCategory,
      staffName = 'Store Manager',
      relatedId?: string
    ) => {
      const log: ActivityLog = {
        id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        action,
        description,
        category,
        staffName,
        date: `${BUSINESS_CURRENT_DATE}T${new Date().toTimeString().slice(0, 8)}`,
        relatedId,
      };
      await putRecord('activityLogs', log);
      setActivityLogs((prev) => [log, ...prev]);
    },
    []
  );

  const maybeCreateStockNotification = useCallback(
    async (prod: Product) => {
      if (settings.notificationPreferences?.lowStock === false) return;

      const timestamp = `${BUSINESS_CURRENT_DATE}T${new Date().toTimeString().slice(0, 8)}`;

      if (prod.quantity === 0) {
        const alreadyExists = notifications.some(
          (n) =>
            !n.read &&
            n.productId === prod.id &&
            n.type === 'out_of_stock' &&
            n.currentStock === 0
        );
        if (alreadyExists) return;

        const notif: AppNotification = {
          id: `NOTIF-${Date.now()}-${prod.sku}`,
          title: `Out of Stock: ${prod.name}`,
          message: `Out of Stock: ${prod.name} (${prod.sku}) is currently unavailable. Minimum stock level is ${prod.minimumStock}.`,
          type: 'out_of_stock',
          date: timestamp,
          read: false,
          link: `/inventory?search=${encodeURIComponent(prod.sku)}`,
          productId: prod.id,
          sku: prod.sku,
          currentStock: prod.quantity,
          minimumStock: prod.minimumStock,
          isDirectorAlert: true,
        };
        await putRecord('notifications', notif);
        setNotifications((prev) => [notif, ...prev]);
        setLastNotificationAt(Date.now());
      } else if (prod.quantity <= prod.minimumStock) {
        const alreadyExists = notifications.some(
          (n) =>
            !n.read &&
            n.productId === prod.id &&
            n.type === 'low_stock' &&
            n.currentStock === prod.quantity
        );
        if (alreadyExists) return;

        const notif: AppNotification = {
          id: `NOTIF-${Date.now()}-${prod.sku}`,
          title: `Low Stock Alert: ${prod.name}`,
          message: `Low Stock Alert: ${prod.name} (${prod.sku}) has ${prod.quantity} units remaining. Minimum stock level is ${prod.minimumStock}.`,
          type: 'low_stock',
          date: timestamp,
          read: false,
          link: `/inventory?search=${encodeURIComponent(prod.sku)}`,
          productId: prod.id,
          sku: prod.sku,
          currentStock: prod.quantity,
          minimumStock: prod.minimumStock,
          isDirectorAlert: true,
        };
        await putRecord('notifications', notif);
        setNotifications((prev) => [notif, ...prev]);
        setLastNotificationAt(Date.now());
      }
    },
    [notifications, settings.notificationPreferences?.lowStock]
  );

  const recordSale: BusinessContextValue['recordSale'] = async (input) => {
    if (input.items.length === 0) {
      throw new Error('Please add at least one product to the sale.');
    }

    const productMap = new Map(products.map((p) => [p.id, p]));
    const updatedProducts: Product[] = [];
    const newMovements: StockMovement[] = [];
    const saleItems: SaleItem[] = [];

    // Validate stock availability before mutating anything
    for (const reqItem of input.items) {
      const prod = productMap.get(reqItem.productId);
      if (!prod) throw new Error(`Selected product was not found.`);
      if (reqItem.quantity <= 0) throw new Error(`Quantity for ${prod.name} must be at least 1.`);
      if (settings.autoDeductStockOnSale && reqItem.quantity > prod.quantity) {
        throw new Error(
          `Insufficient stock for ${prod.name}. Available: ${prod.quantity}, Requested: ${reqItem.quantity}.`
        );
      }
    }

    const saleId = generateNextId('SAL', sales.map((s) => s.id), 4);
    let movCounter = stockMovements.length + 1;

    for (const reqItem of input.items) {
      const prod = productMap.get(reqItem.productId)!;
      const lineTotal = reqItem.quantity * reqItem.unitPrice;
      saleItems.push({
        productId: prod.id,
        sku: prod.sku,
        productName: prod.name,
        quantity: reqItem.quantity,
        unitPrice: reqItem.unitPrice,
        costPrice: prod.costPrice,
        discount: 0,
        lineTotal,
      });

      if (settings.autoDeductStockOnSale) {
        const newQty = prod.quantity - reqItem.quantity;
        const updatedProd: Product = {
          ...prod,
          quantity: newQty,
          updatedAt: input.date,
        };
        updatedProducts.push(updatedProd);
        productMap.set(prod.id, updatedProd);

        newMovements.push({
          id: `MOV-${String(movCounter++).padStart(4, '0')}-${Date.now().toString().slice(-3)}`,
          productId: prod.id,
          sku: prod.sku,
          productName: prod.name,
          movementType: 'Sale',
          quantityChange: -reqItem.quantity,
          previousStock: prod.quantity,
          newStock: newQty,
          date: input.date,
          relatedId: saleId,
          reason: `Sold in ${saleId}`,
          staffId: input.staffId,
        });
      }
    }

    const subtotal = saleItems.reduce((s, i) => s + i.lineTotal, 0);
    const total = Math.max(0, subtotal - input.discount);
    const sale: Sale = {
      id: saleId,
      date: input.date,
      timestamp: `${input.date}T${new Date().toTimeString().slice(0, 8)}`,
      customerId: input.customerId || undefined,
      staffId: input.staffId,
      items: saleItems,
      subtotal,
      discount: input.discount,
      total,
      paymentMethod: input.paymentMethod,
      paymentStatus: 'Paid',
      status: 'Completed',
      notes: input.notes,
    };

    await putRecord('sales', sale);
    if (updatedProducts.length > 0) await putManyRecords('products', updatedProducts);
    if (newMovements.length > 0) await putManyRecords('stockMovements', newMovements);

    setSales((prev) => [sale, ...prev]);
    if (updatedProducts.length > 0) {
      const updMap = new Map(updatedProducts.map((p) => [p.id, p]));
      setProducts((prev) => prev.map((p) => updMap.get(p.id) ?? p));
      for (const up of updatedProducts) {
        await maybeCreateStockNotification(up);
      }
    }
    if (newMovements.length > 0) {
      setStockMovements((prev) => [...newMovements, ...prev]);
    }

    const staffName = staff.find((s) => s.id === input.staffId)?.fullName ?? 'Staff';
    await appendActivity(
      'Sale recorded',
      `Recorded ${saleId} for ₦${total.toLocaleString('en-NG')}`,
      'sale',
      staffName,
      saleId
    );
    return sale;
  };

  const cancelSale: BusinessContextValue['cancelSale'] = async (saleId) => {
    const sale = sales.find((s) => s.id === saleId);
    if (!sale) throw new Error('Sale not found.');
    if (sale.status === 'Cancelled') throw new Error('Sale is already cancelled.');

    const updatedSale: Sale = {
      ...sale,
      status: 'Cancelled',
      paymentStatus: 'Refunded',
    };

    // Reverse stock for unreturned quantities
    const productMap = new Map(products.map((p) => [p.id, p]));
    const updatedProducts: Product[] = [];
    const reversalMovements: StockMovement[] = [];

    for (const item of sale.items) {
      const alreadyReturned = returns
        .filter((r) => r.originalSaleId === sale.id && r.productId === item.productId && r.returnStatus === 'Restocked')
        .reduce((sum, r) => sum + r.quantityReturned, 0);
      const qtyToRestore = Math.max(0, item.quantity - alreadyReturned);
      const prod = productMap.get(item.productId);
      if (prod && qtyToRestore > 0) {
        const newQty = prod.quantity + qtyToRestore;
        const updatedProd: Product = { ...prod, quantity: newQty, updatedAt: BUSINESS_CURRENT_DATE };
        updatedProducts.push(updatedProd);
        reversalMovements.push({
          id: `MOV-REV-${Date.now()}-${prod.sku}`,
          productId: prod.id,
          sku: prod.sku,
          productName: prod.name,
          movementType: 'Manual adjustment',
          quantityChange: qtyToRestore,
          previousStock: prod.quantity,
          newStock: newQty,
          date: BUSINESS_CURRENT_DATE,
          relatedId: sale.id,
          reason: `Reversal for cancelled sale ${sale.id}`,
          staffId: sale.staffId,
        });
      }
    }

    await putRecord('sales', updatedSale);
    if (updatedProducts.length > 0) await putManyRecords('products', updatedProducts);
    if (reversalMovements.length > 0) await putManyRecords('stockMovements', reversalMovements);

    setSales((prev) => prev.map((s) => (s.id === saleId ? updatedSale : s)));
    if (updatedProducts.length > 0) {
      const updMap = new Map(updatedProducts.map((p) => [p.id, p]));
      setProducts((prev) => prev.map((p) => updMap.get(p.id) ?? p));
    }
    if (reversalMovements.length > 0) {
      setStockMovements((prev) => [...reversalMovements, ...prev]);
    }
    await appendActivity(
      'Sale cancelled',
      `Cancelled ${sale.id} and reversed stock deductions`,
      'sale',
      'Store Manager',
      sale.id
    );
  };

  const addProduct: BusinessContextValue['addProduct'] = async (input) => {
    const duplicate = products.find((p) => p.sku.toLowerCase() === input.sku.trim().toLowerCase());
    if (duplicate) {
      throw new Error(`SKU "${input.sku}" already exists (${duplicate.name}).`);
    }
    const id = generateNextId('PRD', products.map((p) => p.id), 3);
    const product: Product = {
      ...input,
      id,
      sku: input.sku.trim().toUpperCase(),
      status: 'Active',
      createdAt: BUSINESS_CURRENT_DATE,
      updatedAt: BUSINESS_CURRENT_DATE,
    };
    await putRecord('products', product);
    setProducts((prev) => [product, ...prev]);

    if (product.quantity > 0) {
      const mov: StockMovement = {
        id: `MOV-OPEN-${Date.now()}-${product.sku}`,
        productId: product.id,
        sku: product.sku,
        productName: product.name,
        movementType: 'Opening stock',
        quantityChange: product.quantity,
        previousStock: 0,
        newStock: product.quantity,
        date: BUSINESS_CURRENT_DATE,
        reason: 'Initial product opening stock',
        staffId: 'EMP-004',
      };
      await putRecord('stockMovements', mov);
      setStockMovements((prev) => [mov, ...prev]);
    }

    await appendActivity('Product added', `Added ${product.name} (${product.sku})`, 'inventory', 'Miriam Bello', product.id);
    return product;
  };

  const updateProduct: BusinessContextValue['updateProduct'] = async (product) => {
    const duplicate = products.find(
      (p) => p.id !== product.id && p.sku.toLowerCase() === product.sku.trim().toLowerCase()
    );
    if (duplicate) {
      throw new Error(`SKU "${product.sku}" is already used by ${duplicate.name}.`);
    }
    const updated = { ...product, sku: product.sku.trim().toUpperCase(), updatedAt: BUSINESS_CURRENT_DATE };
    await putRecord('products', updated);
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    await appendActivity('Product updated', `Updated ${updated.name} (${updated.sku})`, 'inventory', 'Miriam Bello', updated.id);
  };

  const restockProduct: BusinessContextValue['restockProduct'] = async (input) => {
    const prod = products.find((p) => p.id === input.productId);
    if (!prod) throw new Error('Product not found.');
    if (input.quantity <= 0) throw new Error('Restock quantity must be positive.');

    const newQty = prod.quantity + input.quantity;
    const updated: Product = {
      ...prod,
      quantity: newQty,
      costPrice: input.unitCost > 0 ? input.unitCost : prod.costPrice,
      supplierId: input.supplierId || prod.supplierId,
      updatedAt: input.date,
    };
    const mov: StockMovement = {
      id: `MOV-RST-${Date.now()}-${prod.sku}`,
      productId: prod.id,
      sku: prod.sku,
      productName: prod.name,
      movementType: 'Restock',
      quantityChange: input.quantity,
      previousStock: prod.quantity,
      newStock: newQty,
      date: input.date,
      relatedId: input.reference,
      supplierId: input.supplierId || prod.supplierId,
      reason: input.notes || 'Manual product restock',
      staffId: 'EMP-004',
    };

    await putRecord('products', updated);
    await putRecord('stockMovements', mov);
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setStockMovements((prev) => [mov, ...prev]);
    await appendActivity('Product restocked', `Restocked ${input.quantity} × ${prod.name}`, 'inventory', 'Miriam Bello', prod.id);
  };

  const adjustStock: BusinessContextValue['adjustStock'] = async (input) => {
    const prod = products.find((p) => p.id === input.productId);
    if (!prod) throw new Error('Product not found.');
    if (input.newQuantity < 0) throw new Error('Stock quantity cannot be negative.');
    const diff = input.newQuantity - prod.quantity;
    if (diff === 0) return;

    const updated: Product = {
      ...prod,
      quantity: input.newQuantity,
      updatedAt: BUSINESS_CURRENT_DATE,
    };
    const mov: StockMovement = {
      id: `MOV-ADJ-${Date.now()}-${prod.sku}`,
      productId: prod.id,
      sku: prod.sku,
      productName: prod.name,
      movementType: input.movementType,
      quantityChange: diff,
      previousStock: prod.quantity,
      newStock: input.newQuantity,
      date: BUSINESS_CURRENT_DATE,
      reason: input.reason,
      staffId: 'EMP-004',
    };

    await putRecord('products', updated);
    await putRecord('stockMovements', mov);
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setStockMovements((prev) => [mov, ...prev]);
    await maybeCreateStockNotification(updated);
    await appendActivity(
      'Inventory adjusted',
      `${input.movementType} for ${prod.name}: ${prod.quantity} → ${input.newQuantity}`,
      'inventory',
      'Miriam Bello',
      prod.id
    );
  };

  const deleteOrArchiveProduct: BusinessContextValue['deleteOrArchiveProduct'] = async (productId) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) throw new Error('Product not found.');
    const hasHistory =
      sales.some((s) => s.items.some((i) => i.productId === productId)) ||
      purchases.some((po) => po.items.some((i) => i.productId === productId));

    if (hasHistory) {
      const archived: Product = { ...prod, status: 'Archived', updatedAt: BUSINESS_CURRENT_DATE };
      await putRecord('products', archived);
      setProducts((prev) => prev.map((p) => (p.id === productId ? archived : p)));
      await appendActivity('Product archived', `Archived ${prod.name} (preserved sales history)`, 'inventory', 'Miriam Bello', prod.id);
      return 'archived';
    } else {
      await deleteRecord('products', productId);
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      await appendActivity('Product deleted', `Deleted ${prod.name}`, 'inventory', 'Miriam Bello', prod.id);
      return 'deleted';
    }
  };

  const addCustomer: BusinessContextValue['addCustomer'] = async (input) => {
    const id = generateNextId('CUS', customers.map((c) => c.id), 3);
    const customer: Customer = { ...input, id, status: 'Active' };
    await putRecord('customers', customer);
    setCustomers((prev) => [customer, ...prev]);
    await appendActivity('Customer registered', `Registered customer ${customer.fullName}`, 'customer', 'Store Manager', customer.id);
    return customer;
  };

  const updateCustomer: BusinessContextValue['updateCustomer'] = async (customer) => {
    await putRecord('customers', customer);
    setCustomers((prev) => prev.map((c) => (c.id === customer.id ? customer : c)));
  };

  const deleteOrArchiveCustomer: BusinessContextValue['deleteOrArchiveCustomer'] = async (customerId) => {
    const cust = customers.find((c) => c.id === customerId);
    if (!cust) throw new Error('Customer not found.');
    const hasSales = sales.some((s) => s.customerId === customerId);
    if (hasSales) {
      const archived: Customer = { ...cust, status: 'Archived' };
      await putRecord('customers', archived);
      setCustomers((prev) => prev.map((c) => (c.id === customerId ? archived : c)));
      return 'archived';
    } else {
      await deleteRecord('customers', customerId);
      setCustomers((prev) => prev.filter((c) => c.id !== customerId));
      return 'deleted';
    }
  };

  const addSupplier: BusinessContextValue['addSupplier'] = async (input) => {
    const id = generateNextId('SUP', suppliers.map((s) => s.id), 3);
    const supplier: Supplier = { ...input, id, status: 'Active' };
    await putRecord('suppliers', supplier);
    setSuppliers((prev) => [supplier, ...prev]);
    await appendActivity('Supplier added', `Added supplier ${supplier.companyName}`, 'supplier', 'Store Manager', supplier.id);
    return supplier;
  };

  const updateSupplier: BusinessContextValue['updateSupplier'] = async (supplier) => {
    await putRecord('suppliers', supplier);
    setSuppliers((prev) => prev.map((s) => (s.id === supplier.id ? supplier : s)));
  };

  const archiveSupplier: BusinessContextValue['archiveSupplier'] = async (supplierId) => {
    const sup = suppliers.find((s) => s.id === supplierId);
    if (!sup) return;
    const updated: Supplier = { ...sup, status: 'Archived' };
    await putRecord('suppliers', updated);
    setSuppliers((prev) => prev.map((s) => (s.id === supplierId ? updated : s)));
  };

  const createPurchaseOrder: BusinessContextValue['createPurchaseOrder'] = async (input) => {
    const id = generateNextId('PO', purchases.map((p) => p.id), 3);
    const po: PurchaseOrder = { ...input, id };
    await putRecord('purchases', po);
    setPurchases((prev) => [po, ...prev]);
    await appendActivity('Purchase order created', `Created ${id}`, 'purchase', 'Miriam Bello', id);
    return po;
  };

  const updatePurchaseOrder: BusinessContextValue['updatePurchaseOrder'] = async (po) => {
    await putRecord('purchases', po);
    setPurchases((prev) => prev.map((p) => (p.id === po.id ? po : p)));
  };

  const markPurchaseOrdered: BusinessContextValue['markPurchaseOrdered'] = async (poId) => {
    const po = purchases.find((p) => p.id === poId);
    if (!po) return;
    const updated: PurchaseOrder = { ...po, deliveryStatus: 'Ordered' };
    await putRecord('purchases', updated);
    setPurchases((prev) => prev.map((p) => (p.id === poId ? updated : p)));
    await appendActivity('Purchase order placed', `Marked ${poId} as Ordered`, 'purchase', 'Miriam Bello', poId);
  };

  const receivePurchaseOrder: BusinessContextValue['receivePurchaseOrder'] = async (
    poId,
    receivedItems,
    receivedDate
  ) => {
    const po = purchases.find((p) => p.id === poId);
    if (!po) throw new Error('Purchase order not found.');
    if (po.deliveryStatus === 'Received' || po.deliveryStatus === 'Cancelled') {
      throw new Error(`Purchase order ${poId} cannot receive further items.`);
    }

    const receiveMap = new Map(receivedItems.map((r) => [r.productId, r.receiveQty]));
    const productMap = new Map(products.map((p) => [p.id, p]));
    const updatedProducts: Product[] = [];
    const newMovements: StockMovement[] = [];
    let totalReceivedNow = 0;

    const updatedItems = po.items.map((item) => {
      const qtyNow = receiveMap.get(item.productId) ?? 0;
      const remaining = item.orderedQty - item.receivedQty;
      if (qtyNow < 0 || qtyNow > remaining) {
        throw new Error(
          `Invalid receive quantity for ${item.productName}. Remaining to receive: ${remaining}.`
        );
      }
      if (qtyNow > 0) {
        totalReceivedNow += qtyNow;
        const prod = productMap.get(item.productId);
        if (prod) {
          const newQty = prod.quantity + qtyNow;
          const updatedProd: Product = { ...prod, quantity: newQty, updatedAt: receivedDate };
          updatedProducts.push(updatedProd);
          newMovements.push({
            id: `MOV-PO-${Date.now()}-${prod.sku}`,
            productId: prod.id,
            sku: prod.sku,
            productName: prod.name,
            movementType: 'Purchase received',
            quantityChange: qtyNow,
            previousStock: prod.quantity,
            newStock: newQty,
            date: receivedDate,
            relatedId: po.id,
            supplierId: po.supplierId,
            reason: `Received from purchase order ${po.id}`,
            staffId: 'EMP-004',
          });
        }
      }
      return {
        ...item,
        receivedQty: item.receivedQty + qtyNow,
      };
    });

    if (totalReceivedNow === 0) {
      throw new Error('Please enter at least 1 unit to receive.');
    }

    const allReceived = updatedItems.every((i) => i.receivedQty >= i.orderedQty);
    const updatedPO: PurchaseOrder = {
      ...po,
      items: updatedItems,
      receivedDate,
      deliveryStatus: allReceived ? 'Received' : 'Partially received',
    };

    await putRecord('purchases', updatedPO);
    if (updatedProducts.length > 0) await putManyRecords('products', updatedProducts);
    if (newMovements.length > 0) await putManyRecords('stockMovements', newMovements);

    setPurchases((prev) => prev.map((p) => (p.id === poId ? updatedPO : p)));
    if (updatedProducts.length > 0) {
      const updMap = new Map(updatedProducts.map((p) => [p.id, p]));
      setProducts((prev) => prev.map((p) => updMap.get(p.id) ?? p));
    }
    if (newMovements.length > 0) {
      setStockMovements((prev) => [...newMovements, ...prev]);
    }
    if (settings.notificationPreferences?.purchases !== false) {
      const notif: AppNotification = {
        id: `NOTIF-PO-${Date.now()}`,
        title: `Stock Received: ${po.id}`,
        message: `Received ${totalReceivedNow} units into inventory from purchase order ${po.id}.`,
        type: 'purchase',
        date: `${receivedDate}T${new Date().toTimeString().slice(0, 8)}`,
        read: false,
        link: '/inventory',
      };
      await putRecord('notifications', notif);
      setNotifications((prev) => [notif, ...prev]);
      setLastNotificationAt(Date.now());
    }
    await appendActivity(
      'Purchase order received',
      `Received ${totalReceivedNow} units under ${po.id} (${updatedPO.deliveryStatus})`,
      'purchase',
      'Miriam Bello',
      po.id
    );
  };

  const cancelPurchaseOrder: BusinessContextValue['cancelPurchaseOrder'] = async (poId) => {
    const po = purchases.find((p) => p.id === poId);
    if (!po) return;
    if (po.deliveryStatus === 'Received' || po.deliveryStatus === 'Partially received') {
      throw new Error('Cannot cancel a purchase order that has already received goods.');
    }
    const updated: PurchaseOrder = { ...po, deliveryStatus: 'Cancelled' };
    await putRecord('purchases', updated);
    setPurchases((prev) => prev.map((p) => (p.id === poId ? updated : p)));
    await appendActivity('Purchase order cancelled', `Cancelled ${poId}`, 'purchase', 'Miriam Bello', poId);
  };

  const addStaff: BusinessContextValue['addStaff'] = async (input) => {
    const id = generateNextId('EMP', staff.map((s) => s.id), 3);
    const member: Staff = { ...input, id };
    await putRecord('staff', member);
    setStaff((prev) => [...prev, member]);
    await appendActivity('Staff added', `Added ${member.fullName} (${member.role})`, 'staff', 'Sarah Johnson', id);
    return member;
  };

  const updateStaff: BusinessContextValue['updateStaff'] = async (member) => {
    await putRecord('staff', member);
    setStaff((prev) => prev.map((s) => (s.id === member.id ? member : s)));
  };

  const archiveStaff: BusinessContextValue['archiveStaff'] = async (staffId) => {
    const member = staff.find((s) => s.id === staffId);
    if (!member) return;
    const updated: Staff = { ...member, status: 'Archived' };
    await putRecord('staff', updated);
    setStaff((prev) => prev.map((s) => (s.id === staffId ? updated : s)));
  };

  const recordAttendance: BusinessContextValue['recordAttendance'] = async (input) => {
    const duplicate = attendance.find(
      (a) => a.employeeId === input.employeeId && a.date === input.date
    );
    if (duplicate) {
      throw new Error('Attendance has already been recorded for this employee on that date.');
    }
    const id = generateNextId('ATT', attendance.map((a) => a.id), 4);
    const record: AttendanceRecord = { ...input, id };
    await putRecord('attendance', record);
    setAttendance((prev) => [record, ...prev]);
    await appendActivity('Attendance recorded', `Recorded ${input.status} for ${input.employeeId} on ${input.date}`, 'attendance', 'Sarah Johnson', id);
    return record;
  };

  const clockInStaff: BusinessContextValue['clockInStaff'] = async (input) => {
    const existing = attendance.find(
      (a) => a.employeeId === input.employeeId && a.date === input.date
    );
    if (existing) {
      throw new Error('This employee has already clocked in for this workday.');
    }
    const isLate = input.clockInTime > settings.lateArrivalThreshold;
    if (isLate && !input.latenessReason?.trim()) {
      throw new Error('Please provide a reason for late arrival.');
    }
    const id = generateNextId('ATT', attendance.map((a) => a.id), 4);
    const record: AttendanceRecord = {
      id,
      employeeId: input.employeeId,
      date: input.date,
      clockIn: input.clockInTime,
      clockOut: '-',
      status: isLate ? 'Late' : 'Present',
      latenessReason: isLate ? input.latenessReason?.trim() : undefined,
      notes: input.notes?.trim() || undefined,
    };
    await putRecord('attendance', record);
    setAttendance((prev) => [record, ...prev]);
    const empName = staff.find((s) => s.id === input.employeeId)?.fullName ?? input.employeeId;
    await appendActivity(
      'Staff clocked in',
      `${empName} clocked in at ${input.clockInTime} (${record.status})`,
      'attendance',
      empName,
      id
    );
    return record;
  };

  const clockOutStaff: BusinessContextValue['clockOutStaff'] = async (input) => {
    const existing = attendance.find(
      (a) => a.employeeId === input.employeeId && a.date === input.date
    );
    if (!existing || existing.clockIn === '-' || existing.status === 'Absent' || existing.status === 'On Leave') {
      throw new Error('Cannot clock out: no valid clock-in record found for this date.');
    }
    if (existing.clockOut !== '-') {
      throw new Error(`Employee already clocked out at ${existing.clockOut}.`);
    }
    if (input.clockOutTime <= existing.clockIn) {
      throw new Error(`Clock-out time (${input.clockOutTime}) must be after clock-in time (${existing.clockIn}).`);
    }
    const updated: AttendanceRecord = {
      ...existing,
      clockOut: input.clockOutTime,
    };
    await putRecord('attendance', updated);
    setAttendance((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    const empName = staff.find((s) => s.id === input.employeeId)?.fullName ?? input.employeeId;
    await appendActivity(
      'Staff clocked out',
      `${empName} clocked out at ${input.clockOutTime}`,
      'attendance',
      empName,
      updated.id
    );
    return updated;
  };

  const updateAttendance: BusinessContextValue['updateAttendance'] = async (record) => {
    await putRecord('attendance', record);
    setAttendance((prev) => prev.map((a) => (a.id === record.id ? record : a)));
    const empName = staff.find((s) => s.id === record.employeeId)?.fullName ?? record.employeeId;
    await appendActivity(
      'Attendance corrected',
      `Updated attendance ${record.id} for ${empName} (${record.status})`,
      'attendance',
      'Store Manager',
      record.id
    );
  };

  const deleteAttendance: BusinessContextValue['deleteAttendance'] = async (id) => {
    await deleteRecord('attendance', id);
    setAttendance((prev) => prev.filter((a) => a.id !== id));
  };

  const processPayroll: BusinessContextValue['processPayroll'] = async (input) => {
    const duplicate = payroll.find(
      (p) => p.employeeId === input.employeeId && p.payrollMonth === input.payrollMonth
    );
    if (duplicate) {
      throw new Error(`Payroll for ${input.payrollMonth} already exists for this employee.`);
    }
    const { grossPay, netPay } = calculatePayrollPay(input);
    const id = generateNextId('PAY', payroll.map((p) => p.id), 4);
    const record: PayrollRecord = {
      id,
      employeeId: input.employeeId,
      payrollMonth: input.payrollMonth,
      basicSalary: input.basicSalary,
      allowances: input.allowances,
      bonus: input.bonus,
      deductions: input.deductions,
      grossPay,
      netPay,
      paymentStatus: 'Unpaid',
      notes: input.notes,
    };
    await putRecord('payroll', record);
    setPayroll((prev) => [record, ...prev]);
    await appendActivity('Payroll processed', `Created payroll ${id} for ${input.payrollMonth}`, 'payroll', 'Ruth Nwosu', id);
    return record;
  };

  const updatePayroll: BusinessContextValue['updatePayroll'] = async (record) => {
    const { grossPay, netPay } = calculatePayrollPay(record);
    const updated = { ...record, grossPay, netPay };
    await putRecord('payroll', updated);
    setPayroll((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const markPayrollPaid: BusinessContextValue['markPayrollPaid'] = async (payrollId, paymentDate) => {
    const rec = payroll.find((p) => p.id === payrollId);
    if (!rec) return;
    const updated: PayrollRecord = { ...rec, paymentStatus: 'Paid', paymentDate };
    await putRecord('payroll', updated);
    setPayroll((prev) => prev.map((p) => (p.id === payrollId ? updated : p)));
    await appendActivity('Payroll marked paid', `Marked ${payrollId} as Paid`, 'payroll', 'Ruth Nwosu', payrollId);
  };

  const markPayrollUnpaid: BusinessContextValue['markPayrollUnpaid'] = async (payrollId) => {
    const rec = payroll.find((p) => p.id === payrollId);
    if (!rec) return;
    const updated: PayrollRecord = { ...rec, paymentStatus: 'Unpaid', paymentDate: undefined };
    await putRecord('payroll', updated);
    setPayroll((prev) => prev.map((p) => (p.id === payrollId ? updated : p)));
  };

  const addExpense: BusinessContextValue['addExpense'] = async (input) => {
    const id = generateNextId('EXP', expenses.map((e) => e.id), 3);
    const expense: Expense = { ...input, id };
    await putRecord('expenses', expense);
    setExpenses((prev) => [expense, ...prev]);
    await appendActivity('Expense recorded', `${expense.description} (₦${expense.amount.toLocaleString('en-NG')})`, 'expense', 'Ruth Nwosu', id);
    return expense;
  };

  const deleteExpense: BusinessContextValue['deleteExpense'] = async (id) => {
    await deleteRecord('expenses', id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const recordReturn: BusinessContextValue['recordReturn'] = async (input) => {
    const sale = sales.find((s) => s.id === input.originalSaleId);
    if (!sale) throw new Error('Original sale not found.');
    const soldItem = sale.items.find((i) => i.productId === input.productId);
    if (!soldItem) throw new Error('This product was not part of the selected sale.');

    const previouslyReturned = returns
      .filter((r) => r.originalSaleId === sale.id && r.productId === input.productId)
      .reduce((sum, r) => sum + r.quantityReturned, 0);
    const maxAllowed = soldItem.quantity - previouslyReturned;

    if (input.quantityReturned <= 0 || input.quantityReturned > maxAllowed) {
      throw new Error(`Invalid return quantity. Maximum returnable: ${maxAllowed}.`);
    }

    const id = generateNextId('RET', returns.map((r) => r.id), 3);
    const ret: ProductReturn = { ...input, id };
    await putRecord('returns', ret);
    setReturns((prev) => [ret, ...prev]);

    if (ret.returnStatus === 'Restocked') {
      const prod = products.find((p) => p.id === ret.productId);
      if (prod) {
        const newQty = prod.quantity + ret.quantityReturned;
        const updatedProd: Product = { ...prod, quantity: newQty, updatedAt: ret.returnDate };
        const mov: StockMovement = {
          id: `MOV-RET-${Date.now()}-${prod.sku}`,
          productId: prod.id,
          sku: prod.sku,
          productName: prod.name,
          movementType: 'Return',
          quantityChange: ret.quantityReturned,
          previousStock: prod.quantity,
          newStock: newQty,
          date: ret.returnDate,
          relatedId: ret.id,
          reason: `Restocked return from ${ret.originalSaleId}`,
          staffId: 'EMP-004',
        };
        await putRecord('products', updatedProd);
        await putRecord('stockMovements', mov);
        setProducts((prev) => prev.map((p) => (p.id === updatedProd.id ? updatedProd : p)));
        setStockMovements((prev) => [mov, ...prev]);
      }
    }

    await appendActivity(
      'Return recorded',
      `Processed ${id} (${ret.returnStatus}) for ${ret.originalSaleId}`,
      'return',
      'Miriam Bello',
      id
    );
    return ret;
  };

  const markNotificationRead = async (id: string) => {
    const notif = notifications.find((n) => n.id === id);
    if (!notif || notif.read) return;
    const updated = { ...notif, read: true };
    await putRecord('notifications', updated);
    setNotifications((prev) => prev.map((n) => (n.id === id ? updated : n)));
  };

  const markAllNotificationsRead = async () => {
    const unread = notifications.filter((n) => !n.read).map((n) => ({ ...n, read: true }));
    if (unread.length === 0) return;
    await putManyRecords('notifications', unread);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateSettings = async (next: BusinessSettings) => {
    await putRecord('settings', next);
    setSettings(next);
    await appendActivity('Settings updated', 'Updated store configuration', 'settings', 'Store Manager');
  };

  const importSalesRows = async (filename: string, validRows: ValidatedSalesRow[]) => {
    const productMap = new Map(products.map((p) => [p.id, { ...p }]));
    const newSales: Sale[] = [];
    const newMovements: StockMovement[] = [];
    const defaultStaffId = staff[0]?.id ?? 'EMP-001';

    for (const row of validRows) {
      if (row.errors.length > 0 || !row.matchedProduct) continue;
      const prod = productMap.get(row.matchedProduct.id)!;
      const lineTotal = row.quantity * row.unitSellingPrice;
      const total = Math.max(0, lineTotal - row.discount);

      if (row.status === 'Completed') {
        const newQty = prod.quantity - row.quantity;
        if (newQty < 0) {
          throw new Error(`Import aborted: insufficient stock for ${prod.sku}`);
        }
        newMovements.push({
          id: `MOV-IMP-${Date.now()}-${row.rowIndex}-${prod.sku}`,
          productId: prod.id,
          sku: prod.sku,
          productName: prod.name,
          movementType: 'Sale',
          quantityChange: -row.quantity,
          previousStock: prod.quantity,
          newStock: newQty,
          date: row.date,
          relatedId: row.transactionId,
          reason: `Imported sale ${row.transactionId}`,
          staffId: row.matchedStaff?.id ?? defaultStaffId,
        });
        prod.quantity = newQty;
        prod.updatedAt = BUSINESS_CURRENT_DATE;
      }

      newSales.push({
        id: row.transactionId,
        date: row.date,
        timestamp: `${row.date}T12:00:00`,
        customerId: row.matchedCustomer?.id,
        staffId: row.matchedStaff?.id ?? defaultStaffId,
        items: [
          {
            productId: prod.id,
            sku: prod.sku,
            productName: prod.name,
            quantity: row.quantity,
            unitPrice: row.unitSellingPrice,
            costPrice: prod.costPrice,
            discount: row.discount,
            lineTotal,
          },
        ],
        subtotal: lineTotal,
        discount: row.discount,
        total,
        paymentMethod: row.paymentMethod,
        paymentStatus: row.status === 'Cancelled' ? 'Refunded' : 'Paid',
        status: row.status,
        notes: `Imported from ${filename}`,
      });
    }

    const updatedProducts = Array.from(productMap.values());
    await putManyRecords('sales', newSales);
    await putManyRecords('products', updatedProducts);
    if (newMovements.length > 0) await putManyRecords('stockMovements', newMovements);

    const historyRec: ImportHistoryRecord = {
      id: `IMP-${Date.now()}`,
      filename,
      importType: 'Sales',
      date: `${BUSINESS_CURRENT_DATE}T${new Date().toTimeString().slice(0, 8)}`,
      totalRows: validRows.length,
      successfulRows: newSales.length,
      failedRows: validRows.length - newSales.length,
      status: newSales.length === validRows.length ? 'Completed' : newSales.length > 0 ? 'Partial' : 'Failed',
    };
    await putRecord('importHistory', historyRec);

    await refreshData();
    await appendActivity('Sales imported', `Imported ${newSales.length} sales from ${filename}`, 'import', 'Store Manager');
    return newSales.length;
  };

  const importInventoryRows = async (filename: string, validRows: ValidatedInventoryRow[]) => {
    const newProducts: Product[] = [];
    const updatedProducts: Product[] = [];
    const newMovements: StockMovement[] = [];
    const defaultSupplierId = suppliers[0]?.id ?? 'SUP-001';
    let nextProdNum = products.length + 1;

    for (const row of validRows) {
      if (row.errors.length > 0) continue;

      if (row.isExisting && row.existingProduct) {
        const existing = row.existingProduct;
        const diff = row.quantity - existing.quantity;
        const updated: Product = {
          ...existing,
          name: row.productName,
          category: row.category,
          description: row.description,
          quantity: row.quantity,
          minimumStock: row.minimumStock,
          sellingPrice: row.sellingPrice,
          costPrice: row.purchaseCost,
          supplierId: row.matchedSupplier?.id ?? existing.supplierId,
          updatedAt: BUSINESS_CURRENT_DATE,
        };
        updatedProducts.push(updated);
        if (diff !== 0) {
          newMovements.push({
            id: `MOV-IMP-${Date.now()}-${row.rowIndex}-${row.sku}`,
            productId: existing.id,
            sku: existing.sku,
            productName: row.productName,
            movementType: 'Import adjustment',
            quantityChange: diff,
            previousStock: existing.quantity,
            newStock: row.quantity,
            date: BUSINESS_CURRENT_DATE,
            reason: `Stock snapshot import (${filename})`,
            staffId: 'EMP-004',
          });
        }
      } else {
        const id = `PRD-${String(nextProdNum++).padStart(3, '0')}-${Date.now().toString().slice(-3)}`;
        const created: Product = {
          id,
          sku: row.sku,
          name: row.productName,
          category: row.category,
          description: row.description,
          costPrice: row.purchaseCost,
          sellingPrice: row.sellingPrice,
          quantity: row.quantity,
          minimumStock: row.minimumStock,
          supplierId: row.matchedSupplier?.id ?? defaultSupplierId,
          status: 'Active',
          createdAt: BUSINESS_CURRENT_DATE,
          updatedAt: BUSINESS_CURRENT_DATE,
        };
        newProducts.push(created);
        if (row.quantity > 0) {
          newMovements.push({
            id: `MOV-IMP-${Date.now()}-${row.rowIndex}-${row.sku}`,
            productId: created.id,
            sku: created.sku,
            productName: created.name,
            movementType: 'Opening stock',
            quantityChange: row.quantity,
            previousStock: 0,
            newStock: row.quantity,
            date: BUSINESS_CURRENT_DATE,
            reason: `Imported new product (${filename})`,
            staffId: 'EMP-004',
          });
        }
      }
    }

    const allToSave = [...updatedProducts, ...newProducts];
    if (allToSave.length > 0) await putManyRecords('products', allToSave);
    if (newMovements.length > 0) await putManyRecords('stockMovements', newMovements);

    const historyRec: ImportHistoryRecord = {
      id: `IMP-${Date.now()}`,
      filename,
      importType: 'Inventory',
      date: `${BUSINESS_CURRENT_DATE}T${new Date().toTimeString().slice(0, 8)}`,
      totalRows: validRows.length,
      successfulRows: allToSave.length,
      failedRows: validRows.length - allToSave.length,
      status: allToSave.length === validRows.length ? 'Completed' : allToSave.length > 0 ? 'Partial' : 'Failed',
    };
    await putRecord('importHistory', historyRec);

    await refreshData();
    await appendActivity('Inventory imported', `Processed ${allToSave.length} products from ${filename}`, 'import', 'Miriam Bello');
    return allToSave.length;
  };

  const resetDemoData = async () => {
    await resetDemoDatabase();
    await refreshData();
    addToast({
      type: 'success',
      title: 'Demo data restored',
      description: 'Original Glow Beauty Store records and stock levels have been restored.',
    });
  };

  return (
    <BusinessContext.Provider
      value={{
        loading,
        error,
        settings,
        products,
        customers,
        suppliers,
        sales,
        purchases,
        stockMovements,
        staff,
        attendance,
        payroll,
        expenses,
        returns,
        notifications,
        activityLogs,
        importHistory,
        dateRange,
        setDateRange,
        toasts,
        lastNotificationAt,
        addToast,
        dismissToast,
        recordSale,
        cancelSale,
        addProduct,
        updateProduct,
        restockProduct,
        adjustStock,
        deleteOrArchiveProduct,
        addCustomer,
        updateCustomer,
        deleteOrArchiveCustomer,
        addSupplier,
        updateSupplier,
        archiveSupplier,
        createPurchaseOrder,
        updatePurchaseOrder,
        markPurchaseOrdered,
        receivePurchaseOrder,
        cancelPurchaseOrder,
        addStaff,
        updateStaff,
        archiveStaff,
        recordAttendance,
        clockInStaff,
        clockOutStaff,
        updateAttendance,
        deleteAttendance,
        processPayroll,
        updatePayroll,
        markPayrollPaid,
        markPayrollUnpaid,
        addExpense,
        deleteExpense,
        recordReturn,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        importSalesRows,
        importInventoryRows,
        resetDemoData,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusiness() {
  const ctx = useContext(BusinessContext);
  if (!ctx) throw new Error('useBusiness must be used within BusinessProvider');
  return ctx;
}
