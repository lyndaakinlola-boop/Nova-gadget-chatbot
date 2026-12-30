import type { StockMovement } from '../types';
import { INITIAL_PRODUCTS } from './initialProducts';
import { INITIAL_PURCHASES } from './initialPurchases';
import { INITIAL_SALES } from './initialSales';
import { INITIAL_RETURNS } from './initialReturns';

/**
 * Generates a mathematically reconciled StockMovement ledger where:
 * Opening Stock (2026-09-25) + Purchases Received + Restocked Returns - Completed Sales
 * equals the exact current `quantity` of every product in INITIAL_PRODUCTS.
 */
export const INITIAL_STOCK_MOVEMENTS: StockMovement[] = (() => {
  const netHistoricalChange = new Map<string, number>();
  for (const p of INITIAL_PRODUCTS) {
    netHistoricalChange.set(p.id, 0);
  }

  // 1. Collect all historical events after 2026-09-25
  interface RawEvent {
    productId: string;
    sku: string;
    productName: string;
    movementType: StockMovement['movementType'];
    quantityChange: number;
    date: string;
    relatedId: string;
    supplierId?: string;
    reason: string;
    staffId?: string;
  }

  const events: RawEvent[] = [];

  for (const po of INITIAL_PURCHASES) {
    if (po.deliveryStatus === 'Received' || po.deliveryStatus === 'Partially received') {
      const date = po.receivedDate || po.expectedDeliveryDate;
      for (const item of po.items) {
        if (item.receivedQty > 0) {
          events.push({
            productId: item.productId,
            sku: item.sku,
            productName: item.productName,
            movementType: 'Purchase received',
            quantityChange: item.receivedQty,
            date,
            relatedId: po.id,
            supplierId: po.supplierId,
            reason: `Stock received from ${po.id}`,
            staffId: 'EMP-004',
          });
          netHistoricalChange.set(
            item.productId,
            (netHistoricalChange.get(item.productId) ?? 0) + item.receivedQty
          );
        }
      }
    }
  }

  for (const sale of INITIAL_SALES) {
    if (sale.status === 'Completed') {
      for (const item of sale.items) {
        events.push({
          productId: item.productId,
          sku: item.sku,
          productName: item.productName,
          movementType: 'Sale',
          quantityChange: -item.quantity,
          date: sale.date,
          relatedId: sale.id,
          reason: `Sold in ${sale.id}`,
          staffId: sale.staffId,
        });
        netHistoricalChange.set(
          item.productId,
          (netHistoricalChange.get(item.productId) ?? 0) - item.quantity
        );
      }
    }
  }

  for (const ret of INITIAL_RETURNS) {
    if (ret.returnStatus === 'Restocked') {
      const prod = INITIAL_PRODUCTS.find((p) => p.id === ret.productId);
      if (prod) {
        events.push({
          productId: prod.id,
          sku: prod.sku,
          productName: prod.name,
          movementType: 'Return',
          quantityChange: ret.quantityReturned,
          date: ret.returnDate,
          relatedId: ret.id,
          reason: `Restocked customer return (${ret.originalSaleId})`,
          staffId: 'EMP-004',
        });
        netHistoricalChange.set(
          prod.id,
          (netHistoricalChange.get(prod.id) ?? 0) + ret.quantityReturned
        );
      }
    }
  }

  // Sort chronologically
  events.sort((a, b) => a.date.localeCompare(b.date));

  // Calculate opening stock per product so running balance lands on INITIAL_PRODUCTS quantity
  const runningStock = new Map<string, number>();
  const movements: StockMovement[] = [];
  let seq = 1;

  for (const prod of INITIAL_PRODUCTS) {
    const net = netHistoricalChange.get(prod.id) ?? 0;
    const openingQty = Math.max(0, prod.quantity - net);
    runningStock.set(prod.id, openingQty);
    movements.push({
      id: `MOV-${String(seq++).padStart(4, '0')}`,
      productId: prod.id,
      sku: prod.sku,
      productName: prod.name,
      movementType: 'Opening stock',
      quantityChange: openingQty,
      previousStock: 0,
      newStock: openingQty,
      date: '2026-09-25',
      reason: 'Opening store inventory balance',
      staffId: 'EMP-004',
    });
  }

  for (const ev of events) {
    const prev = runningStock.get(ev.productId) ?? 0;
    const next = Math.max(0, prev + ev.quantityChange);
    runningStock.set(ev.productId, next);
    movements.push({
      id: `MOV-${String(seq++).padStart(4, '0')}`,
      productId: ev.productId,
      sku: ev.sku,
      productName: ev.productName,
      movementType: ev.movementType,
      quantityChange: ev.quantityChange,
      previousStock: prev,
      newStock: next,
      date: ev.date,
      relatedId: ev.relatedId,
      supplierId: ev.supplierId,
      reason: ev.reason,
      staffId: ev.staffId,
    });
  }

  return movements;
})();
