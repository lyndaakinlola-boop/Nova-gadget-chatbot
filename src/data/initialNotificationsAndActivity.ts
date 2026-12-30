import type { ActivityLog, AppNotification } from '../types';
import { INITIAL_PRODUCTS } from './initialProducts';
import { INITIAL_SALES } from './initialSales';

export const INITIAL_NOTIFICATIONS: AppNotification[] = (() => {
  const outOfStock = INITIAL_PRODUCTS.filter((p) => p.quantity === 0);
  const lowStock = INITIAL_PRODUCTS.filter((p) => p.quantity > 0 && p.quantity <= p.minimumStock);
  const latestSale = INITIAL_SALES[INITIAL_SALES.length - 1];

  const list: AppNotification[] = [
    ...outOfStock.map((p, idx) => ({
      id: `NOTIF-OOS-${idx + 1}`,
      title: `Out of Stock: ${p.name}`,
      message: `Out of Stock: ${p.name} (${p.sku}) is currently unavailable. Minimum stock level is ${p.minimumStock}.`,
      type: 'out_of_stock' as const,
      date: '2026-12-29T09:30:00',
      read: false,
      link: `/inventory?search=${encodeURIComponent(p.sku)}`,
      productId: p.id,
      sku: p.sku,
      currentStock: p.quantity,
      minimumStock: p.minimumStock,
      isDirectorAlert: true,
    })),
    ...lowStock.slice(0, 4).map((p, idx) => ({
      id: `NOTIF-LOW-${idx + 1}`,
      title: `Low Stock Alert: ${p.name}`,
      message: `Low Stock Alert: ${p.name} (${p.sku}) has ${p.quantity} units remaining. Minimum stock level is ${p.minimumStock}.`,
      type: 'low_stock' as const,
      date: '2026-12-29T09:30:00',
      read: false,
      link: `/inventory?search=${encodeURIComponent(p.sku)}`,
      productId: p.id,
      sku: p.sku,
      currentStock: p.quantity,
      minimumStock: p.minimumStock,
      isDirectorAlert: true,
    })),
    {
      id: 'NOTIF-PO-014',
      title: 'Upcoming Purchase Delivery',
      message: 'PO-014 from FreshLook Wholesale is scheduled for delivery on 31 Dec 2026.',
      type: 'purchase',
      date: '2026-12-28',
      read: false,
      link: '/purchases',
    },
    {
      id: 'NOTIF-PAY-DEC',
      title: 'December Payroll Pending',
      message: '8 employee payroll records for December 2026 are awaiting payment processing.',
      type: 'payroll',
      date: '2026-12-28',
      read: false,
      link: '/payroll',
    },
    {
      id: 'NOTIF-SALE-LATEST',
      title: 'Recent Sale Recorded',
      message: `${latestSale.id} completed for ₦${latestSale.total.toLocaleString('en-NG')} via ${latestSale.paymentMethod}.`,
      type: 'sale',
      date: latestSale.date,
      read: true,
      link: '/sales',
    },
  ];

  return list;
})();

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'ACT-001',
    action: 'Sale recorded',
    description: 'Completed sale SAL-0120 at front counter',
    category: 'sale',
    staffName: 'Daniel Okafor',
    date: '2026-12-29T15:40:00',
    relatedId: 'SAL-0120',
  },
  {
    id: 'ACT-002',
    action: 'Attendance recorded',
    description: 'Morning clock-in recorded for 7 active staff members',
    category: 'attendance',
    staffName: 'Sarah Johnson',
    date: '2026-12-29T09:05:00',
  },
  {
    id: 'ACT-003',
    action: 'Purchase order created',
    description: 'Created draft order PO-015 for LuxeCare Supplies',
    category: 'purchase',
    staffName: 'Miriam Bello',
    date: '2026-12-28T16:20:00',
    relatedId: 'PO-015',
  },
  {
    id: 'ACT-004',
    action: 'Purchase order ordered',
    description: 'Placed urgent restock order PO-014 with FreshLook Wholesale',
    category: 'purchase',
    staffName: 'Miriam Bello',
    date: '2026-12-26T14:15:00',
    relatedId: 'PO-014',
  },
  {
    id: 'ACT-005',
    action: 'Return processed',
    description: 'Processed return RET-005 and restocked 1 unit to inventory',
    category: 'return',
    staffName: 'Miriam Bello',
    date: '2026-12-23T11:30:00',
    relatedId: 'RET-005',
  },
  {
    id: 'ACT-006',
    action: 'Purchase order received',
    description: 'Partially received PO-013 from BeautySource Wholesale',
    category: 'purchase',
    staffName: 'Miriam Bello',
    date: '2026-12-22T13:45:00',
    relatedId: 'PO-013',
  },
  {
    id: 'ACT-007',
    action: 'Payroll marked paid',
    description: 'November 2026 payroll settled for 8 employees',
    category: 'payroll',
    staffName: 'Ruth Nwosu',
    date: '2026-11-30T17:00:00',
  },
];
