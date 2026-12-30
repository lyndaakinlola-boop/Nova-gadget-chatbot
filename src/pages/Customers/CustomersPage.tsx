import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Archive,
  DollarSign,
  Download,
  Edit3,
  Eye,
  Plus,
  Search,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import { getCustomerMetrics } from '../../services/calculations/businessCalculations';
import { BUSINESS_CURRENT_DATE, formatCurrency, formatDate } from '../../utils/formatters';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Pagination } from '../../components/ui/Pagination';
import { ConfirmDialog, Drawer, Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { exportToCSV, exportToExcel } from '../../services/exports/exportService';
import type { Customer, CustomerType } from '../../types';

export const CustomersPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const {
    settings,
    customers,
    sales,
    addCustomer,
    updateCustomer,
    deleteOrArchiveCustomer,
    addToast,
  } = useBusiness();

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<Customer | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [customerType, setCustomerType] = useState<CustomerType>('New');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) setSearch(q);
  }, [searchParams]);

  const enrichedCustomers = useMemo(() => {
    return customers
      .filter((c) => c.status !== 'Archived')
      .map((c) => ({
        ...c,
        metrics: getCustomerMetrics(c.id, sales),
      }));
  }, [customers, sales]);

  const summary = useMemo(() => {
    const totalCustomers = enrichedCustomers.length;
    const newCustomers = enrichedCustomers.filter((c) => c.customerType === 'New').length;
    const returningCustomers = enrichedCustomers.filter(
      (c) => c.customerType === 'Returning' || c.customerType === 'Regular'
    ).length;
    const totalCustomerRevenue = enrichedCustomers.reduce(
      (s, c) => s + c.metrics.totalSpending,
      0
    );
    return { totalCustomers, newCustomers, returningCustomers, totalCustomerRevenue };
  }, [enrichedCustomers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedCustomers.filter((c) => {
      if (typeFilter !== 'ALL' && c.customerType !== typeFilter) return false;
      if (q) {
        return (
          c.fullName.toLowerCase().includes(q) ||
          c.id.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enrichedCustomers, search, typeFilter]);

  const paginated = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page, pageSize]);

  const openAdd = () => {
    setEditing(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setCustomerType('New');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setFullName(c.fullName);
    setEmail(c.email);
    setPhone(c.phone ?? '');
    setCustomerType(c.customerType);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (editing) {
      await updateCustomer({
        ...editing,
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        customerType,
      });
      addToast({ type: 'success', title: `Updated ${fullName}` });
    } else {
      await addCustomer({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        customerType,
        registrationDate: BUSINESS_CURRENT_DATE,
      });
      addToast({ type: 'success', title: `Customer ${fullName} added` });
    }
    setModalOpen(false);
  };

  const handleConfirmArchive = async () => {
    if (!archiveTarget) return;
    const res = await deleteOrArchiveCustomer(archiveTarget.id);
    addToast({
      type: 'info',
      title: res === 'archived' ? 'Customer archived' : 'Customer deleted',
      description:
        res === 'archived'
          ? `${archiveTarget.fullName} was archived to preserve historical sales.`
          : `${archiveTarget.fullName} was removed.`,
    });
    setArchiveTarget(null);
  };

  const handleExport = (format: 'csv' | 'xlsx') => {
    const rows = filtered.map((c) => ({
      'Customer ID': c.id,
      Name: c.fullName,
      Email: c.email,
      Phone: c.phone ?? '',
      Type: c.customerType,
      'Total Purchases': c.metrics.totalTransactions,
      'Total Spending': c.metrics.totalSpending,
      'Last Purchase': c.metrics.lastPurchaseDate ?? '',
      Status: c.status,
    }));
    if (format === 'csv') exportToCSV(rows, 'glow-beauty-customers.csv');
    else exportToExcel(rows, 'glow-beauty-customers.xlsx', 'Customers');
    addToast({ type: 'success', title: `Exported ${rows.length} customers` });
  };

  const viewingMetrics = viewing ? getCustomerMetrics(viewing.id, sales) : null;
  const viewingSales = viewing
    ? sales.filter((s) => s.customerId === viewing.id)
    : [];
  const topProductsForCustomer = useMemo(() => {
    if (!viewing) return [];
    const counts = new Map<string, { name: string; qty: number }>();
    for (const s of viewingSales.filter((x) => x.status === 'Completed')) {
      for (const item of s.items) {
        const prev = counts.get(item.productId) ?? { name: item.productName, qty: 0 };
        prev.qty += item.quantity;
        counts.set(item.productId, prev);
      }
    }
    return Array.from(counts.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [viewing, viewingSales]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#302820]">Customers</h1>
          <p className="mt-1 text-sm text-[#8A7B6B]">
            Customer directory, purchase frequency, and lifetime spending calculated from sales.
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
            <Plus className="h-4 w-4" /> Add Customer
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Total Customers" value={String(summary.totalCustomers)} subtitle="Active customer profiles" icon={Users} tone="navy" />
        <KpiCard title="New Customers" value={String(summary.newCustomers)} subtitle="First-time & recent signups" icon={UserPlus} tone="blue" />
        <KpiCard title="Returning & Regular" value={String(summary.returningCustomers)} subtitle="Repeat store shoppers" icon={UserCheck} tone="green" />
        <KpiCard title="Customer Revenue" value={formatCurrency(summary.totalCustomerRevenue)} subtitle="Attributed to named profiles" icon={DollarSign} tone="amber" />
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-[#E7DED1] bg-white p-4 shadow-xs sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7B6B]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by customer name, ID, or email..."
            className="w-full rounded-lg border border-[#E7DED1] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm focus:border-[#C6A46A] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by customer type"
          className="rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
        >
          <option value="ALL">All Customer Types</option>
          <option value="New">New</option>
          <option value="Returning">Returning</option>
          <option value="Regular">Regular</option>
        </select>
      </div>

      <div className="rounded-xl border border-[#E7DED1] bg-white shadow-xs">
        {filtered.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No customers match"
            description="Try a different search query or add a new customer."
            actionLabel="Add Customer"
            onAction={openAdd}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7DED1] bg-[#FAF7F0] text-xs text-[#8A7B6B]">
                  <tr>
                    <th className="px-4 py-3 font-medium">ID</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Phone</th>
                    <th className="px-4 py-3 font-medium">Type</th>
                    <th className="px-4 py-3 font-medium">Purchases</th>
                    <th className="px-4 py-3 font-medium">Total Spending</th>
                    <th className="px-4 py-3 font-medium">Last Purchase</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7DED1]">
                  {paginated.map((c) => (
                    <tr key={c.id} className="hover:bg-[#FAF7F0]">
                      <td className="px-4 py-3 font-mono text-xs text-[#8A7B6B]">{c.id}</td>
                      <td className="px-4 py-3 font-medium text-[#302820]">{c.fullName}</td>
                      <td className="px-4 py-3 text-[#8A7B6B]">{c.email}</td>
                      <td className="px-4 py-3 text-[#8A7B6B]">{c.phone ?? '—'}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.customerType} />
                      </td>
                      <td className="px-4 py-3 font-medium text-[#302820]">
                        {c.metrics.totalTransactions}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#302820]">
                        {formatCurrency(c.metrics.totalSpending)}
                      </td>
                      <td className="px-4 py-3 text-[#8A7B6B]">
                        {c.metrics.lastPurchaseDate
                          ? formatDate(c.metrics.lastPurchaseDate, settings.dateFormat)
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={c.status} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewing(c)}
                            title="View Customer"
                            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#C6A46A]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(c)}
                            title="Edit Customer"
                            className="rounded-lg p-1.5 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820]"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setArchiveTarget(c)}
                            title="Archive Customer"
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
              totalItems={filtered.length}
              onPageChange={setPage}
              onPageSizeChange={(s) => {
                setPageSize(s);
                setPage(1);
              }}
            />
          </>
        )}
      </div>

      {/* Add/Edit Customer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.fullName}` : 'Add New Customer'}
        size="md"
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
              form="customer-form"
              className="rounded-lg bg-[#C6A46A] px-4 py-2 text-sm font-medium text-white hover:bg-[#A98245]"
            >
              {editing ? 'Save Changes' : 'Add Customer'}
            </button>
          </>
        }
      >
        <form id="customer-form" onSubmit={handleSave} className="space-y-3">
          {formError && (
            <div className="rounded-lg border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-3 py-2 text-xs text-[#C94C4C]">
              {formError}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[#302820]">Full Name *</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#302820]">Email Address *</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Phone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Customer Type</label>
              <select
                value={customerType}
                onChange={(e) => setCustomerType(e.target.value as CustomerType)}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                <option value="New">New</option>
                <option value="Returning">Returning</option>
                <option value="Regular">Regular</option>
              </select>
            </div>
          </div>
        </form>
      </Modal>

      {/* View Customer Drawer */}
      <Drawer
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.fullName ?? ''}
        subtitle={viewing ? `${viewing.id} • ${viewing.customerType} Customer` : undefined}
      >
        {viewing && viewingMetrics && (
          <div className="space-y-5 text-sm">
            <div className="rounded-xl border border-[#E7DED1] bg-[#FAF7F0] p-4 space-y-2">
              <p className="text-xs text-[#8A7B6B]">Email: <span className="text-[#302820]">{viewing.email}</span></p>
              <p className="text-xs text-[#8A7B6B]">Phone: <span className="text-[#302820]">{viewing.phone ?? '—'}</span></p>
              <p className="text-xs text-[#8A7B6B]">Registered: <span className="text-[#302820]">{formatDate(viewing.registrationDate, settings.dateFormat)}</span></p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E7DED1] p-3.5">
                <p className="text-xs text-[#8A7B6B]">Total Spending</p>
                <p className="mt-1 text-lg font-bold text-[#27845B]">
                  {formatCurrency(viewingMetrics.totalSpending)}
                </p>
              </div>
              <div className="rounded-xl border border-[#E7DED1] p-3.5">
                <p className="text-xs text-[#8A7B6B]">Transactions</p>
                <p className="mt-1 text-lg font-bold text-[#302820]">
                  {viewingMetrics.totalTransactions}
                </p>
              </div>
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                Most Frequently Purchased Products
              </h3>
              {topProductsForCustomer.length === 0 ? (
                <p className="text-xs text-[#8A7B6B]">No completed purchases yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {topProductsForCustomer.map((tp, idx) => (
                    <div key={idx} className="flex justify-between rounded-lg border border-[#E7DED1] px-3 py-2 text-xs">
                      <span className="font-medium text-[#302820]">{tp.name}</span>
                      <span className="text-[#C6A46A] font-semibold">{tp.qty} units</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                Purchase History
              </h3>
              <div className="space-y-2">
                {viewingSales.length === 0 ? (
                  <p className="text-xs text-[#8A7B6B]">No transactions found.</p>
                ) : (
                  viewingSales.map((s) => (
                    <div key={s.id} className="flex items-center justify-between rounded-lg border border-[#E7DED1] px-3 py-2 text-xs">
                      <div>
                        <p className="font-medium text-[#302820]">{s.id}</p>
                        <p className="text-[#8A7B6B]">{formatDate(s.date, settings.dateFormat)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#302820]">{formatCurrency(s.total)}</p>
                        <StatusBadge status={s.status} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onClose={() => setArchiveTarget(null)}
        onConfirm={handleConfirmArchive}
        title="Archive Customer"
        message={`Remove or archive "${archiveTarget?.fullName}"? Customers with purchase history are archived so historical sales remain intact.`}
        confirmLabel="Confirm"
        tone="danger"
      />
    </div>
  );
};
