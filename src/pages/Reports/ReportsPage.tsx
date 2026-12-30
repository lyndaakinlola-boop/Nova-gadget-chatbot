import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Download,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useBusiness } from '../../context/BusinessContext';
import {
  calculateAverageOrderValue,
  calculateEstimatedProfit,
  calculateInventoryValue,
  calculateRetailInventoryValue,
  getBestSellingProducts,
  getCompletedSales,
  getCustomerMetrics,
  getSalesByCategory,
  getStaffSalesMetrics,
} from '../../services/calculations/businessCalculations';
import {
  BUSINESS_CURRENT_DATE,
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  isDateInRange,
} from '../../utils/formatters';
import { DateRangeSelector } from '../../components/ui/DateRangeSelector';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { exportToCSV, exportToExcel } from '../../services/exports/exportService';
import type { ExpenseCategory, PaymentMethod } from '../../types';

type ReportTab = 'sales' | 'inventory' | 'customers' | 'staff' | 'financial';

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Rent',
  'Electricity',
  'Internet',
  'Logistics',
  'Packaging',
  'Marketing',
  'Cleaning',
  'Maintenance',
  'Miscellaneous',
];

export const ReportsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    settings,
    sales,
    products,
    customers,
    staff,
    attendance,
    expenses,
    stockMovements,
    dateRange,
    setDateRange,
    addExpense,
    deleteExpense,
    addToast,
  } = useBusiness();

  const [activeTab, setActiveTab] = useState<ReportTab>(
    (searchParams.get('tab') as ReportTab) || 'sales'
  );
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [expDesc, setExpDesc] = useState('');
  const [expCat, setExpCat] = useState<ExpenseCategory>('Miscellaneous');
  const [expAmount, setExpAmount] = useState(0);
  const [expDate, setExpDate] = useState(BUSINESS_CURRENT_DATE);
  const [expMethod, setExpMethod] = useState<PaymentMethod>('Cash');

  useEffect(() => {
    const tab = searchParams.get('tab') as ReportTab | null;
    if (tab && ['sales', 'inventory', 'customers', 'staff', 'financial'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const filteredSales = useMemo(
    () => sales.filter((s) => isDateInRange(s.date, dateRange)),
    [sales, dateRange]
  );
  const filteredExpenses = useMemo(
    () => expenses.filter((e) => isDateInRange(e.date, dateRange)),
    [expenses, dateRange]
  );

  const completedSales = useMemo(() => getCompletedSales(filteredSales), [filteredSales]);
  const financials = useMemo(
    () => calculateEstimatedProfit(filteredSales, filteredExpenses, products),
    [filteredSales, filteredExpenses, products]
  );
  const aov = useMemo(() => calculateAverageOrderValue(filteredSales), [filteredSales]);
  const categoryData = useMemo(
    () => getSalesByCategory(filteredSales, products),
    [filteredSales, products]
  );
  const bestSelling = useMemo(
    () => getBestSellingProducts(filteredSales, products, 10),
    [filteredSales, products]
  );

  const staffPerformance = useMemo(
    () =>
      staff.map((st) => ({
        ...st,
        salesMetrics: getStaffSalesMetrics(st.id, filteredSales),
        presentCount: attendance.filter(
          (a) => a.employeeId === st.id && isDateInRange(a.date, dateRange) && a.status === 'Present'
        ).length,
        lateCount: attendance.filter(
          (a) => a.employeeId === st.id && isDateInRange(a.date, dateRange) && a.status === 'Late'
        ).length,
      })),
    [staff, filteredSales, attendance, dateRange]
  );

  const topCustomers = useMemo(
    () =>
      customers
        .map((c) => ({ ...c, metrics: getCustomerMetrics(c.id, filteredSales) }))
        .filter((c) => c.metrics.totalTransactions > 0)
        .sort((a, b) => b.metrics.totalSpending - a.metrics.totalSpending)
        .slice(0, 15),
    [customers, filteredSales]
  );

  const handleExportReport = (format: 'csv' | 'xlsx') => {
    let rows: Array<Record<string, unknown>> = [];
    if (activeTab === 'sales') {
      rows = bestSelling.map((p) => ({
        SKU: p.sku,
        Product: p.name,
        Category: p.category,
        'Units Sold': p.unitsSold,
        Revenue: p.revenue,
      }));
    } else if (activeTab === 'inventory') {
      rows = products.map((p) => ({
        SKU: p.sku,
        Name: p.name,
        Category: p.category,
        Quantity: p.quantity,
        'Cost Price': p.costPrice,
        'Cost Valuation': p.quantity * p.costPrice,
        'Retail Valuation': p.quantity * p.sellingPrice,
      }));
    } else if (activeTab === 'customers') {
      rows = topCustomers.map((c) => ({
        ID: c.id,
        Name: c.fullName,
        Type: c.customerType,
        Transactions: c.metrics.totalTransactions,
        Spending: c.metrics.totalSpending,
      }));
    } else if (activeTab === 'staff') {
      rows = staffPerformance.map((s) => ({
        ID: s.id,
        Name: s.fullName,
        Role: s.role,
        'Sales Count': s.salesMetrics.transactionsCount,
        'Sales Revenue': s.salesMetrics.totalRevenue,
        Present: s.presentCount,
        Late: s.lateCount,
      }));
    } else {
      rows = [
        { Metric: 'Revenue', Amount: financials.revenue },
        { Metric: 'Cost of Goods Sold (COGS)', Amount: financials.cogs },
        { Metric: 'Gross Profit', Amount: financials.grossProfit },
        { Metric: 'Operating Expenses', Amount: financials.totalExpenses },
        { Metric: 'Estimated Profit', Amount: financials.estimatedProfit },
      ];
    }

    const name = `glow-beauty-${activeTab}-report`;
    if (format === 'csv') exportToCSV(rows, `${name}.csv`);
    else exportToExcel(rows, `${name}.xlsx`, activeTab);
    addToast({ type: 'success', title: `Exported ${activeTab} report` });
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (expAmount <= 0) return;
    await addExpense({
      description: expDesc.trim(),
      category: expCat,
      amount: expAmount,
      date: expDate,
      paymentMethod: expMethod,
      paymentStatus: 'Paid',
    });
    addToast({ type: 'success', title: 'Expense recorded' });
    setExpenseModalOpen(false);
    setExpDesc('');
    setExpAmount(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">
            Reports &amp; Analytics
          </h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Real-time business intelligence calculated directly from your local ledger.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <DateRangeSelector value={dateRange} onChange={setDateRange} />
          <button
            type="button"
            onClick={() => handleExportReport('csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" /> CSV
          </button>
          <button
            type="button"
            onClick={() => handleExportReport('xlsx')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" /> Excel
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#302820] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#463B30]"
          >
            <Printer className="h-4 w-4" /> Print Report
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E7DED1] pb-2 no-print">
        {(
          [
            ['sales', 'Sales Reports'],
            ['inventory', 'Inventory Reports'],
            ['customers', 'Customer Reports'],
            ['staff', 'Staff Reports'],
            ['financial', 'Financial & Expenses'],
          ] as Array<[ReportTab, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeTab === key
                ? 'bg-[#C6A46A] text-white'
                : 'bg-white text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* SALES TAB */}
      {activeTab === 'sales' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E7DED1] bg-white p-5">
              <p className="text-xs font-medium text-[#8A7B6B]">Completed Revenue</p>
              <p className="mt-1 text-2xl font-bold text-[#302820]">
                {formatCurrency(financials.revenue)}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7DED1] bg-white p-5">
              <p className="text-xs font-medium text-[#8A7B6B]">Completed Transactions</p>
              <p className="mt-1 text-2xl font-bold text-[#302820]">{completedSales.length}</p>
            </div>
            <div className="rounded-xl border border-[#E7DED1] bg-white p-5">
              <p className="text-xs font-medium text-[#8A7B6B]">Average Order Value</p>
              <p className="mt-1 text-2xl font-bold text-[#C6A46A]">{formatCurrency(aov)}</p>
            </div>
          </div>

          <div className="rounded-xl border border-[#E7DED1] bg-white p-5">
            <h2 className="mb-4 text-base font-semibold text-[#302820]">Revenue by Category</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7DED1" vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#302820' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#8A7B6B' }}
                    tickFormatter={(v) => formatCompactCurrency(Number(v))}
                  />
                  <Tooltip formatter={(v) => [formatCurrency(Number(v)), 'Revenue']} />
                  <Bar
                    dataKey="revenue"
                    fill="#C6A46A"
                    radius={[6, 6, 0, 0]}
                    onClick={() => navigate('/inventory')}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E7DED1] bg-white">
            <div className="border-b border-[#E7DED1] px-5 py-3.5">
              <h3 className="text-base font-semibold text-[#302820]">Best-Selling Products</h3>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF7F0] text-xs text-[#8A7B6B]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">SKU</th>
                  <th className="px-4 py-2.5 font-medium">Product</th>
                  <th className="px-4 py-2.5 font-medium">Category</th>
                  <th className="px-4 py-2.5 font-medium">Units Sold</th>
                  <th className="px-4 py-2.5 font-medium text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DED1]">
                {bestSelling.map((p) => (
                  <tr key={p.productId}>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#8A7B6B]">{p.sku}</td>
                    <td className="px-4 py-2.5 font-medium text-[#302820]">{p.name}</td>
                    <td className="px-4 py-2.5 text-[#8A7B6B]">{p.category}</td>
                    <td className="px-4 py-2.5">{p.unitsSold}</td>
                    <td className="px-4 py-2.5 text-right font-semibold">{formatCurrency(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* INVENTORY TAB */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#E7DED1] bg-white p-5">
              <p className="text-xs font-medium text-[#8A7B6B]">Inventory Cost Valuation</p>
              <p className="mt-1 text-2xl font-bold text-[#302820]">
                {formatCurrency(calculateInventoryValue(products))}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7DED1] bg-white p-5">
              <p className="text-xs font-medium text-[#8A7B6B]">Potential Retail Valuation</p>
              <p className="mt-1 text-2xl font-bold text-[#27845B]">
                {formatCurrency(calculateRetailInventoryValue(products))}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7DED1] bg-white p-5">
              <p className="text-xs font-medium text-[#8A7B6B]">Damaged Stock Movements</p>
              <p className="mt-1 text-2xl font-bold text-[#C94C4C]">
                {stockMovements.filter((m) => m.movementType === 'Damaged stock').length}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E7DED1] bg-white">
            <div className="border-b border-[#E7DED1] px-5 py-3.5">
              <h3 className="text-base font-semibold text-[#302820]">Recent Stock Movement Ledger</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF7F0] text-xs text-[#8A7B6B]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Product</th>
                    <th className="px-4 py-2.5 font-medium">Type</th>
                    <th className="px-4 py-2.5 font-medium">Change</th>
                    <th className="px-4 py-2.5 font-medium">Balance</th>
                    <th className="px-4 py-2.5 font-medium">Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DED1]">
                  {stockMovements.slice(0, 20).map((m) => (
                    <tr key={m.id}>
                      <td className="px-4 py-2.5 text-[#8A7B6B]">
                        {formatDate(m.date, settings.dateFormat)}
                      </td>
                      <td className="px-4 py-2.5 font-medium text-[#302820]">
                        {m.productName} ({m.sku})
                      </td>
                      <td className="px-4 py-2.5 text-[#8A7B6B]">{m.movementType}</td>
                      <td
                        className={`px-4 py-2.5 font-semibold ${
                          m.quantityChange >= 0 ? 'text-[#27845B]' : 'text-[#C94C4C]'
                        }`}
                      >
                        {m.quantityChange >= 0 ? `+${m.quantityChange}` : m.quantityChange}
                      </td>
                      <td className="px-4 py-2.5 text-[#302820]">
                        {m.previousStock} → {m.newStock}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-[#8A7B6B]">{m.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMERS TAB */}
      {activeTab === 'customers' && (
        <div className="overflow-hidden rounded-xl border border-[#E7DED1] bg-white">
          <div className="border-b border-[#E7DED1] px-5 py-3.5">
            <h3 className="text-base font-semibold text-[#302820]">Top Customers by Spending</h3>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF7F0] text-xs text-[#8A7B6B]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Customer</th>
                <th className="px-4 py-2.5 font-medium">Type</th>
                <th className="px-4 py-2.5 font-medium">Transactions</th>
                <th className="px-4 py-2.5 font-medium text-right">Total Spending</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DED1]">
              {topCustomers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-2.5 font-medium text-[#302820]">{c.fullName}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={c.customerType} /></td>
                  <td className="px-4 py-2.5">{c.metrics.totalTransactions}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-[#27845B]">
                    {formatCurrency(c.metrics.totalSpending)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* STAFF TAB */}
      {activeTab === 'staff' && (
        <div className="overflow-hidden rounded-xl border border-[#E7DED1] bg-white">
          <div className="border-b border-[#E7DED1] px-5 py-3.5">
            <h3 className="text-base font-semibold text-[#302820]">
              Staff Sales &amp; Attendance Summary
            </h3>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF7F0] text-xs text-[#8A7B6B]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Employee</th>
                <th className="px-4 py-2.5 font-medium">Role</th>
                <th className="px-4 py-2.5 font-medium">Present Days</th>
                <th className="px-4 py-2.5 font-medium">Late Arrivals</th>
                <th className="px-4 py-2.5 font-medium">Sales Count</th>
                <th className="px-4 py-2.5 font-medium text-right">Sales Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DED1]">
              {staffPerformance.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2.5 font-medium text-[#302820]">{s.fullName}</td>
                  <td className="px-4 py-2.5 text-[#8A7B6B]">{s.role}</td>
                  <td className="px-4 py-2.5 text-[#27845B] font-medium">{s.presentCount}</td>
                  <td className="px-4 py-2.5 text-[#C58A32] font-medium">{s.lateCount}</td>
                  <td className="px-4 py-2.5">{s.salesMetrics.transactionsCount}</td>
                  <td className="px-4 py-2.5 text-right font-semibold">
                    {formatCurrency(s.salesMetrics.totalRevenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FINANCIAL & EXPENSES TAB */}
      {activeTab === 'financial' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border border-[#E7DED1] bg-white p-4">
              <p className="text-xs text-[#8A7B6B]">Revenue</p>
              <p className="mt-1 text-lg font-bold text-[#302820]">{formatCurrency(financials.revenue)}</p>
            </div>
            <div className="rounded-xl border border-[#E7DED1] bg-white p-4">
              <p className="text-xs text-[#8A7B6B]">COGS</p>
              <p className="mt-1 text-lg font-bold text-[#C94C4C]">{formatCurrency(financials.cogs)}</p>
            </div>
            <div className="rounded-xl border border-[#E7DED1] bg-white p-4">
              <p className="text-xs text-[#8A7B6B]">Gross Profit</p>
              <p className="mt-1 text-lg font-bold text-[#C6A46A]">{formatCurrency(financials.grossProfit)}</p>
            </div>
            <div className="rounded-xl border border-[#E7DED1] bg-white p-4">
              <p className="text-xs text-[#8A7B6B]">Operating Expenses</p>
              <p className="mt-1 text-lg font-bold text-[#C58A32]">{formatCurrency(financials.totalExpenses)}</p>
            </div>
            <div className="rounded-xl border border-[#E7DED1] bg-white p-4">
              <p className="text-xs text-[#8A7B6B]">Estimated Profit</p>
              <p
                className={`mt-1 text-lg font-bold ${
                  financials.estimatedProfit >= 0 ? 'text-[#27845B]' : 'text-[#C94C4C]'
                }`}
              >
                {formatCurrency(financials.estimatedProfit)}
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-[#E7DED1] bg-white">
            <div className="flex items-center justify-between border-b border-[#E7DED1] px-5 py-3.5">
              <h3 className="text-base font-semibold text-[#302820]">Business Expenses</h3>
              <button
                type="button"
                onClick={() => setExpenseModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A46A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#A98245] no-print"
              >
                <Plus className="h-3.5 w-3.5" /> Add Expense
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FAF7F0] text-xs text-[#8A7B6B]">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">ID</th>
                    <th className="px-4 py-2.5 font-medium">Description</th>
                    <th className="px-4 py-2.5 font-medium">Category</th>
                    <th className="px-4 py-2.5 font-medium">Date</th>
                    <th className="px-4 py-2.5 font-medium">Method</th>
                    <th className="px-4 py-2.5 font-medium text-right">Amount</th>
                    <th className="px-4 py-2.5 font-medium text-right no-print">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DED1]">
                  {filteredExpenses.map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-2.5 font-mono text-xs text-[#8A7B6B]">{e.id}</td>
                      <td className="px-4 py-2.5 font-medium text-[#302820]">{e.description}</td>
                      <td className="px-4 py-2.5 text-[#8A7B6B]">{e.category}</td>
                      <td className="px-4 py-2.5 text-[#8A7B6B]">
                        {formatDate(e.date, settings.dateFormat)}
                      </td>
                      <td className="px-4 py-2.5 text-[#8A7B6B]">{e.paymentMethod}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-[#302820]">
                        {formatCurrency(e.amount)}
                      </td>
                      <td className="px-4 py-2.5 text-right no-print">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteExpense(e.id);
                            addToast({ type: 'info', title: 'Expense deleted' });
                          }}
                          className="rounded p-1 text-[#8A7B6B] hover:bg-[#C94C4C]/10 hover:text-[#C94C4C]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add Expense Modal */}
      <Modal
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        title="Record Business Expense"
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setExpenseModalOpen(false)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="expense-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              Save Expense
            </button>
          </>
        }
      >
        <form id="expense-form" onSubmit={handleAddExpense} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#302820]">Description *</label>
            <input
              type="text"
              required
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Category</label>
              <select
                value={expCat}
                onChange={(e) => setExpCat(e.target.value as ExpenseCategory)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Amount (₦) *</label>
              <input
                type="number"
                min={1}
                required
                value={expAmount}
                onChange={(e) => setExpAmount(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Date</label>
              <input
                type="date"
                value={expDate}
                onChange={(e) => setExpDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Payment Method</label>
              <select
                value={expMethod}
                onChange={(e) => setExpMethod(e.target.value as PaymentMethod)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                <option value="Cash">Cash</option>
                <option value="POS">POS</option>
                <option value="Bank transfer">Bank transfer</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};
