import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Info,
  Menu,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  Upload,
  User,
} from 'lucide-react';
import { useBusiness } from '../../context/BusinessContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { Modal } from '../ui/Modal';

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenImportModal: () => void;
  onOpenResetDialog: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onOpenMobileMenu,
  onOpenImportModal,
  onOpenResetDialog,
}) => {
  const navigate = useNavigate();
  const {
    settings,
    products,
    customers,
    suppliers,
    sales,
    staff,
    notifications,
    lastNotificationAt,
    markNotificationRead,
    markAllNotificationsRead,
  } = useBusiness();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [demoProfileOpen, setDemoProfileOpen] = useState(false);
  const [bellAnimating, setBellAnimating] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (lastNotificationAt === 0) return;
    setBellAnimating(true);
    const timer = setTimeout(() => setBellAnimating(false), 900);
    return () => clearTimeout(timer);
  }, [lastNotificationAt]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    return {
      products: products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        )
        .slice(0, 4),
      customers: customers
        .filter(
          (c) =>
            c.fullName.toLowerCase().includes(q) ||
            c.id.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q)
        )
        .slice(0, 4),
      suppliers: suppliers
        .filter(
          (s) =>
            s.companyName.toLowerCase().includes(q) ||
            s.id.toLowerCase().includes(q)
        )
        .slice(0, 3),
      sales: sales
        .filter((s) => s.id.toLowerCase().includes(q))
        .slice(0, 4),
      staff: staff
        .filter(
          (st) =>
            st.fullName.toLowerCase().includes(q) ||
            st.role.toLowerCase().includes(q)
        )
        .slice(0, 3),
    };
  }, [searchQuery, products, customers, suppliers, sales, staff]);

  const totalMatches = searchResults
    ? searchResults.products.length +
      searchResults.customers.length +
      searchResults.suppliers.length +
      searchResults.sales.length +
      searchResults.staff.length
    : 0;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 sm:gap-3 border-b border-[#E7DED1] bg-white px-3 sm:px-4 lg:px-6 no-print">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg p-2 text-[#8A7B6B] hover:bg-[#F3EDE2] hover:text-[#302820] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Global Search */}
          <div className="relative w-full max-w-md min-w-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A7B6B]" />
            <input
              type="search"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, customers, sales, staff..."
              aria-label="Global search"
              className="w-full rounded-lg border border-[#E7DED1] bg-[#FAF7F0] py-2 pl-9 pr-3 text-sm text-[#302820] placeholder:text-[#8A7B6B] focus:border-[#C6A46A] focus:bg-white focus:outline-none"
            />

            {searchFocused && searchQuery.trim().length > 0 && searchResults && (
              <div className="absolute left-0 right-0 z-50 mt-2 max-h-96 overflow-y-auto rounded-xl border border-[#E7DED1] bg-white p-2 shadow-xl">
                {totalMatches === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-[#8A7B6B]">
                    No matching records found for “{searchQuery}”.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {searchResults.products.length > 0 && (
                      <div>
                        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#8A7B6B]">
                          Products
                        </p>
                        {searchResults.products.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onMouseDown={() => {
                              navigate(`/inventory?search=${encodeURIComponent(p.sku)}`);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-[#FAF7F0]"
                          >
                            <span className="font-medium text-[#302820]">
                              {p.name}{' '}
                              <span className="text-xs text-[#8A7B6B]">({p.sku})</span>
                            </span>
                            <span className="text-xs font-medium text-[#A98245]">
                              {formatCurrency(p.sellingPrice)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.customers.length > 0 && (
                      <div>
                        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#8A7B6B]">
                          Customers
                        </p>
                        {searchResults.customers.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onMouseDown={() => {
                              navigate(`/customers?search=${encodeURIComponent(c.fullName)}`);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-[#FAF7F0]"
                          >
                            <span className="font-medium text-[#302820]">{c.fullName}</span>
                            <span className="text-xs text-[#8A7B6B]">{c.id}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.sales.length > 0 && (
                      <div>
                        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#8A7B6B]">
                          Sales Transactions
                        </p>
                        {searchResults.sales.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onMouseDown={() => {
                              navigate(`/sales?search=${encodeURIComponent(s.id)}`);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-[#FAF7F0]"
                          >
                            <span className="font-medium text-[#302820]">{s.id}</span>
                            <span className="text-xs font-medium text-[#27845B]">
                              {formatCurrency(s.total)}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.suppliers.length > 0 && (
                      <div>
                        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#8A7B6B]">
                          Suppliers
                        </p>
                        {searchResults.suppliers.map((sup) => (
                          <button
                            key={sup.id}
                            type="button"
                            onMouseDown={() => {
                              navigate(`/suppliers?search=${encodeURIComponent(sup.companyName)}`);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-[#FAF7F0]"
                          >
                            <span className="font-medium text-[#302820]">{sup.companyName}</span>
                            <span className="text-xs text-[#8A7B6B]">{sup.id}</span>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.staff.length > 0 && (
                      <div>
                        <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-[#8A7B6B]">
                          Staff
                        </p>
                        {searchResults.staff.map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onMouseDown={() => {
                              navigate(`/staff?search=${encodeURIComponent(st.fullName)}`);
                              setSearchQuery('');
                            }}
                            className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-[#FAF7F0]"
                          >
                            <span className="font-medium text-[#302820]">{st.fullName}</span>
                            <span className="text-xs text-[#8A7B6B]">{st.role}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          <button
            type="button"
            onClick={onOpenImportModal}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7DED1] bg-white px-2.5 py-2 text-xs font-medium text-[#302820] hover:bg-[#F3EDE2]/60 sm:px-3 sm:text-sm"
            aria-label="Import Data"
          >
            <Upload className="h-4 w-4 text-[#A98245]" />
            <span className="hidden sm:inline">Import Data</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
              }}
              className="relative rounded-lg border border-[#E7DED1] bg-white p-2 text-[#8A7B6B] hover:bg-[#F3EDE2]/60 hover:text-[#302820]"
              aria-label="Notifications"
            >
              <Bell className={`h-4 w-4 ${bellAnimating ? 'animate-bell-ring text-[#A98245]' : ''}`} />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C94C4C] px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 z-50 mt-2 w-[calc(100vw-2rem)] max-w-sm sm:w-96 rounded-xl border border-[#E7DED1] bg-white shadow-xl">
                <div className="flex items-center justify-between border-b border-[#E7DED1] px-4 py-3">
                  <span className="text-sm font-semibold text-[#302820]">
                    Notifications ({unreadCount} unread)
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markAllNotificationsRead()}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#A98245] hover:underline"
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 divide-y divide-[#E7DED1] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-4 py-6 text-center text-xs text-[#8A7B6B]">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.slice(0, 15).map((n) => {
                      const isCritical = n.type === 'out_of_stock';
                      const isWarning = n.type === 'low_stock';
                      return (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-[#FAF7F0] ${
                            !n.read ? 'bg-[#FAF7F0]' : ''
                          }`}
                        >
                          <div className="mt-0.5 shrink-0">
                            {isCritical ? (
                              <ShieldAlert className="h-4 w-4 text-[#C94C4C]" />
                            ) : isWarning ? (
                              <AlertTriangle className="h-4 w-4 text-[#C58A32]" />
                            ) : (
                              <span
                                className={`mt-1.5 block h-2 w-2 rounded-full ${
                                  n.read ? 'bg-[#E7DED1]' : 'bg-[#C6A46A]'
                                }`}
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="text-xs font-semibold text-[#302820]">{n.title}</p>
                              {n.isDirectorAlert && (
                                <span className="rounded bg-[#C58A32]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#C58A32]">
                                  Director Alert
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-[#8A7B6B]">{n.message}</p>
                            {n.sku && (
                              <p className="mt-1 text-[11px] font-medium text-[#302820]">
                                SKU: {n.sku} • Stock: {n.currentStock ?? 0} / Min: {n.minimumStock ?? 0}
                              </p>
                            )}
                            <p className="mt-1 text-[11px] text-[#8A7B6B]">
                              {formatDateTime(n.date)}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((o) => !o);
                setNotifOpen(false);
              }}
              className="flex items-center gap-2 rounded-lg border border-[#E7DED1] bg-white px-2 py-1.5 text-sm hover:bg-[#F3EDE2]/60 sm:px-2.5"
              aria-label="User profile menu"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#302820] text-xs font-semibold text-[#FAF7F0]">
                SJ
              </div>
              <div className="hidden text-left md:block">
                <p className="text-xs font-semibold leading-none text-[#302820]">Sarah Johnson</p>
                <p className="mt-0.5 text-[11px] leading-none text-[#8A7B6B]">Store Manager</p>
              </div>
            </button>

            {profileOpen && (
              <div className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-[#E7DED1] bg-white p-1.5 shadow-xl">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setDemoProfileOpen(true);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#302820] hover:bg-[#FAF7F0]"
                >
                  <User className="h-4 w-4 text-[#8A7B6B]" />
                  View Demo Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#302820] hover:bg-[#FAF7F0]"
                >
                  <Settings className="h-4 w-4 text-[#8A7B6B]" />
                  Business Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onOpenResetDialog();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#C94C4C] hover:bg-[#C94C4C]/10"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Demo Data
                </button>
                <div className="my-1 border-t border-[#E7DED1]" />
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setAboutModalOpen(true);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-[#8A7B6B] hover:bg-[#FAF7F0] hover:text-[#302820]"
                >
                  <Info className="h-4 w-4" />
                  About This Demo
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Demo Profile Modal */}
      <Modal
        open={demoProfileOpen}
        onClose={() => setDemoProfileOpen(false)}
        title="Demo Operator Profile"
        size="sm"
      >
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#302820] text-base font-bold text-[#FAF7F0]">
              SJ
            </div>
            <div>
              <p className="font-semibold text-[#302820]">Sarah Johnson</p>
              <p className="text-xs text-[#8A7B6B]">Store Manager • {settings.name}</p>
            </div>
          </div>
          <div className="rounded-lg border border-[#E7DED1] bg-[#FAF7F0] p-3 text-xs text-[#8A7B6B]">
            This is a frontend-only portfolio demonstration by AutoWeb. No real account authentication is active; all changes persist locally in your browser&apos;s IndexedDB.
          </div>
        </div>
      </Modal>

      {/* About Demo Modal */}
      <Modal
        open={aboutModalOpen}
        onClose={() => setAboutModalOpen(false)}
        title="About Glow Beauty Store System"
        size="md"
      >
        <div className="space-y-3 text-sm text-[#8A7B6B]">
          <p>
            <strong className="text-[#302820]">Beauty &amp; Cosmetics Business Management System</strong> is a complete frontend-only retail operations platform built for <strong className="text-[#302820]">Glow Beauty Store</strong> (AutoWeb Portfolio Project).
          </p>
          <p>
            All sales, inventory movements, customer histories, purchase orders, attendance, payroll, expenses, returns, and financial reports run in real time using browser-local IndexedDB persistence.
          </p>
        </div>
      </Modal>
    </>
  );
};
