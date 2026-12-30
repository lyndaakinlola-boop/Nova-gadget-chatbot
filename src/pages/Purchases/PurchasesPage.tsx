import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  Download,
  Edit3,
  Eye,
  PackageCheck,
  Plus,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import { BUSINESS_CURRENT_DATE, formatCurrency, formatDate } from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmDialog, Modal } from '../../components/ui/Modal';
import { exportToCSV, exportToExcel } from '../../services/exports/exportService';
import type { PurchaseOrder, PurchaseOrderItem, PurchasePaymentStatus } from '../../types';

export const PurchasesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    settings,
    purchases,
    suppliers,
    products,
    createPurchaseOrder,
    updatePurchaseOrder,
    markPurchaseOrdered,
    receivePurchaseOrder,
    cancelPurchaseOrder,
    addToast,
  } = useBusiness();

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [createOpen, setCreateOpen] = useState(false);
  const [editingPO, setEditingPO] = useState<PurchaseOrder | null>(null);
  const [viewPO, setViewPO] = useState<PurchaseOrder | null>(null);
  const [receivePO, setReceivePO] = useState<PurchaseOrder | null>(null);
  const [cancelTarget, setCancelTarget] = useState<PurchaseOrder | null>(null);

  // Create/Edit Form
  const [poSupplierId, setPoSupplierId] = useState(suppliers[0]?.id ?? 'SUP-001');
  const [poOrderDate, setPoOrderDate] = useState(BUSINESS_CURRENT_DATE);
  const [poExpectedDate, setPoExpectedDate] = useState('2027-01-05');
  const [poPaymentStatus, setPoPaymentStatus] = useState<PurchasePaymentStatus>('Unpaid');
  const [poNotes, setPoNotes] = useState('');
  const [poLines, setPoLines] = useState<Array<{ productId: string; orderedQty: number; unitCost: number }>>([]);

  // Receive Form
  const [receiveDate, setReceiveDate] = useState(BUSINESS_CURRENT_DATE);
  const [receiveQtys, setReceiveQtys] = useState<Record<string, number>>({});
  const [receiveError, setReceiveError] = useState<string | null>(null);

  const supplierMap = useMemo(() => new Map(suppliers.map((s) => [s.id, s])), [suppliers]);
  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);

  useEffect(() => {
    const preSup = searchParams.get('supplier');
    if (preSup) {
      setPoSupplierId(preSup);
      const firstProd = products.find((p) => p.supplierId === preSup) ?? products[0];
      if (firstProd) {
        setPoLines([{ productId: firstProd.id, orderedQty: 10, unitCost: firstProd.costPrice }]);
      }
      setEditingPO(null);
      setCreateOpen(true);
      setSearchParams({});
    }
  }, [searchParams, products, setSearchParams]);

  const summary = useMemo(() => {
    const pending = purchases.filter((p) =>
      ['Draft', 'Ordered', 'Partially received'].includes(p.deliveryStatus)
    ).length;
    const received = purchases.filter((p) => p.deliveryStatus === 'Received').length;
    const totalVal = purchases
      .filter((p) => p.deliveryStatus !== 'Cancelled')
      .reduce((s, p) => s + p.totalAmount, 0);
    return { total: purchases.length, pending, received, totalVal };
  }, [purchases]);

  const filtered = useMemo(
    () =>
      purchases.filter((po) =>
        statusFilter === 'ALL' ? true : po.deliveryStatus === statusFilter
      ),
    [purchases, statusFilter]
  );

  const openCreate = () => {
    setEditingPO(null);
    setPoSupplierId(suppliers[0]?.id ?? 'SUP-001');
    setPoOrderDate(BUSINESS_CURRENT_DATE);
    setPoExpectedDate('2027-01-05');
    setPoPaymentStatus('Unpaid');
    setPoNotes('');
    const firstProd = products[0];
    setPoLines(
      firstProd
        ? [{ productId: firstProd.id, orderedQty: 10, unitCost: firstProd.costPrice }]
        : []
    );
    setCreateOpen(true);
  };

  const openEdit = (po: PurchaseOrder) => {
    setEditingPO(po);
    setPoSupplierId(po.supplierId);
    setPoOrderDate(po.orderDate);
    setPoExpectedDate(po.expectedDeliveryDate);
    setPoPaymentStatus(po.paymentStatus);
    setPoNotes(po.notes ?? '');
    setPoLines(
      po.items.map((i) => ({
        productId: i.productId,
        orderedQty: i.orderedQty,
        unitCost: i.unitCost,
      }))
    );
    setCreateOpen(true);
  };

  const handleSavePO = async (e: React.FormEvent) => {
    e.preventDefault();
    if (poLines.length === 0) return;
    const items: PurchaseOrderItem[] = poLines.map((l) => {
      const prod = productMap.get(l.productId)!;
      return {
        productId: prod.id,
        sku: prod.sku,
        productName: prod.name,
        orderedQty: l.orderedQty,
        receivedQty: editingPO
          ? editingPO.items.find((x) => x.productId === prod.id)?.receivedQty ?? 0
          : 0,
        unitCost: l.unitCost,
        lineTotal: l.orderedQty * l.unitCost,
      };
    });
    const totalAmount = items.reduce((s, i) => s + i.lineTotal, 0);

    if (editingPO) {
      await updatePurchaseOrder({
        ...editingPO,
        supplierId: poSupplierId,
        orderDate: poOrderDate,
        expectedDeliveryDate: poExpectedDate,
        paymentStatus: poPaymentStatus,
        items,
        totalAmount,
        notes: poNotes || undefined,
      });
      addToast({ type: 'success', title: `Updated ${editingPO.id}` });
    } else {
      const created = await createPurchaseOrder({
        supplierId: poSupplierId,
        orderDate: poOrderDate,
        expectedDeliveryDate: poExpectedDate,
        items,
        totalAmount,
        paymentStatus: poPaymentStatus,
        deliveryStatus: 'Draft',
        notes: poNotes || undefined,
      });
      addToast({
        type: 'success',
        title: `Created ${created.id}`,
        description: 'Stock will only update when goods are marked Received.',
      });
    }
    setCreateOpen(false);
  };

  const openReceive = (po: PurchaseOrder) => {
    setReceivePO(po);
    setReceiveDate(BUSINESS_CURRENT_DATE);
    setReceiveError(null);
    const map: Record<string, number> = {};
    for (const item of po.items) {
      map[item.productId] = Math.max(0, item.orderedQty - item.receivedQty);
    }
    setReceiveQtys(map);
  };

  const handleConfirmReceive = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivePO) return;
    setReceiveError(null);
    try {
      const payload = Object.entries(receiveQtys).map(([productId, receiveQty]) => ({
        productId,
        receiveQty,
      }));
      await receivePurchaseOrder(receivePO.id, payload, receiveDate);
      addToast({
        type: 'success',
        title: `Goods received for ${receivePO.id}`,
        description: 'Inventory quantities and stock movement ledger updated.',
      });
      setReceivePO(null);
    } catch (err) {
      setReceiveError(err instanceof Error ? err.message : 'Unable to receive purchase order.');
    }
  };

  const handleExport = (format: 'csv' | 'xlsx') => {
    const rows = filtered.map((po) => ({
      'Purchase ID': po.id,
      Supplier: supplierMap.get(po.supplierId)?.companyName ?? po.supplierId,
      'Order Date': po.orderDate,
      'Expected Delivery': po.expectedDeliveryDate,
      Items: po.items.map((i) => `${i.productName} (${i.receivedQty}/${i.orderedQty})`).join('; '),
      Total: po.totalAmount,
      'Payment Status': po.paymentStatus,
      'Delivery Status': po.deliveryStatus,
    }));
    if (format === 'csv') exportToCSV(rows, 'glow-beauty-purchases.csv');
    else exportToExcel(rows, 'glow-beauty-purchases.xlsx', 'Purchases');
    addToast({ type: 'success', title: `Exported ${rows.length} purchase orders` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">Purchases</h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Create supplier purchase orders and receive stock into inventory.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" /> CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" /> Excel
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
          >
            <Plus className="h-4 w-4" /> Create Purchase Order
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Total Orders" value={String(summary.total)} subtitle="All purchase orders" icon={ClipboardList} tone="navy" />
        <KpiCard title="Pending Orders" value={String(summary.pending)} subtitle="Draft, Ordered, or Partial" icon={Clock} tone="amber" />
        <KpiCard title="Received Orders" value={String(summary.received)} subtitle="Fully stocked into inventory" icon={CheckCircle2} tone="green" />
        <KpiCard title="Total Purchase Value" value={formatCurrency(summary.totalVal)} subtitle="Excludes cancelled orders" icon={DollarSign} tone="blue" />
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[#E7DED1] bg-white p-4 shadow-xs">
        <span className="text-xs font-medium text-[#8A7B6B]">Delivery Status:</span>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-[#E7DED1] bg-white px-3 py-1.5 text-sm"
        >
          <option value="ALL">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Ordered">Ordered</option>
          <option value="Partially received">Partially received</option>
          <option value="Received">Received</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E7DED1] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E7DED1] bg-[#FAF7F0] text-xs text-[#8A7B6B]">
              <tr>
                <th className="px-4 py-3 font-medium">Purchase ID</th>
                <th className="px-4 py-3 font-medium">Supplier</th>
                <th className="px-4 py-3 font-medium">Order Date</th>
                <th className="px-4 py-3 font-medium">Expected Delivery</th>
                <th className="px-4 py-3 font-medium">Items</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Payment</th>
                <th className="px-4 py-3 font-medium">Delivery Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DED1]">
              {filtered.map((po) => (
                <tr key={po.id} className="hover:bg-[#FAF7F0]">
                  <td className="px-4 py-3 font-semibold text-[#302820]">{po.id}</td>
                  <td className="px-4 py-3 font-medium text-[#302820]">
                    {supplierMap.get(po.supplierId)?.companyName ?? po.supplierId}
                  </td>
                  <td className="px-4 py-3 text-[#8A7B6B]">
                    {formatDate(po.orderDate, settings.dateFormat)}
                  </td>
                  <td className="px-4 py-3 text-[#8A7B6B]">
                    {formatDate(po.expectedDeliveryDate, settings.dateFormat)}
                  </td>
                  <td className="px-4 py-3 text-[#8A7B6B]">{po.items.length} line(s)</td>
                  <td className="px-4 py-3 font-semibold text-[#302820]">
                    {formatCurrency(po.totalAmount)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={po.paymentStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={po.deliveryStatus} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewPO(po)}
                        title="View Purchase Order"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#C6A46A]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {po.deliveryStatus === 'Draft' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await markPurchaseOrdered(po.id);
                            addToast({ type: 'success', title: `${po.id} marked as Ordered` });
                          }}
                          title="Mark as Ordered"
                          className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C6A46A]/15 hover:text-[#C6A46A]"
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      )}
                      {(po.deliveryStatus === 'Ordered' ||
                        po.deliveryStatus === 'Partially received' ||
                        po.deliveryStatus === 'Draft') && (
                        <button
                          type="button"
                          onClick={() => openReceive(po)}
                          title="Receive Goods"
                          className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#27845B]/10 hover:text-[#27845B]"
                        >
                          <PackageCheck className="h-4 w-4" />
                        </button>
                      )}
                      {(po.deliveryStatus === 'Draft' || po.deliveryStatus === 'Ordered') && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(po)}
                            title="Edit Order"
                            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancelTarget(po)}
                            title="Cancel Order"
                            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C94C4C]/10 hover:text-[#C94C4C]"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit PO Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={editingPO ? `Edit ${editingPO.id}` : 'Create Purchase Order'}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="po-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              {editingPO ? 'Save Changes' : 'Save Purchase Order'}
            </button>
          </>
        }
      >
        <form id="po-form" onSubmit={handleSavePO} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Supplier *</label>
              <select
                value={poSupplierId}
                onChange={(e) => setPoSupplierId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.companyName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Payment Status</label>
              <select
                value={poPaymentStatus}
                onChange={(e) => setPoPaymentStatus(e.target.value as PurchasePaymentStatus)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                <option value="Unpaid">Unpaid</option>
                <option value="Partial">Partial</option>
                <option value="Paid">Paid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Order Date *</label>
              <input
                type="date"
                required
                value={poOrderDate}
                onChange={(e) => setPoOrderDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Expected Delivery *</label>
              <input
                type="date"
                required
                value={poExpectedDate}
                onChange={(e) => setPoExpectedDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                Order Line Items
              </label>
              <button
                type="button"
                onClick={() => {
                  const first = products[0];
                  if (first) {
                    setPoLines((prev) => [
                      ...prev,
                      { productId: first.id, orderedQty: 10, unitCost: first.costPrice },
                    ]);
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#C6A46A] hover:underline"
              >
                <Plus className="h-3.5 w-3.5" /> Add Item
              </button>
            </div>

            {poLines.map((line, idx) => (
              <div key={idx} className="grid items-end gap-2 rounded-lg border border-[#E7DED1] bg-[#FAF7F0] p-3 sm:grid-cols-12">
                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-medium text-[#8A7B6B]">Product</label>
                  <select
                    value={line.productId}
                    onChange={(e) => {
                      const prod = productMap.get(e.target.value);
                      setPoLines((prev) =>
                        prev.map((l, i) =>
                          i === idx
                            ? { ...l, productId: e.target.value, unitCost: prod?.costPrice ?? l.unitCost }
                            : l
                        )
                      );
                    }}
                    className="mt-1 w-full rounded-md border border-[#E7DED1] bg-white px-2.5 py-1.5 text-sm"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.sku})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-[#8A7B6B]">Qty</label>
                  <input
                    type="number"
                    min={1}
                    value={line.orderedQty}
                    onChange={(e) =>
                      setPoLines((prev) =>
                        prev.map((l, i) =>
                          i === idx ? { ...l, orderedQty: Math.max(1, Number(e.target.value)) } : l
                        )
                      )
                    }
                    className="mt-1 w-full rounded-md border border-[#E7DED1] bg-white px-2.5 py-1.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-medium text-[#8A7B6B]">Unit Cost (₦)</label>
                  <input
                    type="number"
                    min={1}
                    value={line.unitCost}
                    onChange={(e) =>
                      setPoLines((prev) =>
                        prev.map((l, i) =>
                          i === idx ? { ...l, unitCost: Math.max(1, Number(e.target.value)) } : l
                        )
                      )
                    }
                    className="mt-1 w-full rounded-md border border-[#E7DED1] bg-white px-2.5 py-1.5 text-sm"
                  />
                </div>
                <div className="flex justify-end sm:col-span-1">
                  {poLines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPoLines((prev) => prev.filter((_, i) => i !== idx))}
                      className="rounded-md p-1.5 text-[#C94C4C] hover:bg-[#C94C4C]/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-between rounded-lg border border-[#E7DED1] bg-[#FAF7F0] px-4 py-3 text-sm font-bold text-[#302820]">
            <span>Order Total</span>
            <span className="text-[#C6A46A]">
              {formatCurrency(poLines.reduce((s, l) => s + l.orderedQty * l.unitCost, 0))}
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#302820]">Notes</label>
            <input
              type="text"
              value={poNotes}
              onChange={(e) => setPoNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
        </form>
      </Modal>

      {/* View PO Modal */}
      <Modal
        open={Boolean(viewPO)}
        onClose={() => setViewPO(null)}
        title={`Purchase Order ${viewPO?.id ?? ''}`}
        subtitle={
          viewPO
            ? `${supplierMap.get(viewPO.supplierId)?.companyName ?? viewPO.supplierId} • Ordered ${formatDate(viewPO.orderDate, settings.dateFormat)}`
            : undefined
        }
        size="lg"
      >
        {viewPO && (
          <div className="space-y-4 text-sm">
            <div className="flex flex-wrap gap-3">
              <StatusBadge status={viewPO.deliveryStatus} />
              <StatusBadge status={viewPO.paymentStatus} />
            </div>
            <div className="overflow-hidden rounded-lg border border-[#E7DED1]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F0] text-[#8A7B6B]">
                  <tr>
                    <th className="px-3 py-2 font-medium">Product</th>
                    <th className="px-3 py-2 font-medium">Ordered</th>
                    <th className="px-3 py-2 font-medium">Received</th>
                    <th className="px-3 py-2 font-medium">Unit Cost</th>
                    <th className="px-3 py-2 font-medium text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DED1]">
                  {viewPO.items.map((item) => (
                    <tr key={item.productId}>
                      <td className="px-3 py-2 font-medium text-[#302820]">
                        {item.productName} ({item.sku})
                      </td>
                      <td className="px-3 py-2">{item.orderedQty}</td>
                      <td className="px-3 py-2 font-semibold text-[#27845B]">{item.receivedQty}</td>
                      <td className="px-3 py-2">{formatCurrency(item.unitCost)}</td>
                      <td className="px-3 py-2 text-right font-medium">
                        {formatCurrency(item.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-right text-base font-bold text-[#302820]">
              Total: {formatCurrency(viewPO.totalAmount)}
            </div>
          </div>
        )}
      </Modal>

      {/* Receive Purchase Modal */}
      <Modal
        open={Boolean(receivePO)}
        onClose={() => setReceivePO(null)}
        title={`Receive Goods — ${receivePO?.id ?? ''}`}
        subtitle="Enter quantities received now. Inventory and stock movements will update immediately."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setReceivePO(null)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="receive-po-form"
              className="rounded-lg bg-[#27845B] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E6B49]"
            >
              Confirm Receipt
            </button>
          </>
        }
      >
        {receivePO && (
          <form id="receive-po-form" onSubmit={handleConfirmReceive} className="space-y-4">
            {receiveError && (
              <div className="rounded-lg border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-3 py-2 text-xs text-[#C94C4C]">
                {receiveError}
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#302820]">Receipt Date</label>
              <input
                type="date"
                required
                value={receiveDate}
                onChange={(e) => setReceiveDate(e.target.value)}
                className="mt-1 w-48 rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>

            <div className="overflow-hidden rounded-lg border border-[#E7DED1]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF7F0] text-[#8A7B6B]">
                  <tr>
                    <th className="px-3 py-2 font-medium">Product</th>
                    <th className="px-3 py-2 font-medium">Ordered</th>
                    <th className="px-3 py-2 font-medium">Already Received</th>
                    <th className="px-3 py-2 font-medium">Remaining</th>
                    <th className="px-3 py-2 font-medium">Receive Now</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DED1]">
                  {receivePO.items.map((item) => {
                    const remaining = item.orderedQty - item.receivedQty;
                    return (
                      <tr key={item.productId}>
                        <td className="px-3 py-2 font-medium text-[#302820]">{item.productName}</td>
                        <td className="px-3 py-2">{item.orderedQty}</td>
                        <td className="px-3 py-2">{item.receivedQty}</td>
                        <td className="px-3 py-2 font-semibold">{remaining}</td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            max={remaining}
                            disabled={remaining === 0}
                            value={receiveQtys[item.productId] ?? 0}
                            onChange={(e) =>
                              setReceiveQtys((prev) => ({
                                ...prev,
                                [item.productId]: Math.max(
                                  0,
                                  Math.min(remaining, Number(e.target.value))
                                ),
                              }))
                            }
                            className="w-20 rounded-md border border-[#E7DED1] px-2 py-1 text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={async () => {
          if (!cancelTarget) return;
          try {
            await cancelPurchaseOrder(cancelTarget.id);
            addToast({ type: 'info', title: `Cancelled ${cancelTarget.id}` });
          } catch (err) {
            addToast({
              type: 'error',
              title: 'Cannot cancel',
              description: err instanceof Error ? err.message : 'Error',
            });
          }
          setCancelTarget(null);
        }}
        title="Cancel Purchase Order"
        message={`Cancel purchase order ${cancelTarget?.id}?`}
        confirmLabel="Cancel Order"
        tone="danger"
      />
    </div>
  );
};
