import type { PurchaseOrder } from '../types';
import { INITIAL_PRODUCTS } from './initialProducts';

function poItem(sku: string, orderedQty: number, receivedQty: number) {
  const p = INITIAL_PRODUCTS.find((prod) => prod.sku === sku)!;
  return {
    productId: p.id,
    sku: p.sku,
    productName: p.name,
    orderedQty,
    receivedQty,
    unitCost: p.costPrice,
    lineTotal: orderedQty * p.costPrice,
  };
}

function buildPO(
  id: string,
  supplierId: string,
  orderDate: string,
  expectedDeliveryDate: string,
  deliveryStatus: PurchaseOrder['deliveryStatus'],
  paymentStatus: PurchaseOrder['paymentStatus'],
  items: ReturnType<typeof poItem>[],
  receivedDate?: string,
  notes?: string
): PurchaseOrder {
  return {
    id,
    supplierId,
    orderDate,
    expectedDeliveryDate,
    receivedDate,
    items,
    totalAmount: items.reduce((s, i) => s + i.lineTotal, 0),
    paymentStatus,
    deliveryStatus,
    notes,
  };
}

export const INITIAL_PURCHASES: PurchaseOrder[] = [
  buildPO('PO-001', 'SUP-001', '2026-10-01', '2026-10-04', 'Received', 'Paid', [
    poItem('SK001', 30, 30), poItem('SK002', 8, 8), poItem('SK003', 25, 25),
  ], '2026-10-04', 'October skincare restock'),
  buildPO('PO-002', 'SUP-002', '2026-10-05', '2026-10-08', 'Received', 'Paid', [
    poItem('MK001', 20, 20), poItem('MK002', 30, 30), poItem('MK003', 15, 15),
  ], '2026-10-08'),
  buildPO('PO-003', 'SUP-003', '2026-10-10', '2026-10-14', 'Received', 'Paid', [
    poItem('HC001', 25, 25), poItem('HC002', 20, 20), poItem('HC003', 15, 15),
  ], '2026-10-13'),
  buildPO('PO-004', 'SUP-004', '2026-10-15', '2026-10-18', 'Received', 'Paid', [
    poItem('SK005', 15, 15), poItem('SK007', 20, 20), poItem('BA003', 25, 25),
  ], '2026-10-18'),
  buildPO('PO-005', 'SUP-005', '2026-10-22', '2026-10-24', 'Received', 'Paid', [
    poItem('MK005', 20, 20), poItem('MK007', 35, 35), poItem('BA002', 40, 40),
  ], '2026-10-24'),
  buildPO('PO-006', 'SUP-001', '2026-11-02', '2026-11-06', 'Received', 'Paid', [
    poItem('SK004', 20, 20), poItem('SK006', 8, 8), poItem('SK009', 12, 12),
  ], '2026-11-06'),
  buildPO('PO-007', 'SUP-002', '2026-11-08', '2026-11-12', 'Received', 'Paid', [
    poItem('MK004', 18, 18), poItem('MK006', 8, 8), poItem('MK008', 12, 12),
  ], '2026-11-12'),
  buildPO('PO-008', 'SUP-003', '2026-11-14', '2026-11-18', 'Received', 'Paid', [
    poItem('HC004', 15, 15), poItem('HC005', 20, 20), poItem('HC007', 4, 4),
  ], '2026-11-18'),
  buildPO('PO-009', 'SUP-006', '2026-11-20', '2026-11-25', 'Received', 'Paid', [
    poItem('MK010', 15, 15), poItem('HC006', 15, 15), poItem('BA005', 10, 10),
  ], '2026-11-24'),
  buildPO('PO-010', 'SUP-004', '2026-12-02', '2026-12-05', 'Received', 'Unpaid', [
    poItem('SK008', 15, 15), poItem('BA004', 12, 12), poItem('BA008', 25, 25),
  ], '2026-12-05', '14-day net credit'),
  buildPO('PO-011', 'SUP-005', '2026-12-08', '2026-12-10', 'Received', 'Paid', [
    poItem('MK009', 20, 20), poItem('BA001', 15, 15), poItem('BA006', 25, 25),
  ], '2026-12-10'),
  buildPO('PO-012', 'SUP-001', '2026-12-15', '2026-12-19', 'Partially received', 'Partial', [
    poItem('SK001', 25, 25), poItem('SK002', 20, 2), poItem('SK006', 20, 0),
  ], '2026-12-19', 'Remaining serums backordered'),
  buildPO('PO-013', 'SUP-002', '2026-12-18', '2026-12-22', 'Partially received', 'Unpaid', [
    poItem('MK002', 20, 20), poItem('MK006', 15, 2),
  ], '2026-12-22'),
  buildPO('PO-014', 'SUP-006', '2026-12-26', '2026-12-31', 'Ordered', 'Unpaid', [
    poItem('SK010', 25, 0), poItem('SK002', 20, 0), poItem('HC007', 15, 0), poItem('BA007', 15, 0),
  ], undefined, 'Urgent year-end restock for out-of-stock & low-stock items'),
  buildPO('PO-015', 'SUP-003', '2026-12-28', '2027-01-03', 'Draft', 'Unpaid', [
    poItem('HC001', 20, 0), poItem('HC002', 20, 0),
  ], undefined, 'Planned January haircare order'),
];
