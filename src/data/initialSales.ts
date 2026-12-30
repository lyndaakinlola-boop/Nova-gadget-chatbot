import type { PaymentMethod, Sale, SaleItem } from '../types';
import { INITIAL_PRODUCTS } from './initialProducts';
import { INITIAL_CUSTOMERS } from './initialCustomers';

// Deterministic pseudo-random generator for reproducible realistic data
function createRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const SALES_STAFF = ['EMP-002', 'EMP-003', 'EMP-005', 'EMP-006', 'EMP-001'];
const PAYMENT_METHODS: PaymentMethod[] = ['POS', 'Bank transfer', 'Cash'];

// Generate 90 days ending 2026-12-29 (Oct 1, 2026 - Dec 29, 2026)
function getDateForSale(index: number): string {
  // index 0..119 spread across Oct 1 to Dec 29
  const start = new Date('2026-10-01T00:00:00');
  const dayOffset = Math.floor((index / 119) * 89);
  const d = new Date(start);
  d.setDate(start.getDate() + dayOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const INITIAL_SALES: Sale[] = (() => {
  const rand = createRng(20261229);
  const sales: Sale[] = [];

  for (let i = 0; i < 120; i++) {
    const id = `SAL-${String(i + 1).padStart(4, '0')}`;
    const date = getDateForSale(i);
    const hour = 9 + Math.floor(rand() * 9); // 9 AM - 5 PM
    const minute = Math.floor(rand() * 60);
    const timestamp = `${date}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`;

    // ~15% anonymous walk-in sales
    const isWalkIn = i % 7 === 0;
    const customerId = isWalkIn
      ? undefined
      : INITIAL_CUSTOMERS[
          i < 36
            ? i % 12 // Ensure named customers CUS-001..CUS-012 have frequent history
            : Math.floor(rand() * INITIAL_CUSTOMERS.length)
        ].id;

    const staffId = SALES_STAFF[Math.floor(rand() * SALES_STAFF.length)];
    const paymentMethod = PAYMENT_METHODS[Math.floor(rand() * PAYMENT_METHODS.length)];

    // 1 to 3 items per transaction
    const itemCount = 1 + Math.floor(rand() * 3);
    const chosenIndices = new Set<number>();
    while (chosenIndices.size < itemCount) {
      chosenIndices.add(Math.floor(rand() * INITIAL_PRODUCTS.length));
    }

    const items: SaleItem[] = Array.from(chosenIndices).map((pIdx) => {
      const prod = INITIAL_PRODUCTS[pIdx];
      const qty = 1 + Math.floor(rand() * 3); // 1-3 units
      const lineTotal = qty * prod.sellingPrice;
      return {
        productId: prod.id,
        sku: prod.sku,
        productName: prod.name,
        quantity: qty,
        unitPrice: prod.sellingPrice,
        costPrice: prod.costPrice,
        discount: 0,
        lineTotal,
      };
    });

    const subtotal = items.reduce((s, item) => s + item.lineTotal, 0);
    // Occasional 500 or 1000 NGN discount on larger orders
    const discount = subtotal >= 15000 && rand() > 0.65 ? 1000 : subtotal >= 10000 && rand() > 0.75 ? 500 : 0;
    const total = Math.max(0, subtotal - discount);

    // 5 cancelled sales spread out
    const isCancelled = i === 14 || i === 38 || i === 67 || i === 91 || i === 108;

    sales.push({
      id,
      date,
      timestamp,
      customerId,
      staffId,
      items,
      subtotal,
      discount,
      total,
      paymentMethod,
      paymentStatus: isCancelled ? 'Refunded' : 'Paid',
      status: isCancelled ? 'Cancelled' : 'Completed',
      notes: isCancelled ? 'Customer cancelled order at counter' : undefined,
    });
  }

  return sales;
})();
