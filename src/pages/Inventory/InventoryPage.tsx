import React, { useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Archive,
  Download,
  Edit3,
  Eye,
  Package,
  PackagePlus,
  Plus,
  Search,
  SlidersHorizontal,
  Upload,
  XCircle,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import { getStockStatus } from '../../services/calculations/businessCalculations';
import { BUSINESS_CURRENT_DATE, formatCurrency, formatDate } from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Pagination } from '../../components/ui/Pagination';
import { ConfirmDialog, Drawer, Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { exportToCSV, exportToExcel } from '../../services/exports/exportService';
import type { Product, ProductCategory } from '../../types';
import type { ImportType } from '../../services/imports/importService';

const CATEGORIES: ProductCategory[] = ['Skincare', 'Makeup', 'Haircare', 'Accessories'];

export const InventoryPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { openImportModal } = useOutletContext<{
    openImportModal: (type?: ImportType | null) => void;
  }>();

  const {
    settings,
    products,
    suppliers,
    sales,
    stockMovements,
    addProduct,
    updateProduct,
    restockProduct,
    adjustStock,
    deleteOrArchiveProduct,
    addToast,
  } = useBusiness();

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [stockFilter, setStockFilter] = useState<string>(
    searchParams.get('filter') ?? 'ALL'
  );
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals & Drawers
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [restockTarget, setRestockTarget] = useState<Product | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  // Add/Edit Product Form
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formCategory, setFormCategory] = useState<ProductCategory>('Skincare');
  const [formDesc, setFormDesc] = useState('');
  const [formCost, setFormCost] = useState(0);
  const [formPrice, setFormPrice] = useState(0);
  const [formQty, setFormQty] = useState(0);
  const [formMin, setFormMin] = useState(settings.defaultLowStockThreshold);
  const [formSupplierId, setFormSupplierId] = useState(suppliers[0]?.id ?? 'SUP-001');
  const [formError, setFormError] = useState<string | null>(null);

  // Restock Form
  const [rstQty, setRstQty] = useState(10);
  const [rstCost, setRstCost] = useState(0);
  const [rstSupplier, setRstSupplier] = useState('');
  const [rstDate, setRstDate] = useState(BUSINESS_CURRENT_DATE);
  const [rstRef, setRstRef] = useState('');
  const [rstNotes, setRstNotes] = useState('');

  // Adjust Stock Form
  const [adjNewQty, setAdjNewQty] = useState(0);
  const [adjType, setAdjType] = useState<'Damaged stock' | 'Lost stock' | 'Manual adjustment'>('Manual adjustment');
  const [adjReason, setAdjReason] = useState('');

  useEffect(() => {
    const q = searchParams.get('search');
    const f = searchParams.get('filter');
    if (q !== null) setSearch(q);
    if (f !== null) setStockFilter(f);
  }, [searchParams]);

  const supplierMap = useMemo(() => new Map(suppliers.map((s) => [s.id, s])), [suppliers]);

  const activeProducts = useMemo(
    () => products.filter((p) => p.status !== 'Archived'),
    [products]
  );

  const summary = useMemo(() => {
    const totalUnits = activeProducts.reduce((s, p) => s + p.quantity, 0);
    const lowStock = activeProducts.filter((p) => p.quantity > 0 && p.quantity <= p.minimumStock).length;
    const outOfStock = activeProducts.filter((p) => p.quantity === 0).length;
    return {
      totalProducts: activeProducts.length,
      totalUnits,
      lowStock,
      outOfStock,
    };
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeProducts.filter((p) => {
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      const st = getStockStatus(p);
      if (stockFilter === 'low_stock' && p.quantity > p.minimumStock) return false;
      if (stockFilter === 'out_of_stock' && p.quantity !== 0) return false;
      if (stockFilter === 'in_stock' && st !== 'In Stock') return false;
      if (q) {
        const matches =
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [activeProducts, search, categoryFilter, stockFilter]);

  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, page, pageSize]);

  const openAddModal = () => {
    setEditingProduct(null);
    setFormName('');
    setFormSku('');
    setFormCategory('Skincare');
    setFormDesc('');
    setFormCost(0);
    setFormPrice(0);
    setFormQty(0);
    setFormMin(settings.defaultLowStockThreshold);
    setFormSupplierId(suppliers[0]?.id ?? 'SUP-001');
    setFormError(null);
    setProductModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormSku(p.sku);
    setFormCategory(p.category);
    setFormDesc(p.description);
    setFormCost(p.costPrice);
    setFormPrice(p.sellingPrice);
    setFormQty(p.quantity);
    setFormMin(p.minimumStock);
    setFormSupplierId(p.supplierId);
    setFormError(null);
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (formCost <= 0 || formPrice <= 0) {
      setFormError('Purchase cost and selling price must be positive numbers.');
      return;
    }
    try {
      if (editingProduct) {
        await updateProduct({
          ...editingProduct,
          name: formName.trim(),
          sku: formSku.trim().toUpperCase(),
          category: formCategory,
          description: formDesc.trim(),
          costPrice: formCost,
          sellingPrice: formPrice,
          minimumStock: formMin,
          supplierId: formSupplierId,
        });
        addToast({ type: 'success', title: `Updated ${formName}` });
      } else {
        await addProduct({
          name: formName.trim(),
          sku: formSku.trim().toUpperCase(),
          category: formCategory,
          description: formDesc.trim() || `${formName} beauty product`,
          costPrice: formCost,
          sellingPrice: formPrice,
          quantity: formQty,
          minimumStock: formMin,
          supplierId: formSupplierId,
        });
        addToast({ type: 'success', title: `Added ${formName} to inventory` });
      }
      setProductModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to save product.');
    }
  };

  const handleOpenRestock = (p: Product) => {
    setRestockTarget(p);
    setRstQty(10);
    setRstCost(p.costPrice);
    setRstSupplier(p.supplierId);
    setRstDate(BUSINESS_CURRENT_DATE);
    setRstRef('');
    setRstNotes('');
  };

  const handleSubmitRestock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockTarget) return;
    try {
      await restockProduct({
        productId: restockTarget.id,
        quantity: rstQty,
        unitCost: rstCost,
        supplierId: rstSupplier,
        date: rstDate,
        reference: rstRef || undefined,
        notes: rstNotes || undefined,
      });
      addToast({
        type: 'success',
        title: `Restocked ${restockTarget.name}`,
        description: `Added ${rstQty} units. Stock movement recorded.`,
      });
      setRestockTarget(null);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Restock failed',
        description: err instanceof Error ? err.message : 'Error',
      });
    }
  };

  const handleOpenAdjust = (p: Product) => {
    setAdjustTarget(p);
    setAdjNewQty(p.quantity);
    setAdjType('Manual adjustment');
    setAdjReason('');
  };

  const handleSubmitAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    try {
      await adjustStock({
        productId: adjustTarget.id,
        newQuantity: adjNewQty,
        movementType: adjType,
        reason: adjReason,
      });
      addToast({
        type: 'success',
        title: `Stock adjusted for ${adjustTarget.name}`,
      });
      setAdjustTarget(null);
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Adjustment failed',
        description: err instanceof Error ? err.message : 'Error',
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const result = await deleteOrArchiveProduct(deleteTarget.id);
    addToast({
      type: 'info',
      title: result === 'archived' ? 'Product archived' : 'Product deleted',
      description:
        result === 'archived'
          ? `${deleteTarget.name} has historical transactions, so it was archived to preserve records.`
          : `${deleteTarget.name} was removed from inventory.`,
    });
    setDeleteTarget(null);
  };

  const handleExport = (format: 'csv' | 'xlsx') => {
    const rows = filteredProducts.map((p) => ({
      SKU: p.sku,
      'Product Name': p.name,
      Category: p.category,
      'Purchase Cost': p.costPrice,
      'Selling Price': p.sellingPrice,
      Quantity: p.quantity,
      'Minimum Stock': p.minimumStock,
      Status: getStockStatus(p),
      Supplier: supplierMap.get(p.supplierId)?.companyName ?? p.supplierId,
    }));
    if (format === 'csv') exportToCSV(rows, 'glow-beauty-inventory.csv');
    else exportToExcel(rows, 'glow-beauty-inventory.xlsx', 'Inventory');
    addToast({ type: 'success', title: `Exported ${rows.length} inventory items` });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">Inventory</h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Track products, stock levels, restocking, adjustments, and valuation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => openImportModal('Inventory')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Upload className="h-4 w-4 text-[#C6A46A]" />
            Import Inventory
          </button>
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('xlsx')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" />
            Excel
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Total Products"
          value={String(summary.totalProducts)}
          subtitle="Active beauty & cosmetic SKUs"
          icon={Package}
          tone="navy"
          onClick={() => setStockFilter('ALL')}
        />
        <KpiCard
          title="Total Units"
          value={summary.totalUnits.toLocaleString()}
          subtitle="Units currently on shelf"
          icon={PackagePlus}
          tone="blue"
        />
        <KpiCard
          title="Low Stock"
          value={String(summary.lowStock)}
          subtitle="At or below minimum threshold"
          icon={AlertTriangle}
          tone="amber"
          onClick={() => setStockFilter('low_stock')}
        />
        <KpiCard
          title="Out of Stock"
          value={String(summary.outOfStock)}
          subtitle="Requires urgent restock"
          icon={XCircle}
          tone="red"
          onClick={() => setStockFilter('out_of_stock')}
        />
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E7DED1] bg-white p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7B6B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by product name or SKU..."
            className="w-full rounded-lg border border-[#E7DED1] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm focus:border-[#C6A46A] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by category"
          className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(e) => {
            setStockFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by stock status"
          className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Stock Statuses</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock (≤ Min)</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {/* Product Table */}
      <div className="rounded-xl border border-[#E7DED1] bg-white shadow-xs">
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon={Package}
            title="No products found"
            description="Adjust your search or filters, or add a new product to inventory."
            actionLabel="Add Product"
            onAction={openAddModal}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7DED1] bg-[#FAF7F0] text-xs text-[#8A7B6B]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Product</th>
                    <th className="px-4 py-3 font-medium">SKU</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Selling Price</th>
                    <th className="px-4 py-3 font-medium">Cost Price</th>
                    <th className="px-4 py-3 font-medium">Qty</th>
                    <th className="px-4 py-3 font-medium">Min</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Supplier</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DED1]">
                  {paginatedProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF7F0]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              className="h-9 w-9 shrink-0 rounded-lg border border-[#E7DED1] object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F3EDE2] text-xs font-bold text-[#302820]">
                              {p.sku.slice(0, 2)}
                            </div>
                          )}
                          <span className="font-medium text-[#302820]">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#8A7B6B]">{p.sku}</td>
                      <td className="px-4 py-3 text-[#8A7B6B]">{p.category}</td>
                      <td className="px-4 py-3 font-semibold text-[#302820]">
                        {formatCurrency(p.sellingPrice)}
                      </td>
                      <td className="px-4 py-3 text-[#8A7B6B]">{formatCurrency(p.costPrice)}</td>
                      <td className="px-4 py-3 font-semibold text-[#302820]">{p.quantity}</td>
                      <td className="px-4 py-3 text-[#8A7B6B]">{p.minimumStock}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={getStockStatus(p)} />
                      </td>
                      <td className="px-4 py-3 text-xs text-[#8A7B6B]">
                        {supplierMap.get(p.supplierId)?.companyName ?? p.supplierId}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewProduct(p)}
                            title="View Product"
                            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#C6A46A]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenRestock(p)}
                            title="Restock"
                            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#27845B]/10 hover:text-[#27845B]"
                          >
                            <PackagePlus className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenAdjust(p)}
                            title="Adjust Stock"
                            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C58A32]/10 hover:text-[#C58A32]"
                          >
                            <SlidersHorizontal className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            title="Edit Product"
                            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            title="Delete or Archive"
                            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C94C4C]/10 hover:text-[#C94C4C]"
                          >
                            <Archive className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={page}
              pageSize={pageSize}
              totalItems={filteredProducts.length}
              onPageChange={setPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                setPage(1);
              }}
            />
          </>
        )}
      </div>

      {/* Add/Edit Product Modal */}
      <Modal
        open={productModalOpen}
        onClose={() => setProductModalOpen(false)}
        title={editingProduct ? `Edit ${editingProduct.name}` : 'Add New Product'}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setProductModalOpen(false)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="product-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSaveProduct} className="space-y-3">
          {formError && (
            <div className="rounded-lg border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-3 py-2 text-xs text-[#C94C4C]">
              {formError}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Product Name *</label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">SKU *</label>
              <input
                type="text"
                required
                value={formSku}
                onChange={(e) => setFormSku(e.target.value)}
                placeholder="e.g. SK011"
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Category *</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value as ProductCategory)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Supplier *</label>
              <select
                value={formSupplierId}
                onChange={(e) => setFormSupplierId(e.target.value)}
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
              <label className="block text-xs font-medium text-[#302820]">Purchase Cost (₦) *</label>
              <input
                type="number"
                min={1}
                required
                value={formCost}
                onChange={(e) => setFormCost(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Selling Price (₦) *</label>
              <input
                type="number"
                min={1}
                required
                value={formPrice}
                onChange={(e) => setFormPrice(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            {!editingProduct && (
              <div>
                <label className="block text-xs font-medium text-[#302820]">Opening Quantity</label>
                <input
                  type="number"
                  min={0}
                  value={formQty}
                  onChange={(e) => setFormQty(Math.max(0, Number(e.target.value)))}
                  className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-medium text-[#302820]">Minimum Stock Alert</label>
              <input
                type="number"
                min={0}
                value={formMin}
                onChange={(e) => setFormMin(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#302820]">Description</label>
            <textarea
              rows={2}
              value={formDesc}
              onChange={(e) => setFormDesc(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
        </form>
      </Modal>

      {/* Restock Modal */}
      <Modal
        open={Boolean(restockTarget)}
        onClose={() => setRestockTarget(null)}
        title={`Restock ${restockTarget?.name ?? ''}`}
        subtitle="Increases shelf quantity and creates a stock movement record."
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setRestockTarget(null)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="restock-form"
              className="rounded-lg bg-[#27845B] px-4 py-2 text-sm font-medium text-white hover:bg-[#1E6B49]"
            >
              Confirm Restock
            </button>
          </>
        }
      >
        <form id="restock-form" onSubmit={handleSubmitRestock} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Quantity to Add *</label>
              <input
                type="number"
                min={1}
                required
                value={rstQty}
                onChange={(e) => setRstQty(Math.max(1, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Unit Cost (₦) *</label>
              <input
                type="number"
                min={1}
                required
                value={rstCost}
                onChange={(e) => setRstCost(Math.max(1, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Supplier</label>
              <select
                value={rstSupplier}
                onChange={(e) => setRstSupplier(e.target.value)}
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
              <label className="block text-xs font-medium text-[#302820]">Date</label>
              <input
                type="date"
                value={rstDate}
                onChange={(e) => setRstDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#302820]">Reference (Optional)</label>
            <input
              type="text"
              value={rstRef}
              onChange={(e) => setRstRef(e.target.value)}
              placeholder="e.g. Delivery Note #402"
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#302820]">Notes</label>
            <input
              type="text"
              value={rstNotes}
              onChange={(e) => setRstNotes(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
        </form>
      </Modal>

      {/* Adjust Stock Modal */}
      <Modal
        open={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title={`Adjust Stock: ${adjustTarget?.name ?? ''}`}
        subtitle={`Current stock: ${adjustTarget?.quantity ?? 0} units`}
        size="md"
        footer={
          <>
            <button
              type="button"
              onClick={() => setAdjustTarget(null)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="adjust-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              Save Adjustment
            </button>
          </>
        }
      >
        <form id="adjust-form" onSubmit={handleSubmitAdjust} className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#302820]">Adjustment Type</label>
            <select
              value={adjType}
              onChange={(e) => setAdjType(e.target.value as typeof adjType)}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
            >
              <option value="Manual adjustment">Physical Count Correction / Manual</option>
              <option value="Damaged stock">Damaged Stock</option>
              <option value="Lost stock">Lost / Missing Stock</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#302820]">New Quantity on Hand *</label>
            <input
              type="number"
              min={0}
              required
              value={adjNewQty}
              onChange={(e) => setAdjNewQty(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#302820]">Reason *</label>
            <input
              type="text"
              required
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              placeholder="Explain why stock is being adjusted"
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
        </form>
      </Modal>

      {/* View Product Drawer */}
      <Drawer
        open={Boolean(viewProduct)}
        onClose={() => setViewProduct(null)}
        title={viewProduct?.name ?? ''}
        subtitle={viewProduct ? `${viewProduct.sku} • ${viewProduct.category}` : undefined}
      >
        {viewProduct && (
          <div className="space-y-5 text-sm">
            <div className="flex items-start gap-4">
              {viewProduct.imageUrl && (
                <img
                  src={viewProduct.imageUrl}
                  alt={viewProduct.name}
                  className="h-16 w-16 rounded-xl border border-[#E7DED1]"
                />
              )}
              <div>
                <StatusBadge status={getStockStatus(viewProduct)} />
                <p className="mt-2 text-xs text-[#8A7B6B]">{viewProduct.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-[#E7DED1] bg-[#FAF7F0] p-4">
              <div>
                <p className="text-xs text-[#8A7B6B]">Selling Price</p>
                <p className="font-semibold text-[#302820]">
                  {formatCurrency(viewProduct.sellingPrice)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8A7B6B]">Purchase Cost</p>
                <p className="font-semibold text-[#302820]">
                  {formatCurrency(viewProduct.costPrice)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#8A7B6B]">Current Stock</p>
                <p className="font-semibold text-[#302820]">{viewProduct.quantity} units</p>
              </div>
              <div>
                <p className="text-xs text-[#8A7B6B]">Minimum Threshold</p>
                <p className="font-semibold text-[#302820]">{viewProduct.minimumStock} units</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-[#8A7B6B]">Primary Supplier</p>
                <p className="font-medium text-[#302820]">
                  {supplierMap.get(viewProduct.supplierId)?.companyName ?? viewProduct.supplierId}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                Recent Stock Movements
              </h3>
              <div className="space-y-2">
                {stockMovements
                  .filter((m) => m.productId === viewProduct.id)
                  .slice(0, 8)
                  .map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7DED1] px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-medium text-[#302820]">{m.movementType}</p>
                        <p className="text-[#8A7B6B]">{m.reason}</p>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-semibold ${
                            m.quantityChange >= 0 ? 'text-[#27845B]' : 'text-[#C94C4C]'
                          }`}
                        >
                          {m.quantityChange >= 0 ? `+${m.quantityChange}` : m.quantityChange}
                        </p>
                        <p className="text-[11px] text-[#8A7B6B]">
                          {formatDate(m.date, settings.dateFormat)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                Recent Sales History
              </h3>
              <div className="space-y-1.5">
                {sales
                  .filter((s) => s.items.some((i) => i.productId === viewProduct.id))
                  .slice(0, 5)
                  .map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7DED1] px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[#C6A46A]">{s.id}</span>
                      <span className="text-[#8A7B6B]">
                        {formatDate(s.date, settings.dateFormat)}
                      </span>
                      <StatusBadge status={s.status} />
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      {/* Delete/Archive Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete or Archive Product"
        message={`Are you sure you want to remove "${deleteTarget?.name}"? If this product has historical sales or purchase orders, it will be archived instead of deleted to preserve financial history.`}
        confirmLabel="Confirm"
        tone="danger"
      />
    </div>
  );
};
