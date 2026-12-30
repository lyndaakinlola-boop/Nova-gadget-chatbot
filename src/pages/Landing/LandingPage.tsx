import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Menu,
  Package,
  PackagePlus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Logo } from '../../components/ui/Logo';
import { KpiCard } from '../../components/ui/KpiCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useBusiness } from '../../context/BusinessContext';
import {
  calculateEstimatedProfit,
  calculateInventoryValue,
  getCompletedSales,
  getStockStatus,
} from '../../services/calculations/businessCalculations';
import { formatCurrency } from '../../utils/formatters';

const FEATURES = [
  {
    title: 'Sales & Revenue',
    icon: ShoppingBag,
    route: '/sales',
    description:
      'Record multi-item counter sales, apply discounts, print receipts, process returns, and automatically deduct shelf stock.',
  },
  {
    title: 'Inventory Control',
    icon: Package,
    route: '/inventory',
    description:
      'Manage 35+ beauty SKUs across Skincare, Makeup, Haircare, and Accessories with stock movements, restocking, and alerts.',
  },
  {
    title: 'Customers',
    icon: Users,
    route: '/customers',
    description:
      'Track New, Returning, and Regular shoppers with lifetime spending and purchase history calculated from real sales.',
  },
  {
    title: 'Suppliers',
    icon: Truck,
    route: '/suppliers',
    description:
      'Maintain wholesale vendor contacts, payment terms, supplied product catalogues, and outstanding balances.',
  },
  {
    title: 'Purchases',
    icon: ClipboardList,
    route: '/purchases',
    description:
      'Create purchase orders and receive full or partial deliveries that immediately update inventory and stock ledgers.',
  },
  {
    title: 'Staff Directory',
    icon: UserCheck,
    route: '/staff',
    description:
      'Organise store managers, sales associates, cashiers, and inventory officers with performance and payroll links.',
  },
  {
    title: 'Attendance',
    icon: CalendarCheck,
    route: '/attendance',
    description:
      'Clock-in and clock-out station with automatic late detection, lateness reasons, working hours, and calendar view.',
  },
  {
    title: 'Payroll',
    icon: Wallet,
    route: '/payroll',
    description:
      'Compute monthly Gross Pay and Net Pay with explicit allowances, bonuses, and approved deductions.',
  },
  {
    title: 'Reports & Analytics',
    icon: BarChart3,
    route: '/reports',
    description:
      'Real-time Sales, Inventory, Customer, Staff, and Financial P&L reports with CSV, Excel, and print support.',
  },
];

const BENEFITS = [
  {
    title: 'Prevent Stockouts on Hero SKUs',
    description:
      'Automatic low-stock and out-of-stock director alerts notify you the moment serums, foundations, or oils hit their minimum threshold.',
  },
  {
    title: 'True Profit, Not Guesswork',
    description:
      'Every completed sale calculates Cost of Goods Sold (COGS), Gross Profit, and Estimated Net Profit after rent, power, and marketing expenses.',
  },
  {
    title: 'Connected Store Operations',
    description:
      'Receiving a supplier purchase order immediately makes stock available in Record Sale and updates Overview, Reports, and Stock Movements.',
  },
  {
    title: 'Zero Setup Required',
    description:
      'Runs 100% in your browser using local IndexedDB storage with preloaded Glow Beauty Store records—explore freely and reset anytime.',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, products, sales, expenses, stockMovements } = useBusiness();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const completedSales = useMemo(() => getCompletedSales(sales), [sales]);
  const financials = useMemo(
    () => calculateEstimatedProfit(sales, expenses, products),
    [sales, expenses, products]
  );
  const inventoryValue = useMemo(() => calculateInventoryValue(products), [products]);
  const lowStockCount = useMemo(
    () => products.filter((p) => p.status !== 'Archived' && p.quantity <= p.minimumStock).length,
    [products]
  );
  const recentStock = useMemo(
    () =>
      stockMovements
        .filter((m) => m.quantityChange > 0 && (m.movementType === 'Purchase received' || m.movementType === 'Restock'))
        .slice(0, 3),
    [stockMovements]
  );

  const handleExploreDemo = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#302820]">
      {/* Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E7DED1] bg-[#FAF7F0]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" className="shrink-0">
            <Logo
              variant="full"
              customLogoUrl={settings.logoDataUrl}
              businessName="Glow Beauty Store"
              subtitle="Business Management System"
            />
          </a>

          <nav className="hidden items-center gap-8 md:flex" aria-label="Landing Navigation">
            <a href="#features" className="text-sm font-medium text-[#8A7B6B] hover:text-[#302820] transition">
              Features
            </a>
            <a href="#benefits" className="text-sm font-medium text-[#8A7B6B] hover:text-[#302820] transition">
              Benefits
            </a>
            <a href="#about" className="text-sm font-medium text-[#8A7B6B] hover:text-[#302820] transition">
              About
            </a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <button
              type="button"
              onClick={handleExploreDemo}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C6A46A] px-5 py-2.5 text-sm font-semibold text-[#302820] shadow-xs transition hover:bg-[#A98245] hover:text-white"
            >
              Explore Demo
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="rounded-lg p-2 text-[#302820] hover:bg-[#F3EDE2] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#E7DED1] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-3">
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
              >
                Features
              </a>
              <a
                href="#benefits"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
              >
                Benefits
              </a>
              <a
                href="#about"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#302820] hover:bg-[#FAF7F0]"
              >
                About
              </a>
              <button
                type="button"
                onClick={handleExploreDemo}
                className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6A46A] px-5 py-3 text-sm font-bold text-[#302820] shadow-sm hover:bg-[#A98245]"
              >
                Explore Demo <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="top" className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 sm:pt-16 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C6A46A]/40 bg-[#F3EDE2] px-3.5 py-1.5 text-xs font-semibold text-[#A98245]">
            <Sparkles className="h-3.5 w-3.5" />
            Beauty &amp; Cosmetics Business Management System
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#302820] sm:text-5xl sm:leading-[1.15]">
            Everything You Need to Run a Modern Beauty &amp; Cosmetics Store
          </h1>

          <p className="mt-4 text-base leading-relaxed text-[#8A7B6B] sm:text-lg">
            Unify counter sales, real-time inventory, supplier purchases, customer history, staff
            attendance, payroll, and profit analytics in one refined workspace—preloaded with{' '}
            <strong className="text-[#302820]">Glow Beauty Store</strong> operations.
          </p>

          <div className="mt-9 flex justify-center">
            <button
              type="button"
              onClick={handleExploreDemo}
              className="cta-explore-demo group inline-flex w-full max-w-xs sm:w-auto sm:max-w-none items-center justify-center gap-3 rounded-2xl border border-[#A98245]/75 bg-gradient-to-b from-[#D2B27A] via-[#C6A46A] to-[#B89355] px-10 py-4.5 sm:px-12 sm:py-5 text-lg sm:text-xl font-bold tracking-wide text-[#302820] transition-all duration-300 hover:-translate-y-1 hover:from-[#C9A76C] hover:to-[#A98245] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#C6A46A]/50"
            >
              <span>Explore Demo</span>
              <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 stroke-[2.5] transition-transform duration-300 group-hover:translate-x-1.5" />
            </button>
          </div>
        </div>

        {/* Live Visual Preview of the Actual Dashboard */}
        <div className="mt-12 rounded-2xl border border-[#E7DED1] bg-white p-3 shadow-xl sm:p-5">
          {/* Browser Frame Bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E7DED1] pb-3">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-[#C94C4C]/60" />
              <span className="h-3 w-3 rounded-full bg-[#C58A32]/60" />
              <span className="h-3 w-3 rounded-full bg-[#27845B]/60" />
              <span className="ml-2 rounded-md bg-[#FAF7F0] px-2.5 py-1 text-xs font-medium text-[#8A7B6B]">
                Live Preview • {settings.name} ({settings.location})
              </span>
            </div>
            <button
              type="button"
              onClick={handleExploreDemo}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#302820] px-3 py-1.5 text-xs font-semibold text-[#FAF7F0] hover:bg-[#463B30]"
            >
              Open Interactive Dashboard <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Real-Data Dashboard Snapshot */}
          <div className="rounded-xl border border-[#E7DED1] bg-[#FAF7F0] p-4 sm:p-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                title="Total Revenue (All Time)"
                value={formatCurrency(financials.revenue)}
                subtitle={`${completedSales.length} completed sales`}
                icon={DollarSign}
                tone="gold"
              />
              <KpiCard
                title="Estimated Profit"
                value={formatCurrency(financials.estimatedProfit)}
                subtitle={`After COGS & ${formatCurrency(financials.totalExpenses)} expenses`}
                icon={TrendingUp}
                tone="green"
              />
              <KpiCard
                title="Inventory Value"
                value={formatCurrency(inventoryValue)}
                subtitle={`${products.length} beauty & cosmetic SKUs`}
                icon={Package}
                tone="amber"
              />
              <KpiCard
                title="Low / Out of Stock"
                value={`${lowStockCount} SKUs`}
                subtitle="Tracked with director alerts"
                icon={PackagePlus}
                tone="red"
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-[#E7DED1] bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                  Live Stock Replenishment Feed
                </p>
                <div className="mt-3 space-y-2">
                  {recentStock.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7DED1] bg-[#FAF7F0] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#302820]">{m.productName}</span>{' '}
                        <span className="text-[#8A7B6B]">({m.sku})</span>
                      </div>
                      <span className="font-semibold text-[#27845B]">+{m.quantityChange} units</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#E7DED1] bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#8A7B6B]">
                  Live Inventory Health
                </p>
                <div className="mt-3 space-y-2">
                  {products.slice(0, 3).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-lg border border-[#E7DED1] bg-[#FAF7F0] px-3 py-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#302820]">{p.name}</span>{' '}
                        <span className="text-[#8A7B6B]">• {p.quantity} left</span>
                      </div>
                      <StatusBadge status={getStockStatus(p)} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="border-t border-[#E7DED1] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#302820] sm:text-3xl">
              Complete Retail Operations in One System
            </h2>
            <p className="mt-2 text-sm text-[#8A7B6B] sm:text-base">
              Every module shares the same local business ledger so sales, stock, customers, staff,
              and financials stay synchronized.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="flex flex-col justify-between rounded-xl border border-[#E7DED1] bg-[#FAF7F0] p-6 transition hover:border-[#C6A46A] hover:shadow-sm"
                >
                  <div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6A46A]/18 text-[#A98245]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-[#302820]">{feat.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#8A7B6B]">
                      {feat.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(feat.route)}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#A98245] hover:underline"
                  >
                    Open {feat.title} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="border-t border-[#E7DED1] bg-[#FAF7F0] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A98245]">
                Built for Beauty Retailers
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#302820] sm:text-3xl">
                Designed Around How Cosmetics Stores Actually Operate
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#8A7B6B] sm:text-base">
                From tracking fast-moving skincare serums and lipstick shades to managing supplier
                deliveries and shift attendance, Glow Beauty Store keeps every number accurate.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {BENEFITS.map((b) => (
                <div
                  key={b.title}
                  className="rounded-xl border border-[#E7DED1] bg-white p-5 shadow-xs"
                >
                  <CheckCircle2 className="h-5 w-5 text-[#27845B]" />
                  <h3 className="mt-3 text-sm font-semibold text-[#302820]">{b.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#8A7B6B]">{b.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About & Second CTA */}
      <section id="about" className="border-t border-[#E7DED1] bg-[#302820] py-16 text-[#FAF7F0]">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-[#C6A46A]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Frontend-Only • Instant Browser Persistence • AutoWeb Portfolio
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to Explore the Live Glow Beauty Store System?
          </h2>
          <p className="mt-3 text-sm text-[#FAF7F0]/80 sm:text-base">
            Jump straight into the preloaded business dashboard. Record a sale, receive a purchase
            order, clock staff in and out, or import CSV/Excel spreadsheets—no login required.
          </p>
          <div className="mt-7 flex justify-center">
            <button
              type="button"
              onClick={handleExploreDemo}
              className="inline-flex items-center gap-2.5 rounded-xl bg-[#C6A46A] px-8 py-4 text-base font-bold text-[#302820] shadow-lg transition hover:bg-[#A98245] hover:text-white"
            >
              Explore Demo <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E7DED1] bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <Logo
            variant="full"
            customLogoUrl={settings.logoDataUrl}
            businessName="Glow Beauty Store"
            subtitle="Beauty & Cosmetics Business Management System"
          />
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#8A7B6B]">
            <a href="#features" className="hover:text-[#302820]">Features</a>
            <a href="#benefits" className="hover:text-[#302820]">Benefits</a>
            <a href="#about" className="hover:text-[#302820]">About</a>
            <button
              type="button"
              onClick={handleExploreDemo}
              className="font-semibold text-[#A98245] hover:underline"
            >
              Explore Demo
            </button>
          </div>
          <p className="text-xs text-[#8A7B6B]">
            Portfolio Project by <strong className="text-[#302820]">AutoWeb</strong>
          </p>
        </div>
      </footer>
    </div>
  );
};
