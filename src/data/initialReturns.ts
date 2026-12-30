import type { ProductReturn } from '../types';
import { INITIAL_SALES } from './initialSales';

// Build 5 valid returns linked to actual completed sales
export const INITIAL_RETURNS: ProductReturn[] = (() => {
  const completedSales = INITIAL_SALES.filter((s) => s.status === 'Completed');
  const picks = [
    { saleIdx: 10, status: 'Restocked' as const, reason: 'Customer exchanged shade', date: '2026-10-16' },
    { saleIdx: 32, status: 'Damaged' as const, reason: 'Broken pump dispenser on delivery', date: '2026-11-03' },
    { saleIdx: 55, status: 'Restocked' as const, reason: 'Unopened item returned within 7 days', date: '2026-11-22' },
    { saleIdx: 78, status: 'Damaged' as const, reason: 'Cracked compact powder', date: '2026-12-09' },
    { saleIdx: 96, status: 'Restocked' as const, reason: 'Wrong product picked by gift buyer', date: '2026-12-23' },
  ];

  return picks.map((p, idx) => {
    const sale = completedSales[p.saleIdx];
    const item = sale.items[0];
    return {
      id: `RET-${String(idx + 1).padStart(3, '0')}`,
      originalSaleId: sale.id,
      customerId: sale.customerId,
      productId: item.productId,
      quantityReturned: 1,
      reason: p.reason,
      refundAmount: item.unitPrice,
      returnDate: p.date,
      returnStatus: p.status,
    };
  });
})();
