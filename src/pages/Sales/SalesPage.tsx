import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  DollarSign,
  Download,
  Eye,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Upload,
  XCircle,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import {
  calculateAverageOrderValue,
  calculateRevenue,
  calculateUnitsSold,
  getCompletedSales,
} from '../../services/calculations/businessCalculations';
import {
  BUSINESS_CURRENT_DATE,
  formatCurrency,
  formatDate,
  formatDateTime,
} from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Pagination } from '../../components/ui/Pagination';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { Logo } from '../../components/ui/Logo';
import { exportToCSV, exportToExcel } from '../../services/exports/exportService';
import type { PaymentMethod, Sale } from '../../types';
import type { ImportType } from '../../services/imports/importService';

interface LineDraft {
  productId: string;
  quantity: number;
  unitPrice: number;
}

export const SalesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openImportModal } = useOutletContext<{
    openImportModal: (type?: ImportType | null) => void;
  }>();

  const {
    settings,
    sales,
    products,
    customers,
    staff,
    stockMovements,
    returns,
    recordSale,
    cancelSale,
    recordReturn,
    addToast,
  } = useBusiness();

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [methodFilter, setMethodFilter] = useState<string>('ALL');
  const [staffFilter, setStaffFilter] = useState<string>('ALL');
  const [productFilter, setProductFilter] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals
  const [recordOpen, setRecordOpen] = useState(searchParams.get('action') === 'record');
  const [viewSale, setViewSale] = useState<Sale | null>(null);
  const [receiptSale, setReceiptSale] = useState<Sale | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Sale | null>(null);
  const [returnTarget, setReturnTarget] = useState<Sale | null>(null);

  // Record Sale Form State
  const activeProducts = useMemo(
    () => products.filter((p) => p.status !== 'Archived'),
    [products]
  );
  const [saleCustomerId, setSaleCustomerId] = useState<string>('');
  const [saleStaffId, setSaleStaffId] = useState<string>('EMP-002');
  const [salePaymentMethod, setSalePaymentMethod] = useState<PaymentMethod>('POS');
  const [saleDate, setSaleDate] = useState<string>(BUSINESS_CURRENT_DATE);
  const [saleDiscount, setSaleDiscount] = useState<number>(0);
  const [saleNotes, setSaleNotes] = useState<string>('');
  const [saleProductQuery, setSaleProductQuery] = useState<string>('');
  const [saleLines, setSaleLines] = useState<LineDraft[]>([]);
  const [saleError, setSaleError] = useState<string | null>(null);
  const [submittingSale, setSubmittingSale] = useState(false);

  // Return Form State
  const [retProductId, setRetProductId] = useState('');
  const [retQty, setRetQty] = useState(1);
  const [retReason, setRetReason] = useState('');
  const [retStatus, setRetStatus] = useState<'Restocked' | 'Damaged'>('Restocked');
  const [retError, setRetError] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
    if (searchParams.get('action') === 'record') {
      setRecordOpen(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (recordOpen && saleLines.length === 0 && activeProducts.length > 0) {
      const firstInStock = activeProducts.find((p) => p.quantity > 0) ?? activeProducts[0];
      setSaleLines([
        { productId: firstInStock.id, quantity: 1, unitPrice: firstInStock.sellingPrice },
      ]);
    }
  }, [recordOpen, activeProducts, saleLines.length]);

  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c])), [customers]);
  const staffMap = useMemo(() => new Map(staff.map((s) => [s.id, s])), [staff]);
  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  const filteredSales = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sales
      .filter((s) => {
        if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
        if (methodFilter !== 'ALL' && s.paymentMethod !== methodFilter) return false;
        if (staffFilter !== 'ALL' && s.staffId !== staffFilter) return false;
        if (productFilter !== 'ALL' && !s.items.some((i) => i.productId === productFilter)) {
          return false;
        }
        if (startDate && s.date < startDate) return false;
        if (endDate && s.date > endDate) return false;
        if (q) {
          const custName = s.customerId ? customerMap.get(s.customerId)?.fullName ?? '' : 'walk-in';
          const matchesId = s.id.toLowerCase().includes(q);
          const matchesCust = custName.toLowerCase().includes(q);
          const matchesProd = s.items.some((i) => i.productName.toLowerCase().includes(q));
          if (!matchesId && !matchesCust && !matchesProd) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date_desc') return b.timestamp.localeCompare(a.timestamp);
        if (sortBy === 'date_asc') return a.timestamp.localeCompare(b.timestamp);
        if (sortBy === 'amount_desc') return b.total - a.total;
        return a.total - b.total;
      });
  }, [
    sales,
    search,
    statusFilter,
    methodFilter,
    staffFilter,
    productFilter,
    startDate,
    endDate,
    sortBy,
    customerMap,
  ]);

  const paginatedSales = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredSales.slice(start, start + pageSize);
  }, [filteredSales, page, pageSize]);

  const summary = useMemo(() => {
    const completed = getCompletedSales(filteredSales);
    return {
      revenue: calculateRevenue(filteredSales),
      count: completed.length,
      aov: calculateAverageOrderValue(filteredSales),
      units: calculateUnitsSold(filteredSales),
    };
  }, [filteredSales]);

  const draftSubtotal = saleLines.reduce((s, l) => s + l.quantity * l.unitPrice, 0);
  const draftTotal = Math.max(0, draftSubtotal - saleDiscount);

  const handleAddLine = () => {
    const fallback = activeProducts.find((p) => p.quantity > 0) ?? activeProducts[0];
    if (!fallback) return;
    setSaleLines((prev) => [
      ...prev,
      { productId: fallback.id, quantity: 1, unitPrice: fallback.sellingPrice },
    ]);
  };

  const handleSubmitSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaleError(null);
    setSubmittingSale(true);
    try {
      const created = await recordSale({
        date: saleDate,
        customerId: saleCustomerId || undefined,
        staffId: saleStaffId,
        items: saleLines,
        discount: saleDiscount,
        paymentMethod: salePaymentMethod,
        notes: saleNotes,
      });
      addToast({
        type: 'success',
        title: `Sale ${created.id} recorded`,
        description: `Total ${formatCurrency(created.total)} • Inventory and reports updated.`,
      });
      setRecordOpen(false);
      setSearchParams({});
      setSaleLines([]);
      setSaleDiscount(0);
      setSaleNotes('');
    } catch (err) {
      setSaleError(err instanceof Error ? err.message : 'Could not complete sale.');
    } finally {
      setSubmittingSale(false);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    try {
      await cancelSale(cancelTarget.id);
      addToast({
        type: 'info',
        title: `Sale ${cancelTarget.id} cancelled`,
        description: 'Stock deductions have been reversed and excluded from revenue.',
      });
      setCancelTarget(null);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Cannot cancel sale',
        description: err instanceof Error ? err.message : 'Error',
      });
    }
  };

  const handleOpenReturn = (sale: Sale) => {
    setReturnTarget(sale);
    setRetProductId(sale.items[0]?.productId ?? '');
    setRetQty(1);
    setRetReason('');
    setRetStatus('Restocked');
    setRetError(null);
  };

  const handleSubmitReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTarget) return;
    setRetError(null);
    const soldItem = returnTarget.items.find((i) => i.productId === retProductId);
    if (!soldItem) {
      setRetError('Select a valid product.');
      return;
    }
    try {
      const created = await recordReturn({
        originalSaleId: returnTarget.id,
        customerId: returnTarget.customerId,
        productId: retProductId,
        quantityReturned: retQty,
        reason: retReason || 'Customer return',
        refundAmount: soldItem.unitPrice * retQty,
        returnDate: BUSINESS_CURRENT_DATE,
        returnStatus: retStatus,
      });
      addToast({
        type: 'success',
        title: `Return ${created.id} recorded`,
        description:
          retStatus === 'Restocked'
            ? 'Sellable inventory increased and stock movement recorded.'
            : 'Marked as damaged — sellable inventory unchanged.',
      });
      setReturnTarget(null);
    } catch (err) {
      setRetError(err instanceof Error ? err.message : 'Failed to process return.');
    }
  };

  const handleExport = (format: 'csv' | 'xlsx') => {
    const rows = filteredSales.map((s) => ({
      'Transaction ID': s.id,
      Date: s.date,
      Customer: s.customerId ? customerMap.get(s.customerId)?.fullName ?? s.customerId : 'Walk-in Customer',
      Items: s.items.map((i) => `${i.productName} x${i.quantity}`).join('; '),
      'Total Units': s.items.reduce((sum, i) => sum + i.quantity, 0),
      Subtotal: s.subtotal,
      Discount: s.discount,
      Total: s.total,
      'Payment Method': s.paymentMethod,
      Staff: staffMap.get(s.staffId)?.fullName ?? s.staffId,
      Status: s.status,
    }));
    if (format === 'csv') exportToCSV(rows, 'glow-beauty-sales.csv');
    else exportToExcel(rows, 'glow-beauty-sales.xlsx', 'Sales');
    addToast({ type: 'success', title: `Exported ${rows.length} sales records` });
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">Sales &amp; Revenue</h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Record counter sales, manage receipts, process returns, and track revenue.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openImportModal('Sales')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#F3EDE2]/60"
          >
            <Upload className="h-4 w-4 text-[#A98245]" />
            Import Sales
          </button>
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#F3EDE2]/60"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#F3EDE2]/60"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" />
            Excel
          </button>
          <button
            type="button"
            onClick={() => {
              setSaleError(null);
              setSaleProductQuery('');
              setRecordOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
          >
            <Plus className="h-4 w-4" />
            Record Sale
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Filtered Revenue"
          value={formatCurrency(summary.revenue)}
          subtitle="Completed sales after discounts"
          icon={DollarSign}
          tone="blue"
        />
        <KpiCard
          title="Completed Sales"
          value={String(summary.count)}
          subtitle={`${filteredSales.length} total matching records`}
          icon={ShoppingBag}
          tone="navy"
        />
        <KpiCard
          title="Average Order Value"
          value={formatCurrency(summary.aov)}
          subtitle="Per completed transaction"
          icon={TrendingUp}
          tone="green"
        />
        <KpiCard
          title="Units Sold"
          value={String(summary.units)}
          subtitle="Across completed sales"
          icon={ShoppingBag}
          tone="amber"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-[#E7DED1] bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7B6B]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Transaction ID, customer, product..."
              className="w-full rounded-lg border border-[#E7DED1] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm focus:border-[#C6A46A] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <select
            value={methodFilter}
            onChange={(e) => {
              setMethodFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by payment method"
            className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">All Payment Methods</option>
            <option value="POS">POS</option>
            <option value="Bank transfer">Bank transfer</option>
            <option value="Cash">Cash</option>
          </select>

          <select
            value={staffFilter}
            onChange={(e) => {
              setStaffFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by staff"
            className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">All Staff</option>
            {staff.map((st) => (
              <option key={st.id} value={st.id}>
                {st.fullName}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-[#8A7B6B]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort sales"
              className="w-full rounded-lg border border-[#E7DED1] bg-white px-2.5 py-2 text-sm"
            >
              <option value="date_desc">Newest First</option>
              <option value="date_asc">Oldest First</option>
              <option value="amount_desc">Highest Amount</option>
              <option value="amount_asc">Lowest Amount</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#8A7B6B]">
          <div className="flex items-center gap-1.5">
            <span>Product:</span>
            <select
              value={productFilter}
              onChange={(e) => {
                setProductFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-[#E7DED1] bg-white px-2 py-1 text-xs text-[#302820]"
            >
              <option value="ALL">All Products</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-1.5">
            <span>From:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-[#E7DED1] px-2 py-1 text-xs text-[#302820]"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span>To:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="rounded-md border border-[#E7DED1] px-2 py-1 text-xs text-[#302820]"
            />
          </div>
          {(search || statusFilter !== 'ALL' || methodFilter !== 'ALL' || staffFilter !== 'ALL' || productFilter !== 'ALL' || startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('ALL');
                setMethodFilter('ALL');
                setStaffFilter('ALL');
                setProductFilter('ALL');
                setStartDate('');
                setEndDate('');
                setPage(1);
              }}
              className="font-medium text-[#C6A46A] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Sales Table */}
      <div className="rounded-xl border border-[#E7DED1] bg-white shadow-xs">
        {filteredSales.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No sales transactions found"
            description="No sales match your current filters. Try clearing filters or record a new sale."
            actionLabel="Record Sale"
            onAction={() => setRecordOpen(true)}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7DED1] bg-[#FAF7F0] text-xs text-[#8A7B6B]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Transaction ID</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Products</th>
                    <th className="px-4 py-3 font-medium">Qty</th>
                    <th className="px-4 py-3 font-medium">Amount</th>
                    <th className="px-4 py-3 font-medium">Staff</th>
                    <th className="px-4 py-3 font-medium">Payment</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DED1]">
                  {paginatedSales.map((s) => {
                    const totalQty = s.items.reduce((sum, i) => sum + i.quantity, 0);
                    const summaryText =
                      s.items.length === 1
                        ? s.items[0].productName
                        : `${s.items[0]?.productName ?? ''} +${s.items.length - 1} more`;
                    return (
                      <tr key={s.id} className="hover:bg-[#FAF7F0]">
                        <td className="px-4 py-3 font-semibold text-[#302820]">{s.id}</td>
                        <td className="px-4 py-3 text-[#302820]">
                          {s.customerId
                            ? customerMap.get(s.customerId)?.fullName ?? s.customerId
                            : 'Walk-in Customer'}
                        </td>
                        <td className="px-4 py-3 max-w-[200px] truncate text-[#8A7B6B]">
                          {summaryText}
                        </td>
                        <td className="px-4 py-3 text-[#302820]">{totalQty}</td>
                        <td className="px-4 py-3 font-semibold text-[#302820]">
                          {formatCurrency(s.total)}
                        </td>
                        <td className="px-4 py-3 text-[#8A7B6B]">
                          {staffMap.get(s.staffId)?.fullName ?? s.staffId}
                        </td>
                        <td className="px-4 py-3 text-[#8A7B6B]">{s.paymentMethod}</td>
                        <td className="px-4 py-3 text-[#8A7B6B] whitespace-nowrap">
                          {formatDate(s.date, settings.dateFormat)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={s.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewSale(s)}
                              title="View Sale Details"
                              className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#C6A46A]"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setReceiptSale(s)}
                              title="Print Receipt"
                              className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                            >
                              <Printer className="h-4 w-4" />
                            </button>
                            {s.status === 'Completed' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenReturn(s)}
                                  title="Record Return"
                                  className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C58A32]/10 hover:text-[#C58A32]"
                                >
                                  <RotateCcw className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCancelTarget(s)}
                                  title="Cancel Sale"
                                  className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C94C4C]/10 hover:text-[#C94C4C]"
                                >
                                  <XCircle className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              pageSize={pageSize}
              totalItems={filteredSales.length}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </>
        )}
      </div>

      {/* Record Sale Modal */}
      <Modal
        open={recordOpen}
        onClose={() => {
          setRecordOpen(false);
          setSearchParams({});
        }}
        title="Record New Sale"
        subtitle="Select products, verify available stock, and complete counter checkout."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setRecordOpen(false);
                setSearchParams({});
              }}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#F3EDE2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="record-sale-form"
              disabled={submittingSale}
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245] disabled:opacity-60"
            >
              {submittingSale ? 'Saving...' : `Complete Sale (${formatCurrency(draftTotal)})`}
            </button>
          </>
        }
      >
        <form id="record-sale-form" onSubmit={handleSubmitSale} className="space-y-4">
          {saleError && (
            <div className="rounded-lg border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-3.5 py-2.5 text-sm text-[#C94C4C]">
              {saleError}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Customer (Optional)</label>
              <select
                value={saleCustomerId}
                onChange={(e) => setSaleCustomerId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                <option value="">Walk-in Customer</option>
                {customers
                  .filter((c) => c.status === 'Active')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.fullName} ({c.id})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Staff Member *</label>
              <select
                value={saleStaffId}
                onChange={(e) => setSaleStaffId(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                {staff
                  .filter((st) => st.status !== 'Archived')
                  .map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.fullName} ({st.role})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Payment Method *</label>
              <select
                value={salePaymentMethod}
                onChange={(e) => setSalePaymentMethod(e.target.value as PaymentMethod)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                <option value="POS">POS</option>
                <option value="Bank transfer">Bank transfer</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Transaction Date *</label>
              <input
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                Product Line Items
              </label>
              <button
                type="button"
                onClick={handleAddLine}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#A98245] hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Product
              </button>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8A7B6B]" />
              <input
                type="search"
                value={saleProductQuery}
                onChange={(e) => setSaleProductQuery(e.target.value)}
                placeholder="Search products by name or SKU (e.g. SK001)..."
                aria-label="Search products for sale"
                className="w-full rounded-lg border border-[#E7DED1] bg-[#FAF7F0] py-1.5 pl-8 pr-3 text-xs text-[#302820] focus:border-[#C6A46A] focus:bg-white focus:outline-none"
              />
            </div>

            {saleLines.map((line, idx) => {
              const selectedProd = productMap.get(line.productId);
              const insufficient = selectedProd && line.quantity > selectedProd.quantity;
              const q = saleProductQuery.trim().toLowerCase();
              const filteredChoices = q
                ? activeProducts.filter(
                    (p) =>
                      p.id === line.productId ||
                      p.name.toLowerCase().includes(q) ||
                      p.sku.toLowerCase().includes(q)
                  )
                : activeProducts;

              return (
                <div
                  key={idx}
                  className="grid items-end gap-2 rounded-lg border border-[#E7DED1] bg-[#FAF7F0] p-3 sm:grid-cols-12"
                >
                  <div className="sm:col-span-6">
                    <label className="block text-[11px] font-medium text-[#8A7B6B]">
                      Product (Name, SKU, Price &amp; Stock)
                    </label>
                    <select
                      value={line.productId}
                      onChange={(e) => {
                        const prod = productMap.get(e.target.value);
                        setSaleLines((prev) =>
                          prev.map((l, i) =>
                            i === idx
                              ? {
                                  ...l,
                                  productId: e.target.value,
                                  unitPrice: prod?.sellingPrice ?? l.unitPrice,
                                }
                              : l
                          )
                        );
                      }}
                      className="mt-1 w-full rounded-md border border-[#E7DED1] bg-white px-2.5 py-1.5 text-sm text-[#302820]"
                    >
                      {filteredChoices.map((p) => (
                        <option key={p.id} value={p.id} disabled={p.quantity <= 0}>
                          {p.name} ({p.sku}) — {formatCurrency(p.sellingPrice)} • Stock: {p.quantity}
                        </option>
                      ))}
                    </select>
                    {selectedProd && (
                      <p className="mt-1 text-[11px] text-[#8A7B6B]">
                        SKU: <strong className="text-[#302820]">{selectedProd.sku}</strong> • Available:{' '}
                        <strong
                          className={
                            selectedProd.quantity <= selectedProd.minimumStock
                              ? 'text-[#C58A32]'
                              : 'text-[#27845B]'
                          }
                        >
                          {selectedProd.quantity} units
                        </strong>
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#8A7B6B]">Qty</label>
                    <input
                      type="number"
                      min={1}
                      value={line.quantity}
                      onChange={(e) => {
                        const val = Math.max(1, Number(e.target.value));
                        setSaleLines((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, quantity: val } : l))
                        );
                      }}
                      className={`mt-1 w-full rounded-md border px-2.5 py-1.5 text-sm ${
                        insufficient ? 'border-[#C94C4C] bg-[#C94C4C]/10' : 'border-[#E7DED1] bg-white'
                      }`}
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium text-[#8A7B6B]">
                      Unit Price (₦)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={line.unitPrice}
                      onChange={(e) => {
                        const val = Math.max(0, Number(e.target.value));
                        setSaleLines((prev) =>
                          prev.map((l, i) => (i === idx ? { ...l, unitPrice: val } : l))
                        );
                      }}
                      className="mt-1 w-full rounded-md border border-[#E7DED1] bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>

                  <div className="flex justify-end sm:col-span-1">
                    {saleLines.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setSaleLines((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-md p-1.5 text-[#C94C4C] hover:bg-[#C94C4C]/10"
                        aria-label="Remove line"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {insufficient && selectedProd && (
                    <p className="text-xs font-medium text-[#C94C4C] sm:col-span-12">
                      Insufficient stock: only {selectedProd.quantity} unit(s) available for{' '}
                      {selectedProd.name}.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Discount & Notes */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Discount (₦)</label>
              <input
                type="number"
                min={0}
                value={saleDiscount}
                onChange={(e) => setSaleDiscount(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Notes (Optional)</label>
              <input
                type="text"
                value={saleNotes}
                onChange={(e) => setSaleNotes(e.target.value)}
                placeholder="e.g. Gift wrap requested"
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Totals Box */}
          <div className="rounded-lg border border-[#E7DED1] bg-[#FAF7F0] p-4 text-sm">
            <div className="flex justify-between text-[#8A7B6B]">
              <span>Subtotal</span>
              <span>{formatCurrency(draftSubtotal)}</span>
            </div>
            <div className="mt-1 flex justify-between text-[#8A7B6B]">
              <span>Discount</span>
              <span>−{formatCurrency(saleDiscount)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-[#E7DED1] pt-2 text-base font-bold text-[#302820]">
              <span>Final Total</span>
              <span className="text-[#C6A46A]">{formatCurrency(draftTotal)}</span>
            </div>
          </div>
        </form>
      </Modal>

      {/* View Sale Modal */}
      <Modal
        open={Boolean(viewSale)}
        onClose={() => setViewSale(null)}
        title={`Transaction ${viewSale?.id ?? ''}`}
        subtitle={viewSale ? formatDateTime(viewSale.timestamp) : undefined}
        size="lg"
        footer={
          viewSale && (
            <>
              <button
                type="button"
                onClick={() => {
                  setReceiptSale(viewSale);
                  setViewSale(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
              >
                <Printer className="h-4 w-4" /> Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setViewSale(null)}
                className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
              >
                Close
              </button>
            </>
          )
        }
      >
        {viewSale && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-3 rounded-lg border border-[#E7DED1] bg-[#FAF7F0] p-3.5 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[#8A7B6B]">Customer</p>
                <p className="font-medium text-[#302820]">
                  {viewSale.customerId
                    ? customerMap.get(viewSale.customerId)?.fullName ?? viewSale.customerId
                    : 'Walk-in Customer'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8A7B6B]">Sales Staff</p>
                <p className="font-medium text-[#302820]">
                  {staffMap.get(viewSale.staffId)?.fullName ?? viewSale.staffId}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8A7B6B]">Payment &amp; Status</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className="font-medium text-[#302820]">{viewSale.paymentMethod}</span>
                  <StatusBadge status={viewSale.status} />
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#E7DED1]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F0] text-[#8A7B6B]">
                  <tr>
                    <th className="px-3 py-2 font-medium">Product</th>
                    <th className="px-3 py-2 font-medium">SKU</th>
                    <th className="px-3 py-2 font-medium">Qty</th>
                    <th className="px-3 py-2 font-medium">Unit Price</th>
                    <th className="px-3 py-2 font-medium text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DED1]">
                  {viewSale.items.map((item, i) => (
                    <tr key={i}>
                      <td className="px-3 py-2 font-medium text-[#302820]">{item.productName}</td>
                      <td className="px-3 py-2 text-[#8A7B6B]">{item.sku}</td>
                      <td className="px-3 py-2">{item.quantity}</td>
                      <td className="px-3 py-2">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-3 py-2 text-right font-medium">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-end space-y-1 text-sm">
              <p className="text-[#8A7B6B]">Subtotal: {formatCurrency(viewSale.subtotal)}</p>
              <p className="text-[#8A7B6B]">Discount: −{formatCurrency(viewSale.discount)}</p>
              <p className="text-base font-bold text-[#302820]">
                Total: {formatCurrency(viewSale.total)}
              </p>
            </div>

            {/* Related Stock Movements */}
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                Related Stock Movements
              </p>
              <div className="space-y-1.5">
                {stockMovements
                  .filter((m) => m.relatedId === viewSale.id)
                  .map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-md border border-[#E7DED1] px-3 py-1.5 text-xs"
                    >
                      <span>
                        {m.productName} ({m.movementType})
                      </span>
                      <span className="font-medium text-[#302820]">
                        {m.quantityChange > 0 ? `+${m.quantityChange}` : m.quantityChange} units (
                        {m.previousStock} → {m.newStock})
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Print Receipt Modal */}
      <Modal
        open={Boolean(receiptSale)}
        onClose={() => setReceiptSale(null)}
        title="Sales Receipt"
        size="sm"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReceiptSale(null)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              <Printer className="h-4 w-4" /> Print Receipt
            </button>
          </>
        }
      >
        {receiptSale && (
          <div className="space-y-4 rounded-lg border border-[#E7DED1] bg-white p-5 text-xs">
            <div className="flex flex-col items-center border-b border-dashed border-[#E7DED1] pb-4 text-center">
              <Logo
                variant="full"
                customLogoUrl={settings.logoDataUrl}
                businessName={settings.name}
                subtitle={settings.address}
              />
              <p className="mt-2 text-[11px] text-[#8A7B6B]">
                {settings.phone} • {settings.email}
              </p>
            </div>

            <div className="space-y-1 text-[11px] text-[#8A7B6B]">
              <div className="flex justify-between">
                <span>Receipt No:</span>
                <strong className="text-[#302820]">{receiptSale.id}</strong>
              </div>
              <div className="flex justify-between">
                <span>Date:</span>
                <span>{formatDateTime(receiptSale.timestamp)}</span>
              </div>
              <div className="flex justify-between">
                <span>Customer:</span>
                <span>
                  {receiptSale.customerId
                    ? customerMap.get(receiptSale.customerId)?.fullName ?? 'Customer'
                    : 'Walk-in Customer'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment:</span>
                <span>{receiptSale.paymentMethod}</span>
              </div>
            </div>

            <div className="border-y border-dashed border-[#E7DED1] py-3 space-y-2">
              {receiptSale.items.map((item, idx) => (
                <div key={idx} className="flex justify-between">
                  <div>
                    <p className="font-medium text-[#302820]">{item.productName}</p>
                    <p className="text-[11px] text-[#8A7B6B]">
                      {item.quantity} × {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <span className="font-medium text-[#302820]">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[#8A7B6B]">
                <span>Subtotal</span>
                <span>{formatCurrency(receiptSale.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#8A7B6B]">
                <span>Discount</span>
                <span>−{formatCurrency(receiptSale.discount)}</span>
              </div>
              <div className="flex justify-between pt-1 text-sm font-bold text-[#302820]">
                <span>Total Paid</span>
                <span>{formatCurrency(receiptSale.total)}</span>
              </div>
            </div>

            <p className="pt-2 text-center text-[11px] text-[#8A7B6B]">
              Thank you for shopping at {settings.name}!
            </p>
          </div>
        )}
      </Modal>

      {/* Record Return Modal */}
      <Modal
        open={Boolean(returnTarget)}
        onClose={() => setReturnTarget(null)}
        title={`Record Return for ${returnTarget?.id ?? ''}`}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReturnTarget(null)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="record-return-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              Confirm Return
            </button>
          </>
        }
      >
        {returnTarget && (
          <form id="record-return-form" onSubmit={handleSubmitReturn} className="space-y-3">
            {retError && (
              <div className="rounded-lg border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-3 py-2 text-xs text-[#C94C4C]">
                {retError}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#302820]">Product</label>
              <select
                value={retProductId}
                onChange={(e) => setRetProductId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                {returnTarget.items.map((item) => {
                  const prevRet = returns
                    .filter((r) => r.originalSaleId === returnTarget.id && r.productId === item.productId)
                    .reduce((sum, r) => sum + r.quantityReturned, 0);
                  return (
                    <option key={item.productId} value={item.productId}>
                      {item.productName} (Sold: {item.quantity}, Returned: {prevRet})
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#302820]">Quantity Returned</label>
                <input
                  type="number"
                  min={1}
                  value={retQty}
                  onChange={(e) => setRetQty(Math.max(1, Number(e.target.value)))}
                  className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#302820]">Condition / Status</label>
                <select
                  value={retStatus}
                  onChange={(e) => setRetStatus(e.target.value as 'Restocked' | 'Damaged')}
                  className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
                >
                  <option value="Restocked">Restocked (Resellable)</option>
                  <option value="Damaged">Damaged (Do not restock)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Reason</label>
              <input
                type="text"
                required
                value={retReason}
                onChange={(e) => setRetReason(e.target.value)}
                placeholder="e.g. Unopened exchange or damaged pump"
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          </form>
        )}
      </Modal>

      {/* Cancel Sale Confirmation */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Sale Transaction"
        message={`Are you sure you want to cancel ${cancelTarget?.id}? The transaction will remain in history as Cancelled, stock deductions will be reversed, and it will be excluded from revenue.`}
        confirmLabel="Cancel Sale"
        tone="danger"
      />
    </div>
  );
};
