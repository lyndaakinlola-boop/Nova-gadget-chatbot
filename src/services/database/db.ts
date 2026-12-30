import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type {
  ActivityLog,
  AppNotification,
  AttendanceRecord,
  BusinessSettings,
  Customer,
  Expense,
  ImportHistoryRecord,
  PayrollRecord,
  Product,
  ProductReturn,
  PurchaseOrder,
  Sale,
  Staff,
  StockMovement,
  Supplier,
} from '../../types';
import { INITIAL_BUSINESS_SETTINGS } from '../../data/initialBusiness';
import { INITIAL_SUPPLIERS } from '../../data/initialSuppliers';
import { INITIAL_PRODUCTS } from '../../data/initialProducts';
import { INITIAL_CUSTOMERS } from '../../data/initialCustomers';
import { INITIAL_STAFF } from '../../data/initialStaff';
import { INITIAL_SALES } from '../../data/initialSales';
import { INITIAL_PURCHASES } from '../../data/initialPurchases';
import { INITIAL_STOCK_MOVEMENTS } from '../../data/initialStockMovements';
import { INITIAL_ATTENDANCE } from '../../data/initialAttendance';
import { INITIAL_PAYROLL } from '../../data/initialPayroll';
import { INITIAL_EXPENSES } from '../../data/initialExpenses';
import { INITIAL_RETURNS } from '../../data/initialReturns';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_NOTIFICATIONS,
} from '../../data/initialNotificationsAndActivity';

export const DB_NAME = 'glow-beauty-store-db';
export const DB_VERSION = 1;

interface GlowBeautyDBSchema extends DBSchema {
  meta: {
    key: string;
    value: { key: string; value: unknown };
  };
  settings: {
    key: string;
    value: BusinessSettings;
  };
  products: {
    key: string;
    value: Product;
  };
  customers: {
    key: string;
    value: Customer;
  };
  suppliers: {
    key: string;
    value: Supplier;
  };
  sales: {
    key: string;
    value: Sale;
  };
  purchases: {
    key: string;
    value: PurchaseOrder;
  };
  stockMovements: {
    key: string;
    value: StockMovement;
  };
  staff: {
    key: string;
    value: Staff;
  };
  attendance: {
    key: string;
    value: AttendanceRecord;
  };
  payroll: {
    key: string;
    value: PayrollRecord;
  };
  expenses: {
    key: string;
    value: Expense;
  };
  returns: {
    key: string;
    value: ProductReturn;
  };
  notifications: {
    key: string;
    value: AppNotification;
  };
  activityLogs: {
    key: string;
    value: ActivityLog;
  };
  importHistory: {
    key: string;
    value: ImportHistoryRecord;
  };
}

export type StoreName =
  | 'settings'
  | 'products'
  | 'customers'
  | 'suppliers'
  | 'sales'
  | 'purchases'
  | 'stockMovements'
  | 'staff'
  | 'attendance'
  | 'payroll'
  | 'expenses'
  | 'returns'
  | 'notifications'
  | 'activityLogs'
  | 'importHistory';

let dbPromise: Promise<IDBPDatabase<GlowBeautyDBSchema>> | null = null;

export function getDB(): Promise<IDBPDatabase<GlowBeautyDBSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<GlowBeautyDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const stores: Array<StoreName | 'meta'> = [
          'meta',
          'settings',
          'products',
          'customers',
          'suppliers',
          'sales',
          'purchases',
          'stockMovements',
          'staff',
          'attendance',
          'payroll',
          'expenses',
          'returns',
          'notifications',
          'activityLogs',
          'importHistory',
        ];
        for (const store of stores) {
          if (!db.objectStoreNames.contains(store)) {
            const keyPath = store === 'meta' ? 'key' : store === 'settings' ? 'businessId' : 'id';
            db.createObjectStore(store, { keyPath });
          }
        }
      },
    });
  }
  return dbPromise;
}

async function seedAllStores(db: IDBPDatabase<GlowBeautyDBSchema>) {
  const tx = db.transaction(
    [
      'meta',
      'settings',
      'products',
      'customers',
      'suppliers',
      'sales',
      'purchases',
      'stockMovements',
      'staff',
      'attendance',
      'payroll',
      'expenses',
      'returns',
      'notifications',
      'activityLogs',
      'importHistory',
    ],
    'readwrite'
  );

  await Promise.all([
    tx.objectStore('settings').clear(),
    tx.objectStore('products').clear(),
    tx.objectStore('customers').clear(),
    tx.objectStore('suppliers').clear(),
    tx.objectStore('sales').clear(),
    tx.objectStore('purchases').clear(),
    tx.objectStore('stockMovements').clear(),
    tx.objectStore('staff').clear(),
    tx.objectStore('attendance').clear(),
    tx.objectStore('payroll').clear(),
    tx.objectStore('expenses').clear(),
    tx.objectStore('returns').clear(),
    tx.objectStore('notifications').clear(),
    tx.objectStore('activityLogs').clear(),
    tx.objectStore('importHistory').clear(),
  ]);

  await tx.objectStore('settings').put(INITIAL_BUSINESS_SETTINGS);
  for (const item of INITIAL_SUPPLIERS) await tx.objectStore('suppliers').put(item);
  for (const item of INITIAL_PRODUCTS) await tx.objectStore('products').put(item);
  for (const item of INITIAL_CUSTOMERS) await tx.objectStore('customers').put(item);
  for (const item of INITIAL_STAFF) await tx.objectStore('staff').put(item);
  for (const item of INITIAL_SALES) await tx.objectStore('sales').put(item);
  for (const item of INITIAL_PURCHASES) await tx.objectStore('purchases').put(item);
  for (const item of INITIAL_STOCK_MOVEMENTS) await tx.objectStore('stockMovements').put(item);
  for (const item of INITIAL_ATTENDANCE) await tx.objectStore('attendance').put(item);
  for (const item of INITIAL_PAYROLL) await tx.objectStore('payroll').put(item);
  for (const item of INITIAL_EXPENSES) await tx.objectStore('expenses').put(item);
  for (const item of INITIAL_RETURNS) await tx.objectStore('returns').put(item);
  for (const item of INITIAL_NOTIFICATIONS) await tx.objectStore('notifications').put(item);
  for (const item of INITIAL_ACTIVITY_LOGS) await tx.objectStore('activityLogs').put(item);

  await tx.objectStore('meta').put({ key: 'initialized', value: true });
  await tx.objectStore('meta').put({ key: 'initializedAt', value: new Date().toISOString() });
  await tx.done;
}

export async function initializeDatabaseIfNeeded(): Promise<void> {
  const db = await getDB();
  const flag = await db.get('meta', 'initialized');
  if (!flag || flag.value !== true) {
    await seedAllStores(db);
  }
}

export async function resetDemoDatabase(): Promise<void> {
  const db = await getDB();
  await seedAllStores(db);
}

export interface AllBusinessData {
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
}

export async function loadAllBusinessData(): Promise<AllBusinessData> {
  await initializeDatabaseIfNeeded();
  const db = await getDB();

  const [
    settingsList,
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
  ] = await Promise.all([
    db.getAll('settings'),
    db.getAll('products'),
    db.getAll('customers'),
    db.getAll('suppliers'),
    db.getAll('sales'),
    db.getAll('purchases'),
    db.getAll('stockMovements'),
    db.getAll('staff'),
    db.getAll('attendance'),
    db.getAll('payroll'),
    db.getAll('expenses'),
    db.getAll('returns'),
    db.getAll('notifications'),
    db.getAll('activityLogs'),
    db.getAll('importHistory'),
  ]);

  return {
    settings: settingsList[0] ?? INITIAL_BUSINESS_SETTINGS,
    products,
    customers,
    suppliers,
    sales: sales.sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    purchases: purchases.sort((a, b) => b.orderDate.localeCompare(a.orderDate)),
    stockMovements: stockMovements.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)),
    staff,
    attendance: attendance.sort((a, b) => b.date.localeCompare(a.date)),
    payroll: payroll.sort((a, b) => b.payrollMonth.localeCompare(a.payrollMonth)),
    expenses: expenses.sort((a, b) => b.date.localeCompare(a.date)),
    returns: returns.sort((a, b) => b.returnDate.localeCompare(a.returnDate)),
    notifications: notifications.sort((a, b) => b.date.localeCompare(a.date)),
    activityLogs: activityLogs.sort((a, b) => b.date.localeCompare(a.date)),
    importHistory: importHistory.sort((a, b) => b.date.localeCompare(a.date)),
  };
}

export async function putRecord<T extends StoreName>(
  store: T,
  value: GlowBeautyDBSchema[T]['value']
): Promise<void> {
  const db = await getDB();
  await db.put(store, value);
}

export async function deleteRecord(store: StoreName, key: string): Promise<void> {
  const db = await getDB();
  await db.delete(store, key);
}

export async function putManyRecords<T extends StoreName>(
  store: T,
  values: Array<GlowBeautyDBSchema[T]['value']>
): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(store, 'readwrite');
  for (const v of values) {
    await tx.store.put(v);
  }
  await tx.done;
}
