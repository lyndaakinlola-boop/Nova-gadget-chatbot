import type {
  Expense,
  Product,
  ProductCategory,
  PurchaseOrder,
  Sale,
} from '../../types';

export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export function getStockStatus(product: Pick<Product, 'quantity' | 'minimumStock'>): StockStatus {
  if (product.quantity <= 0) return 'Out of Stock';
  if (product.quantity <= product.minimumStock) return 'Low Stock';
  return 'In Stock';
}

export function getCompletedSales(sales: Sale[]): Sale[] {
  return sales.filter((s) => s.status === 'Completed');
}

export function calculateRevenue(sales: Sale[]): number {
  return getCompletedSales(sales).reduce((sum, s) => sum + s.total, 0);
}

export function calculateUnitsSold(sales: Sale[]): number {
  return getCompletedSales(sales).reduce(
    (sum, s) => sum + s.items.reduce((iSum, item) => iSum + item.quantity, 0),
    0
  );
}

export function calculateCOGS(sales: Sale[], products?: Product[]): number {
  const productMap = products ? new Map(products.map((p) => [p.id, p])) : undefined;
  return getCompletedSales(sales).reduce((sum, sale) => {
    const saleCost = sale.items.reduce((iSum, item) => {
      const unitCost =
        item.costPrice > 0
          ? item.costPrice
          : (productMap?.get(item.productId)?.costPrice ?? 0);
      return iSum + item.quantity * unitCost;
    }, 0);
    return sum + saleCost;
  }, 0);
}

export function calculateGrossProfit(revenue: number, cogs: number): number {
  return revenue - cogs;
}

export function calculateTotalExpenses(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function calculateEstimatedProfit(
  sales: Sale[],
  expenses: Expense[],
  products?: Product[]
): {
  revenue: number;
  cogs: number;
  grossProfit: number;
  totalExpenses: number;
  estimatedProfit: number;
} {
  const revenue = calculateRevenue(sales);
  const cogs = calculateCOGS(sales, products);
  const grossProfit = calculateGrossProfit(revenue, cogs);
  const totalExpenses = calculateTotalExpenses(expenses);
  const estimatedProfit = grossProfit - totalExpenses;

  return {
    revenue,
    cogs,
    grossProfit,
    totalExpenses,
    estimatedProfit,
  };
}

export function calculateInventoryValue(products: Product[]): number {
  return products
    .filter((p) => p.status !== 'Archived')
    .reduce((sum, p) => sum + p.quantity * p.costPrice, 0);
}

export function calculateRetailInventoryValue(products: Product[]): number {
  return products
    .filter((p) => p.status !== 'Archived')
    .reduce((sum, p) => sum + p.quantity * p.sellingPrice, 0);
}

export function calculateAverageOrderValue(sales: Sale[]): number {
  const completed = getCompletedSales(sales);
  if (completed.length === 0) return 0;
  return calculateRevenue(completed) / completed.length;
}

export function calculatePayrollPay(params: {
  basicSalary: number;
  allowances: number;
  bonus: number;
  deductions: number;
}): { grossPay: number; netPay: number } {
  const grossPay = Math.max(0, params.basicSalary + params.allowances + params.bonus);
  const netPay = Math.max(0, grossPay - params.deductions);
  return { grossPay, netPay };
}

export function getCustomerMetrics(customerId: string, sales: Sale[]) {
  const customerSales = getCompletedSales(sales).filter((s) => s.customerId === customerId);
  const totalTransactions = customerSales.length;
  const totalSpending = customerSales.reduce((sum, s) => sum + s.total, 0);
  const sortedDates = customerSales.map((s) => s.date).sort((a, b) => b.localeCompare(a));
  const lastPurchaseDate = sortedDates[0] ?? null;

  return {
    totalTransactions,
    totalSpending,
    lastPurchaseDate,
  };
}

export function getStaffSalesMetrics(staffId: string, sales: Sale[]) {
  const staffSales = getCompletedSales(sales).filter((s) => s.staffId === staffId);
  return {
    transactionsCount: staffSales.length,
    totalRevenue: staffSales.reduce((sum, s) => sum + s.total, 0),
    unitsSold: calculateUnitsSold(staffSales),
  };
}

export function getSupplierPurchaseMetrics(supplierId: string, purchases: PurchaseOrder[]) {
  const validPOs = purchases.filter(
    (po) => po.supplierId === supplierId && po.deliveryStatus !== 'Cancelled'
  );
  return {
    totalOrders: validPOs.length,
    totalPurchaseValue: validPOs.reduce((sum, po) => sum + po.totalAmount, 0),
  };
}

export function getSalesByCategory(sales: Sale[], products: Product[]) {
  const prodMap = new Map(products.map((p) => [p.id, p]));
  const categories: ProductCategory[] = ['Skincare', 'Makeup', 'Haircare', 'Accessories'];
  const totals = new Map<ProductCategory, { category: ProductCategory; revenue: number; units: number }>();

  for (const cat of categories) {
    totals.set(cat, { category: cat, revenue: 0, units: 0 });
  }

  for (const sale of getCompletedSales(sales)) {
    const ratio = sale.subtotal > 0 ? sale.total / sale.subtotal : 1;
    for (const item of sale.items) {
      const prod = prodMap.get(item.productId);
      const cat: ProductCategory = prod?.category ?? 'Accessories';
      const entry = totals.get(cat)!;
      entry.revenue += Math.round(item.lineTotal * ratio);
      entry.units += item.quantity;
    }
  }

  return Array.from(totals.values());
}

export function getBestSellingProducts(sales: Sale[], products: Product[], limit = 6) {
  const prodMap = new Map(products.map((p) => [p.id, p]));
  const stats = new Map<
    string,
    { productId: string; sku: string; name: string; category: string; unitsSold: number; revenue: number }
  >();

  for (const sale of getCompletedSales(sales)) {
    const ratio = sale.subtotal > 0 ? sale.total / sale.subtotal : 1;
    for (const item of sale.items) {
      const prod = prodMap.get(item.productId);
      const existing = stats.get(item.productId) ?? {
        productId: item.productId,
        sku: item.sku,
        name: item.productName,
        category: prod?.category ?? 'Other',
        unitsSold: 0,
        revenue: 0,
      };
      existing.unitsSold += item.quantity;
      existing.revenue += Math.round(item.lineTotal * ratio);
      stats.set(item.productId, existing);
    }
  }

  return Array.from(stats.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}
