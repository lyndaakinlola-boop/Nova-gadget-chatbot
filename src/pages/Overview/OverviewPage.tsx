import React, { useMemo, useState } from 'react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  DollarSign,
  Package,
  PackagePlus,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useBusiness } from '../../context/BusinessContext';
import {
  calculateEstimatedProfit,
  calculateInventoryValue,
  getBestSellingProducts,
  getCompletedSales,
  getSalesByCategory,
  getStockStatus,
} from '../../services/calculations/businessCalculations';
import {
  BUSINESS_CURRENT_DATE,
  formatCompactCurrency,
  formatCurrency,
  formatDate,
  isDateInRange,
} from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { DateRangeSelector } from '../../components/ui/DateRangeSelector';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { ImportType } from '../../services/imports/importService';

const TIP_STORAGE_KEY = 'glow_beauty_intro_tip_dismissed';
const CATEGORY_COLORS = ['#C6A46A', '#302820', '#27845B', '#C58A32'];

export const OverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { openImportModal } = useOutletContext<{
    openImportModal: (type?: ImportType | null) => void;
  }>();
  const {
    settings,
    products,
    customers,
    suppliers,
    sales,
    expenses,
    staff,
    stockMovements,
    notifications,
    activityLogs,
    dateRange,
    setDateRange,
  } = useBusiness();

  const [trendGranularity, setTrendGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [tipDismissed, setTipDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(TIP_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const dismissTip = () => {
    setTipDismissed(true);
    try {
      localStorage.setItem(TIP_STORAGE_KEY, 'true');
    } catch {
      // ignore
    }
  };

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

  const inventoryValue = useMemo(() => calculateInventoryValue(products), [products]);

  const trendData = useMemo(() => {
    const buckets = new Map<string, { label: string; sortKey: string; revenue: number; orders: number }>();

    for (const s of completedSales) {
      let sortKey = s.date;
      let label = formatDate(s.date, 'DD MMM YYYY').slice(0, 6);

      if (trendGranularity === 'weekly') {
        const d = new Date(`${s.date}T00:00:00`);
        const day = d.getDay();
        const monday = new Date(d);
        monday.setDate(d.getDate() - ((day + 6) % 7));
        sortKey = monday.toISOString().slice(0, 10);
        label = `Wk ${sortKey.slice(5)}`;
      } else if (trendGranularity === 'monthly') {
        sortKey = s.date.slice(0, 7);
        label = sortKey;
      }

      const prev = buckets.get(sortKey) ?? { label, sortKey, revenue: 0, orders: 0 };
      prev.revenue += s.total;
      prev.orders += 1;
      buckets.set(sortKey, prev);
    }

    return Array.from(buckets.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [completedSales, trendGranularity]);

  const categoryData = useMemo(
    () => getSalesByCategory(filteredSales, products),
    [filteredSales, products]
  );

  const bestSelling = useMemo(
    () => getBestSellingProducts(filteredSales, products, 5),
    [filteredSales, products]
  );

  const lowStockProducts = useMemo(
    () =>
      products
        .filter((p) => p.status !== 'Archived' && p.quantity <= p.minimumStock)
        .sort((a, b) => a.quantity - b.quantity)
        .slice(0, 6),
    [products]
  );

  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers]);
  const staffMap = useMemo(() => new Map(staff.map((s) => [s.id, s])), [staff]);
  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const supplierMap = useMemo(() => new Map(suppliers.map((s) => [s.id, s])), [suppliers]);

  const recentlyAddedStock = useMemo(() => {
    return stockMovements
      .filter(
        (m) =>
          m.quantityChange > 0 &&
          (m.movementType === 'Purchase received' ||
            m.movementType === 'Restock' ||
            m.movementType === 'Opening stock')
      )
      .slice(0, 6)
      .map((m) => {
        const prod = productMap.get(m.productId);
        const supId = m.supplierId ?? prod?.supplierId;
        const supplierName = supId ? supplierMap.get(supId)?.companyName ?? 'Store Supplier' : 'Store Inventory';
        return {
          movement: m,
          product: prod,
          category: prod?.category ?? 'Skincare',
          supplierName,
          availableStock: prod?.quantity ?? m.newStock,
          status: prod ? getStockStatus(prod) : 'In Stock',
        };
      });
  }, [stockMovements, productMap, supplierMap]);

  const recentSales = useMemo(() => sales.slice(0, 6), [sales]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">
            Good afternoon, {settings.name}
          </h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Business Overview • {formatDate(BUSINESS_CURRENT_DATE, settings.dateFormat)} •{' '}
            {settings.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <DateRangeSelector value={dateRange} onChange={setDateRange} />
          <button
            type="button"
            onClick={() => openImportModal(null)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E7DED1] bg-white px-3.5 py-2 text-sm font-medium text-[#302820] shadow-xs hover:bg-[#F3EDE2]/60"
          >
            <Upload className="h-4 w-4 text-[#A98245]" />
            Import Data
          </button>
        </div>
      </div>

      {/* Prominent Primary CTA: Record a Sale */}
      <div className="animate-cta-in flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7DED1] bg-white px-4 py-3.5 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C6A46A]/15 text-[#A98245]">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#302820]">Counter Checkout Ready</p>
            <p className="text-xs text-[#8A7B6B]">
              Process a customer purchase and update inventory &amp; revenue in real time.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/sales?action=record')}
          className="cta-record-sale group inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-xl border border-[#A98245]/50 bg-[#C6A46A] px-8 py-4 text-base sm:text-[17px] font-bold tracking-tight text-[#302820] shadow-md transition-all duration-200 hover:-translate-y-1 hover:bg-[#B89355] hover:shadow-xl active:translate-y-0 active:scale-[0.98]"
        >
          <ShoppingBag className="cta-record-sale-icon h-5 w-5 text-[#302820] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6" />
          <span>Record a Sale</span>
        </button>
      </div>

      {/* Dismissible Introductory Tip */}
      {!tipDismissed && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C6A46A]/40 bg-[#F3EDE2] px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#C6A46A] text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <p className="text-sm text-[#302820]">
              <strong>Interactive Demo:</strong> Try recording a new sale or receiving stock to watch inventory levels,
              customer spending, and revenue reports update automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={dismissTip}
            className="rounded-lg p-1 text-[#8A7B6B] hover:bg-white/60 hover:text-[#302820]"
            aria-label="Dismiss tip"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 4 Main KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Revenue"
          value={formatCurrency(financials.revenue)}
          subtitle={`Target: ${formatCurrency(settings.monthlySalesTarget)} / month`}
          icon={DollarSign}
          tone="gold"
          onClick={() => navigate('/sales')}
        />
        <KpiCard
          title="Total Sales"
          value={String(completedSales.length)}
          subtitle={`${filteredSales.length - completedSales.length} cancelled in selected range`}
          icon={ShoppingBag}
          tone="espresso"
          onClick={() => navigate('/sales')}
        />
        <KpiCard
          title="Estimated Profit"
          value={formatCurrency(financials.estimatedProfit)}
          subtitle={`Gross profit ${formatCurrency(financials.grossProfit)} − Expenses ${formatCurrency(financials.totalExpenses)}`}
          icon={TrendingUp}
          tone={financials.estimatedProfit >= 0 ? 'green' : 'red'}
          onClick={() => navigate('/reports?tab=financial')}
        />
        <KpiCard
          title="Inventory Value"
          value={formatCurrency(inventoryValue)}
          subtitle={`${products.filter((p) => p.status !== 'Archived').length} active SKUs valued at cost`}
          icon={Package}
          tone="amber"
          onClick={() => navigate('/inventory')}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue Trend Chart */}
        <div className="rounded-xl border border-[#E7DED1] bg-white p-5 shadow-xs lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#302820]">Revenue Trend</h2>
              <p className="text-xs text-[#8A7B6B]">
                Completed sales revenue over the selected period
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#E7DED1] bg-[#FAF7F0] p-0.5 text-xs">
              {(['daily', 'weekly', 'monthly'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setTrendGranularity(g)}
                  className={`rounded-md px-2.5 py-1 font-medium capitalize transition ${
                    trendGranularity === g
                      ? 'bg-white text-[#A98245] shadow-xs'
                      : 'text-[#8A7B6B] hover:text-[#302820]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            {trendData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-[#8A7B6B]">
                No completed sales in this date range.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revGradGold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C6A46A" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#C6A46A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7DED1" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#8A7B6B' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#8A7B6B' }}
                    tickFormatter={(v) => formatCompactCurrency(Number(v))}
                  />
                  <Tooltip
                    formatter={(val) => [formatCurrency(Number(val)), 'Revenue']}
                    contentStyle={{
                      borderRadius: '8px',
                      borderColor: '#E7DED1',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#C6A46A"
                    strokeWidth={2.2}
                    fill="url(#revGradGold)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Sales by Category */}
        <div className="rounded-xl border border-[#E7DED1] bg-white p-5 shadow-xs">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-[#302820]">Sales by Category</h2>
            <p className="text-xs text-[#8A7B6B]">Revenue contribution across store lines</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7DED1" horizontal={false} />
                <XAxis
                  type="number"
                  tick={{ fontSize: 11, fill: '#8A7B6B' }}
                  tickFormatter={(v) => formatCompactCurrency(Number(v))}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={82}
                  tick={{ fontSize: 12, fill: '#302820' }}
                />
                <Tooltip
                  formatter={(val) => [formatCurrency(Number(val)), 'Revenue']}
                  contentStyle={{ borderRadius: '8px', borderColor: '#E7DED1', fontSize: '12px' }}
                />
                <Bar dataKey="revenue" radius={[0, 6, 6, 0]}>
                  {categoryData.map((_, idx) => (
                    <Cell key={idx} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recently Added Stock (Dedicated Section) */}
      <div className="rounded-xl border border-[#E7DED1] bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DED1] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#27845B]/10 text-[#27845B]">
              <PackagePlus className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-[#302820]">Recently Added Stock</h2>
              <p className="text-xs text-[#8A7B6B]">
                Latest supplier deliveries and inventory replenishments (separate from sales)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/inventory')}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#A98245] hover:underline"
          >
            View All Inventory <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF7F0] text-xs text-[#8A7B6B]">
              <tr>
                <th className="px-4 py-2.5 font-medium">Product</th>
                <th className="px-4 py-2.5 font-medium">SKU</th>
                <th className="px-4 py-2.5 font-medium">Category</th>
                <th className="px-4 py-2.5 font-medium">Qty Received</th>
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-4 py-2.5 font-medium">Supplier</th>
                <th className="px-4 py-2.5 font-medium">Available Stock</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DED1]">
              {recentlyAddedStock.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-sm text-[#8A7B6B]">
                    No stock receipts recorded yet.
                  </td>
                </tr>
              ) : (
                recentlyAddedStock.map((entry) => (
                  <tr
                    key={entry.movement.id}
                    onClick={() => navigate(`/inventory?search=${encodeURIComponent(entry.movement.sku)}`)}
                    className="cursor-pointer hover:bg-[#FAF7F0]"
                  >
                    <td className="px-4 py-2.5 font-medium text-[#302820]">
                      {entry.movement.productName}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#8A7B6B]">
                      {entry.movement.sku}
                    </td>
                    <td className="px-4 py-2.5 text-[#8A7B6B]">{entry.category}</td>
                    <td className="px-4 py-2.5 font-semibold text-[#27845B]">
                      +{entry.movement.quantityChange} units
                    </td>
                    <td className="px-4 py-2.5 text-[#8A7B6B] whitespace-nowrap">
                      {formatDate(entry.movement.date, settings.dateFormat)}
                    </td>
                    <td className="px-4 py-2.5 text-[#8A7B6B]">{entry.supplierName}</td>
                    <td className="px-4 py-2.5 font-semibold text-[#302820]">
                      {entry.availableStock} units
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={entry.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Best-Selling Products & Low Stock */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Best-Selling Products */}
        <div className="rounded-xl border border-[#E7DED1] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E7DED1] px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-[#302820]">Best-Selling Products</h2>
              <p className="text-xs text-[#8A7B6B]">Top performers by revenue in selected range</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/reports?tab=sales')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#A98245] hover:underline"
            >
              Full Report <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="divide-y divide-[#E7DED1]">
            {bestSelling.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-[#8A7B6B]">
                No product sales recorded in this range.
              </p>
            ) : (
              bestSelling.map((item, idx) => (
                <button
                  key={item.productId}
                  type="button"
                  onClick={() => navigate(`/inventory?search=${encodeURIComponent(item.sku)}`)}
                  className="flex w-full items-center justify-between px-5 py-3 text-left hover:bg-[#FAF7F0]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F3EDE2] text-xs font-semibold text-[#302820]">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#302820]">{item.name}</p>
                      <p className="text-xs text-[#8A7B6B]">
                        {item.sku} • {item.unitsSold} units sold
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-[#302820]">
                    {formatCurrency(item.revenue)}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Products */}
        <div className="rounded-xl border border-[#E7DED1] bg-white shadow-xs">
          <div className="flex items-center justify-between border-b border-[#E7DED1] px-5 py-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#C58A32]" />
              <div>
                <h2 className="text-base font-semibold text-[#302820]">Low Stock Alerts</h2>
                <p className="text-xs text-[#8A7B6B]">Products at or below minimum threshold</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/inventory?filter=low_stock')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#A98245] hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF7F0] text-xs text-[#8A7B6B]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Product</th>
                  <th className="px-4 py-2.5 font-medium">Stock</th>
                  <th className="px-4 py-2.5 font-medium">Min</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DED1]">
                {lowStockProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-sm text-[#8A7B6B]">
                      All products are adequately stocked.
                    </td>
                  </tr>
                ) : (
                  lowStockProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF7F0]">
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-[#302820]">{p.name}</p>
                        <p className="text-xs text-[#8A7B6B]">{p.sku}</p>
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-[#302820]">{p.quantity}</td>
                      <td className="px-4 py-2.5 text-[#8A7B6B]">{p.minimumStock}</td>
                      <td className="px-4 py-2.5">
                        <StatusBadge status={getStockStatus(p)} />
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/inventory?search=${encodeURIComponent(p.sku)}`)}
                          className="text-xs font-medium text-[#A98245] hover:underline"
                        >
                          View Product
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Latest Sales & Recent Activity + Notifications */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Latest Sales */}
        <div className="rounded-xl border border-[#E7DED1] bg-white shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between border-b border-[#E7DED1] px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-[#302820]">Latest Sales</h2>
              <p className="text-xs text-[#8A7B6B]">Latest store counter customer transactions</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/sales')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#A98245] hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF7F0] text-xs text-[#8A7B6B]">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Transaction</th>
                  <th className="px-4 py-2.5 font-medium">Customer</th>
                  <th className="px-4 py-2.5 font-medium">Amount</th>
                  <th className="px-4 py-2.5 font-medium">Staff</th>
                  <th className="px-4 py-2.5 font-medium">Date</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DED1]">
                {recentSales.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => navigate(`/sales?search=${encodeURIComponent(s.id)}`)}
                    className="cursor-pointer hover:bg-[#FAF7F0]"
                  >
                    <td className="px-4 py-2.5 font-medium text-[#A98245]">{s.id}</td>
                    <td className="px-4 py-2.5 text-[#302820]">
                      {s.customerId ? customerMap.get(s.customerId)?.fullName ?? s.customerId : 'Walk-in Customer'}
                    </td>
                    <td className="px-4 py-2.5 font-semibold text-[#302820]">
                      {formatCurrency(s.total)}
                    </td>
                    <td className="px-4 py-2.5 text-[#8A7B6B]">
                      {staffMap.get(s.staffId)?.fullName ?? s.staffId}
                    </td>
                    <td className="px-4 py-2.5 text-[#8A7B6B]">
                      {formatDate(s.date, settings.dateFormat)}
                    </td>
                    <td className="px-4 py-2.5">
                      <StatusBadge status={s.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity & Alerts */}
        <div className="space-y-6">
          <div className="rounded-xl border border-[#E7DED1] bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#302820]">Recent Activity</h2>
            </div>
            <div className="space-y-3">
              {activityLogs.slice(0, 5).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C6A46A]" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-[#302820]">{act.action}</p>
                    <p className="text-[#8A7B6B]">{act.description}</p>
                    <p className="mt-0.5 text-[11px] text-[#8A7B6B]">
                      {act.staffName} • {formatDate(act.date, settings.dateFormat)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E7DED1] bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#A98245]" />
              <h2 className="text-base font-semibold text-[#302820]">Director Alerts</h2>
            </div>
            <div className="space-y-2.5">
              {notifications.filter((n) => !n.read).slice(0, 4).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => n.link && navigate(n.link)}
                  className="block w-full rounded-lg border border-[#E7DED1] bg-[#FAF7F0] p-2.5 text-left hover:bg-[#F3EDE2]"
                >
                  <p className="text-xs font-semibold text-[#302820]">{n.title}</p>
                  <p className="mt-0.5 text-[11px] text-[#8A7B6B]">{n.message}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
