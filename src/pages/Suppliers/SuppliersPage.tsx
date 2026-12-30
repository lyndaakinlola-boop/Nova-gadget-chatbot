import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Archive,
  ClipboardList,
  DollarSign,
  Download,
  Edit3,
  Eye,
  Plus,
  Search,
  Truck,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import { getSupplierPurchaseMetrics } from '../../services/calculations/businessCalculations';
import { BUSINESS_CURRENT_DATE, formatCurrency, formatDate } from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmDialog, Drawer, Modal } from '../../components/ui/Modal';
import { exportToCSV, exportToExcel } from '../../services/exports/exportService';
import type { ProductCategory, Supplier } from '../../types';

const ALL_CATEGORIES: ProductCategory[] = ['Skincare', 'Makeup', 'Haircare', 'Accessories'];

export const SuppliersPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    settings,
    suppliers,
    purchases,
    products,
    addSupplier,
    updateSupplier,
    archiveSupplier,
    addToast,
  } = useBusiness();

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [viewing, setViewing] = useState<Supplier | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Supplier | null>(null);

  const [companyName, setCompanyName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentTerms, setPaymentTerms] = useState<Supplier['paymentTerms']>('30 days');
  const [categories, setCategories] = useState<ProductCategory[]>(['Skincare']);
  const [outstandingBalance, setOutstandingBalance] = useState(0);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const enriched = useMemo(
    () =>
      suppliers.map((sup) => ({
        ...sup,
        metrics: getSupplierPurchaseMetrics(sup.id, purchases),
      })),
    [suppliers, purchases]
  );

  const summary = useMemo(() => {
    const active = enriched.filter((s) => s.status === 'Active');
    const totalPurchaseVal = enriched.reduce((s, sup) => s + sup.metrics.totalPurchaseValue, 0);
    const totalBalances = enriched.reduce((s, sup) => s + sup.outstandingBalance, 0);
    return {
      total: enriched.length,
      active: active.length,
      totalPurchaseVal,
      totalBalances,
    };
  }, [enriched]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enriched.filter((s) => {
      if (!q) return true;
      return (
        s.companyName.toLowerCase().includes(q) ||
        s.contactPerson.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });
  }, [enriched, search]);

  const openAdd = () => {
    setEditing(null);
    setCompanyName('');
    setContactPerson('');
    setEmail('');
    setPhone('');
    setAddress('');
    setPaymentTerms('30 days');
    setCategories(['Skincare']);
    setOutstandingBalance(0);
    setModalOpen(true);
  };

  const openEdit = (s: Supplier) => {
    setEditing(s);
    setCompanyName(s.companyName);
    setContactPerson(s.contactPerson);
    setEmail(s.email);
    setPhone(s.phone);
    setAddress(s.address);
    setPaymentTerms(s.paymentTerms);
    setCategories(s.categories);
    setOutstandingBalance(s.outstandingBalance);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) {
      await updateSupplier({
        ...editing,
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        paymentTerms,
        categories: categories.length > 0 ? categories : ['Skincare'],
        outstandingBalance,
      });
      addToast({ type: 'success', title: `Updated ${companyName}` });
    } else {
      await addSupplier({
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: address.trim(),
        paymentTerms,
        categories: categories.length > 0 ? categories : ['Skincare'],
        registrationDate: BUSINESS_CURRENT_DATE,
        outstandingBalance,
      });
      addToast({ type: 'success', title: `Added supplier ${companyName}` });
    }
    setModalOpen(false);
  };

  const handleExport = (format: 'csv' | 'xlsx') => {
    const rows = filtered.map((s) => ({
      'Supplier ID': s.id,
      Company: s.companyName,
      'Contact Person': s.contactPerson,
      Email: s.email,
      Phone: s.phone,
      Categories: s.categories.join(', '),
      'Payment Terms': s.paymentTerms,
      'Total Purchases': s.metrics.totalPurchaseValue,
      'Outstanding Balance': s.outstandingBalance,
      Status: s.status,
    }));
    if (format === 'csv') exportToCSV(rows, 'glow-beauty-suppliers.csv');
    else exportToExcel(rows, 'glow-beauty-suppliers.xlsx', 'Suppliers');
    addToast({ type: 'success', title: `Exported ${rows.length} suppliers` });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">Suppliers</h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Manage wholesale vendors, payment terms, supplied products, and balances.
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
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
          >
            <Plus className="h-4 w-4" /> Add Supplier
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Total Suppliers" value={String(summary.total)} subtitle="Registered wholesale partners" icon={Truck} tone="navy" />
        <KpiCard title="Active Suppliers" value={String(summary.active)} subtitle="Currently supplying store" icon={Truck} tone="green" />
        <KpiCard title="Total Purchase Value" value={formatCurrency(summary.totalPurchaseVal)} subtitle="Non-cancelled purchase orders" icon={ClipboardList} tone="blue" />
        <KpiCard title="Outstanding Balances" value={formatCurrency(summary.totalBalances)} subtitle="Payable across suppliers" icon={DollarSign} tone="amber" />
      </div>

      <div className="rounded-xl border border-[#E7DED1] bg-white p-4 shadow-xs">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7B6B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search suppliers by company or contact..."
            className="w-full rounded-lg border border-[#E7DED1] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm focus:border-[#C6A46A] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E7DED1] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E7DED1] bg-[#FAF7F0] text-xs text-[#8A7B6B]">
              <tr>
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Contact</th>
                <th className="px-4 py-3 font-medium">Categories</th>
                <th className="px-4 py-3 font-medium">Terms</th>
                <th className="px-4 py-3 font-medium">Total Purchases</th>
                <th className="px-4 py-3 font-medium">Outstanding</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7DED1]">
              {filtered.map((s) => (
                <tr key={s.id} className="hover:bg-[#FAF7F0]">
                  <td className="px-4 py-3 font-mono text-xs text-[#8A7B6B]">{s.id}</td>
                  <td className="px-4 py-3 font-medium text-[#302820]">{s.companyName}</td>
                  <td className="px-4 py-3">
                    <p className="text-[#302820]">{s.contactPerson}</p>
                    <p className="text-xs text-[#8A7B6B]">{s.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#8A7B6B]">{s.categories.join(', ')}</td>
                  <td className="px-4 py-3 text-[#8A7B6B]">{s.paymentTerms}</td>
                  <td className="px-4 py-3 font-semibold text-[#302820]">
                    {formatCurrency(s.metrics.totalPurchaseValue)}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#C58A32]">
                    {formatCurrency(s.outstandingBalance)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewing(s)}
                        title="View Supplier"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#C6A46A]"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate(`/purchases?supplier=${s.id}`)}
                        title="Create Purchase Order"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C6A46A]/15 hover:text-[#C6A46A]"
                      >
                        <ClipboardList className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(s)}
                        title="Edit Supplier"
                        className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      {s.status === 'Active' && (
                        <button
                          type="button"
                          onClick={() => setArchiveTarget(s)}
                          title="Archive Supplier"
                          className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#C94C4C]/10 hover:text-[#C94C4C]"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Supplier Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.companyName}` : 'Add New Supplier'}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820]"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="supplier-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              Save Supplier
            </button>
          </>
        }
      >
        <form id="supplier-form" onSubmit={handleSave} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Company Name *</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Contact Person *</label>
              <input
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Phone *</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Payment Terms</label>
              <select
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value as Supplier['paymentTerms'])}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                <option value="30 days">30 days</option>
                <option value="14 days">14 days</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Outstanding Balance (₦)</label>
              <input
                type="number"
                min={0}
                value={outstandingBalance}
                onChange={(e) => setOutstandingBalance(Math.max(0, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#302820]">Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#302820]">Product Categories</label>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {ALL_CATEGORIES.map((cat) => {
                const checked = categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      setCategories((prev) =>
                        checked ? prev.filter((c) => c !== cat) : [...prev, cat]
                      )
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                      checked
                        ? 'border-[#C6A46A] bg-[#C6A46A]/15 text-[#C6A46A]'
                        : 'border-[#E7DED1] bg-white text-[#8A7B6B]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </Modal>

      {/* View Supplier Drawer */}
      <Drawer
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.companyName ?? ''}
        subtitle={viewing ? `${viewing.id} • ${viewing.paymentTerms} terms` : undefined}
        footer={
          viewing && (
            <button
              type="button"
              onClick={() => {
                navigate(`/purchases?supplier=${viewing.id}`);
                setViewing(null);
              }}
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              Create Purchase Order
            </button>
          )
        }
      >
        {viewing && (
          <div className="space-y-5 text-sm">
            <div className="rounded-xl border border-[#E7DED1] bg-[#FAF7F0] p-4 space-y-1.5 text-xs">
              <p className="text-[#8A7B6B]">Contact: <strong className="text-[#302820]">{viewing.contactPerson}</strong></p>
              <p className="text-[#8A7B6B]">Email: <span className="text-[#302820]">{viewing.email}</span></p>
              <p className="text-[#8A7B6B]">Phone: <span className="text-[#302820]">{viewing.phone}</span></p>
              <p className="text-[#8A7B6B]">Address: <span className="text-[#302820]">{viewing.address}</span></p>
              <p className="text-[#8A7B6B]">Outstanding Balance: <strong className="text-[#C58A32]">{formatCurrency(viewing.outstandingBalance)}</strong></p>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                Products Supplied ({products.filter((p) => p.supplierId === viewing.id).length})
              </h3>
              <div className="space-y-1.5">
                {products
                  .filter((p) => p.supplierId === viewing.id)
                  .map((p) => (
                    <div key={p.id} className="flex justify-between rounded-lg border border-[#E7DED1] px-3 py-2 text-xs">
                      <span className="font-medium text-[#302820]">{p.name} ({p.sku})</span>
                      <span className="text-[#8A7B6B]">Cost: {formatCurrency(p.costPrice)}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                Purchase Order History
              </h3>
              <div className="space-y-2">
                {purchases
                  .filter((po) => po.supplierId === viewing.id)
                  .map((po) => (
                    <div key={po.id} className="flex items-center justify-between rounded-lg border border-[#E7DED1] px-3 py-2 text-xs">
                      <div>
                        <p className="font-semibold text-[#302820]">{po.id}</p>
                        <p className="text-[#8A7B6B]">{formatDate(po.orderDate, settings.dateFormat)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#302820]">{formatCurrency(po.totalAmount)}</p>
                        <StatusBadge status={po.deliveryStatus} />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={async () => {
          if (!archiveTarget) return;
          await archiveSupplier(archiveTarget.id);
          addToast({ type: 'info', title: `Archived ${archiveTarget.companyName}` });
          setArchiveTarget(null);
        }}
        title="Archive Supplier"
        message={`Archive "${archiveTarget?.companyName}"? Historical purchase orders will be preserved.`}
        confirmLabel="Archive Supplier"
        tone="danger"
      />
    </div>
  );
};
