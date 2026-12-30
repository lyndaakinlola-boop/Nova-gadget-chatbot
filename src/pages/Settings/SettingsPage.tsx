import React, { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Bell,
  Building2,
  Database,
  Download,
  RotateCcw,
  Save,
  Shield,
  Sliders,
  Upload,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import { exportJsonBackup } from '../../services/exports/exportService';
import { formatDateTime } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/StatusBadge';
import type { BusinessSettings } from '../../types';
import type { ImportType } from '../../services/imports/importService';

export const SettingsPage: React.FC = () => {
  const { openImportModal, openResetDialog } = useOutletContext<{
    openImportModal: (type?: ImportType | null) => void;
    openResetDialog: () => void;
  }>();

  const {
    settings,
    products,
    customers,
    suppliers,
    sales,
    purchases,
    staff,
    notifications,
    importHistory,
    updateSettings,
    markAllNotificationsRead,
    addToast,
  } = useBusiness();

  const [form, setForm] = useState<BusinessSettings>(settings);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateSettings(form);
    addToast({
      type: 'success',
      title: 'Settings saved',
      description: 'Business profile and rules persisted locally in IndexedDB.',
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportAll = () => {
    exportJsonBackup(
      {
        exportedAt: new Date().toISOString(),
        settings,
        products,
        customers,
        suppliers,
        sales,
        purchases,
        staff,
      },
      'glow-beauty-store-backup.json'
    );
    addToast({ type: 'success', title: 'Full business data exported (.json)' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#302820]">Settings</h1>
        <p className="mt-1 text-sm text-[#8A7B6B]">
          Configure Glow Beauty Store profile, business rules, notifications, and local data.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Business Profile */}
        <section className="rounded-xl border border-[#E7DED1] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#C6A46A]" />
            <h2 className="text-base font-semibold text-[#302820]">Business Profile</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#302820]">Business Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Business Category</label>
              <input
                type="text"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Address</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Opening Hours</label>
              <input
                type="text"
                value={`${form.openingTime} – ${form.closingTime}`}
                onChange={(e) => {
                  const [open, close] = e.target.value.split('–').map((s) => s.trim());
                  setForm({
                    ...form,
                    openingTime: open || form.openingTime,
                    closingTime: close || form.closingTime,
                  });
                }}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#302820]">Description</label>
              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#302820]">Custom Logo (Optional)</label>
              <div className="mt-1 flex items-center gap-3">
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="text-xs" />
                {form.logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, logoDataUrl: undefined })}
                    className="text-xs text-[#C94C4C] hover:underline"
                  >
                    Restore default logo
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Business Rules & Preferences */}
        <section className="rounded-xl border border-[#E7DED1] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <Sliders className="h-5 w-5 text-[#C6A46A]" />
            <h2 className="text-base font-semibold text-[#302820]">Business Rules &amp; Preferences</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="block text-xs font-medium text-[#302820]">
                Monthly Sales Target (₦)
              </label>
              <input
                type="number"
                min={0}
                value={form.monthlySalesTarget}
                onChange={(e) =>
                  setForm({ ...form, monthlySalesTarget: Math.max(0, Number(e.target.value)) })
                }
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">
                Default Low-Stock Threshold
              </label>
              <input
                type="number"
                min={1}
                value={form.defaultLowStockThreshold}
                onChange={(e) =>
                  setForm({
                    ...form,
                    defaultLowStockThreshold: Math.max(1, Number(e.target.value)),
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">
                Late Arrival Threshold
              </label>
              <input
                type="time"
                value={form.lateArrivalThreshold}
                onChange={(e) => setForm({ ...form, lateArrivalThreshold: e.target.value })}
                className="mt-1 w-full rounded-lg border border-[#E7DED1] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#302820]">Date Format</label>
              <select
                value={form.dateFormat}
                onChange={(e) =>
                  setForm({ ...form, dateFormat: e.target.value as BusinessSettings['dateFormat'] })
                }
                className="mt-1 w-full rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm"
              >
                <option value="DD MMM YYYY">29 Dec 2026</option>
                <option value="YYYY-MM-DD">2026-12-29</option>
                <option value="DD/MM/YYYY">29/12/2026</option>
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="inline-flex items-center gap-2 text-sm text-[#302820]">
              <input
                type="checkbox"
                checked={form.autoDeductStockOnSale}
                onChange={(e) => setForm({ ...form, autoDeductStockOnSale: e.target.checked })}
                className="h-4 w-4 rounded border-[#E7DED1]"
              />
              Automatically deduct inventory stock for completed sales
            </label>
          </div>
        </section>

        {/* Notifications */}
        <section className="rounded-xl border border-[#E7DED1] bg-white p-6 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-[#C6A46A]" />
              <h2 className="text-base font-semibold text-[#302820]">Notifications</h2>
            </div>
            <button
              type="button"
              onClick={() => markAllNotificationsRead()}
              className="text-xs font-medium text-[#C6A46A] hover:underline"
            >
              Mark all as read ({notifications.filter((n) => !n.read).length} unread)
            </button>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            {(
              [
                ['lowStock', 'Low Stock Alerts (Director Alerts)'],
                ['sales', 'Sales Activity'],
                ['purchases', 'Purchase Deliveries'],
                ['payroll', 'Payroll Reminders'],
                ['soundEnabled', 'Notification Sound (Chime)'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className="inline-flex items-center gap-2 text-[#302820]">
                <input
                  type="checkbox"
                  checked={form.notificationPreferences[key] ?? true}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      notificationPreferences: {
                        ...form.notificationPreferences,
                        [key]: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 rounded accent-[#C6A46A]"
                />
                {label}
              </label>
            ))}
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-[#C6A46A] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#A98245]"
          >
            <Save className="h-4 w-4" /> Save All Settings
          </button>
        </div>
      </form>

      {/* Illustrative Roles */}
      <section className="rounded-xl border border-[#E7DED1] bg-white p-6 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <Shield className="h-5 w-5 text-[#C6A46A]" />
          <h2 className="text-base font-semibold text-[#302820]">Staff &amp; Roles (Illustrative)</h2>
        </div>
        <p className="mb-3 text-xs text-[#8A7B6B]">
          Role labels (Owner, Manager, Sales Staff, Inventory Staff) are illustrative in this frontend-only portfolio demo. Real authentication and permission enforcement are not enabled.
        </p>
        <div className="grid gap-3 sm:grid-cols-4 text-xs">
          {[
            ['Owner', 'Full visibility across financials, payroll & settings'],
            ['Manager', 'Store operations, staff scheduling & approvals'],
            ['Sales Staff', 'Counter checkout, receipts & customer profiles'],
            ['Inventory Staff', 'Restocking, purchase receipts & stock adjustments'],
          ].map(([r, desc]) => (
            <div key={r} className="rounded-lg border border-[#E7DED1] bg-[#FAF7F0] p-3">
              <p className="font-semibold text-[#302820]">{r}</p>
              <p className="mt-1 text-[#8A7B6B]">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-xl border border-[#E7DED1] bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-5 w-5 text-[#C6A46A]" />
          <h2 className="text-base font-semibold text-[#302820]">Data Management &amp; Import History</h2>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Download className="h-4 w-4 text-[#8A7B6B]" /> Export All Business Data (.json)
          </button>
          <button
            type="button"
            onClick={() => openImportModal(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-4 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
          >
            <Upload className="h-4 w-4 text-[#C6A46A]" /> Import Business Data
          </button>
          <button
            type="button"
            onClick={openResetDialog}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-4 py-2 text-sm font-medium text-[#C94C4C] hover:bg-red-100"
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </button>
        </div>

        <div className="text-xs text-[#8A7B6B]">
          Local IndexedDB stores: <strong>{products.length}</strong> products •{' '}
          <strong>{customers.length}</strong> customers • <strong>{sales.length}</strong> sales •{' '}
          <strong>{purchases.length}</strong> purchase orders • <strong>{staff.length}</strong> staff.
        </div>

        {importHistory.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-[#E7DED1]">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF7F0] text-[#8A7B6B]">
                <tr>
                  <th className="px-3 py-2 font-medium">Filename</th>
                  <th className="px-3 py-2 font-medium">Type</th>
                  <th className="px-3 py-2 font-medium">Date</th>
                  <th className="px-3 py-2 font-medium">Rows (OK / Failed)</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7DED1]">
                {importHistory.map((h) => (
                  <tr key={h.id}>
                    <td className="px-3 py-2 font-medium text-[#302820]">{h.filename}</td>
                    <td className="px-3 py-2">{h.importType}</td>
                    <td className="px-3 py-2 text-[#8A7B6B]">{formatDateTime(h.date)}</td>
                    <td className="px-3 py-2">
                      {h.successfulRows} / {h.failedRows} (of {h.totalRows})
                    </td>
                    <td className="px-3 py-2">
                      <StatusBadge status={h.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
