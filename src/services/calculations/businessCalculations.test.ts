import { describe, expect, it } from 'vitest';
import {
  calculateAverageOrderValue,
  calculateCOGS,
  calculateEstimatedProfit,
  calculateGrossProfit,
  calculateInventoryValue,
  calculatePayrollPay,
  calculateRevenue,
  getStockStatus,
} from './businessCalculations';
import { INITIAL_PRODUCTS } from '../../data/initialProducts';
import { INITIAL_CUSTOMERS } from '../../data/initialCustomers';
import { INITIAL_SUPPLIERS } from '../../data/initialSuppliers';
import { INITIAL_STAFF } from '../../data/initialStaff';
import { INITIAL_SALES } from '../../data/initialSales';
import { INITIAL_PURCHASES } from '../../data/initialPurchases';
import { INITIAL_EXPENSES } from '../../data/initialExpenses';
import { INITIAL_RETURNS } from '../../data/initialReturns';
import { INITIAL_STOCK_MOVEMENTS } from '../../data/initialStockMovements';
import { calculateHoursWorked } from '../../utils/formatters';
import type { Expense, Product, Sale } from '../../types';

describe('Business Calculations', () => {
  const sampleProducts: Product[] = [
    {
      id: 'PRD-1',
      sku: 'SK1',
      name: 'Cleanser',
      category: 'Skincare',
      description: '',
      costPrice: 4000,
      sellingPrice: 6500,
      quantity: 10,
      minimumStock: 10,
      supplierId: 'SUP-001',
      status: 'Active',
      createdAt: '2026-10-01',
      updatedAt: '2026-10-01',
    },
    {
      id: 'PRD-2',
      sku: 'SK2',
      name: 'Mask',
      category: 'Skincare',
      description: '',
      costPrice: 2800,
      sellingPrice: 4500,
      quantity: 0,
      minimumStock: 5,
      supplierId: 'SUP-001',
      status: 'Active',
      createdAt: '2026-10-01',
      updatedAt: '2026-10-01',
    },
  ];

  const sampleSales: Sale[] = [
    {
      id: 'SAL-1',
      date: '2026-12-20',
      timestamp: '2026-12-20T10:00:00',
      staffId: 'EMP-002',
      items: [
        {
          productId: 'PRD-1',
          sku: 'SK1',
          productName: 'Cleanser',
          quantity: 2,
          unitPrice: 6500,
          costPrice: 4000,
          discount: 0,
          lineTotal: 13000,
        },
      ],
      subtotal: 13000,
      discount: 1000,
      total: 12000,
      paymentMethod: 'POS',
      paymentStatus: 'Paid',
      status: 'Completed',
    },
    {
      id: 'SAL-2',
      date: '2026-12-21',
      timestamp: '2026-12-21T11:00:00',
      staffId: 'EMP-002',
      items: [
        {
          productId: 'PRD-1',
          sku: 'SK1',
          productName: 'Cleanser',
          quantity: 1,
          unitPrice: 6500,
          costPrice: 4000,
          discount: 0,
          lineTotal: 6500,
        },
      ],
      subtotal: 6500,
      discount: 0,
      total: 6500,
      paymentMethod: 'Cash',
      paymentStatus: 'Refunded',
      status: 'Cancelled',
    },
  ];

  const sampleExpenses: Expense[] = [
    {
      id: 'EXP-1',
      description: 'Power',
      category: 'Electricity',
      amount: 2000,
      date: '2026-12-20',
      paymentMethod: 'Cash',
      paymentStatus: 'Paid',
    },
  ];

  it('excludes cancelled sales from revenue and COGS', () => {
    expect(calculateRevenue(sampleSales)).toBe(12000);
    expect(calculateCOGS(sampleSales)).toBe(8000);
    expect(calculateGrossProfit(12000, 8000)).toBe(4000);
    expect(calculateAverageOrderValue(sampleSales)).toBe(12000);
  });

  it('calculates estimated profit accurately', () => {
    const res = calculateEstimatedProfit(sampleSales, sampleExpenses, sampleProducts);
    expect(res.revenue).toBe(12000);
    expect(res.cogs).toBe(8000);
    expect(res.grossProfit).toBe(4000);
    expect(res.totalExpenses).toBe(2000);
    expect(res.estimatedProfit).toBe(2000);
  });

  it('calculates inventory value at cost price', () => {
    expect(calculateInventoryValue(sampleProducts)).toBe(40000);
  });

  it('computes stock status thresholds properly', () => {
    expect(getStockStatus({ quantity: 0, minimumStock: 5 })).toBe('Out of Stock');
    expect(getStockStatus({ quantity: 10, minimumStock: 10 })).toBe('Low Stock');
    expect(getStockStatus({ quantity: 11, minimumStock: 10 })).toBe('In Stock');
  });

  it('computes payroll gross and net pay without attendance penalties', () => {
    const pay = calculatePayrollPay({
      basicSalary: 110000,
      allowances: 15000,
      bonus: 10000,
      deductions: 5000,
    });
    expect(pay.grossPay).toBe(135000);
    expect(pay.netPay).toBe(130000);
  });
});

describe('Initial Dataset Integrity', () => {
  it('has exact required record counts and unique IDs/SKUs', () => {
    expect(INITIAL_PRODUCTS).toHaveLength(35);
    expect(new Set(INITIAL_PRODUCTS.map((p) => p.sku)).size).toBe(35);
    expect(INITIAL_CUSTOMERS).toHaveLength(60);
    expect(INITIAL_SUPPLIERS).toHaveLength(6);
    expect(INITIAL_STAFF).toHaveLength(8);
    expect(INITIAL_SALES).toHaveLength(120);
    expect(INITIAL_PURCHASES).toHaveLength(15);
    expect(INITIAL_EXPENSES.length).toBeGreaterThanOrEqual(20);
    expect(INITIAL_RETURNS).toHaveLength(5);
  });

  it('reconciles stock movements with current product quantities', () => {
    for (const prod of INITIAL_PRODUCTS) {
      const movementsForProd = INITIAL_STOCK_MOVEMENTS.filter((m) => m.productId === prod.id);
      const lastMovement = movementsForProd[movementsForProd.length - 1];
      expect(lastMovement).toBeDefined();
      expect(lastMovement.newStock).toBe(prod.quantity);
    }
  });

  it('calculates working hours accurately between clock-in and clock-out', () => {
    expect(calculateHoursWorked('08:50', '19:00')).toBe('10h 10m');
    expect(calculateHoursWorked('09:30', '17:45')).toBe('8h 15m');
    expect(calculateHoursWorked('-', '-')).toBe('—');
    expect(calculateHoursWorked('18:00', '09:00')).toBe('—');
  });
});
