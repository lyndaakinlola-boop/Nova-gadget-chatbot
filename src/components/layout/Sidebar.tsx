import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutDashboard,
  Package,
  Settings,
  ShoppingBag,
  Truck,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { Logo } from '../ui/Logo';
import { useBusiness } from '../../context/BusinessContext';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const MAIN_NAV = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/sales', label: 'Sales & Revenue', icon: ShoppingBag },
  { to: '/inventory', label: 'Inventory', icon: Package },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/purchases', label: 'Purchases', icon: ClipboardList },
  { to: '/staff', label: 'Staff', icon: UserCheck },
  { to: '/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/payroll', label: 'Payroll', icon: Wallet },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const { settings } = useBusiness();

  const renderLinks = (isCollapsed: boolean) => (
    <div className="flex flex-1 flex-col justify-between overflow-y-auto px-3 py-4">
      <nav className="space-y-1" aria-label="Primary Navigation">
        {MAIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              title={isCollapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#C6A46A]/20 text-[#FAF7F0] border border-[#C6A46A]/40 shadow-xs'
                    : 'text-[#FAF7F0]/75 hover:bg-white/8 hover:text-[#FAF7F0]'
                } ${isCollapsed ? 'justify-center px-2' : ''}`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? 'text-[#C6A46A]' : 'text-[#FAF7F0]/70'
                    }`}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-4 border-t border-white/10 pt-3">
        <NavLink
          to="/settings"
          onClick={onCloseMobile}
          title={isCollapsed ? 'Settings' : undefined}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-[#C6A46A]/20 text-[#FAF7F0] border border-[#C6A46A]/40 shadow-xs'
                : 'text-[#FAF7F0]/75 hover:bg-white/8 hover:text-[#FAF7F0]'
            } ${isCollapsed ? 'justify-center px-2' : ''}`
          }
        >
          {({ isActive }) => (
            <>
              <Settings
                className={`h-[18px] w-[18px] shrink-0 ${
                  isActive ? 'text-[#C6A46A]' : 'text-[#FAF7F0]/70'
                }`}
              />
              {!isCollapsed && <span>Settings</span>}
            </>
          )}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#302820] text-[#FAF7F0] transition-all duration-200 shrink-0 no-print ${
          collapsed ? 'w-[76px]' : 'w-[250px]'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <Logo
            variant={collapsed ? 'compact' : 'full'}
            dark
            customLogoUrl={settings.logoDataUrl}
            businessName={settings.name}
            subtitle={settings.type}
          />
          <button
            type="button"
            onClick={onToggleCollapse}
            className="rounded-lg p-1.5 text-[#C6A46A] hover:bg-white/10 hover:text-[#FAF7F0]"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        {renderLinks(collapsed)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div
            className="fixed inset-0 bg-[#302820]/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="relative flex w-[260px] max-w-[85vw] flex-col bg-[#302820] text-[#FAF7F0] shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <Logo
                variant="full"
                dark
                customLogoUrl={settings.logoDataUrl}
                businessName={settings.name}
                subtitle={settings.type}
              />
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-lg p-1.5 text-[#C6A46A] hover:bg-white/10 hover:text-[#FAF7F0]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderLinks(false)}
          </aside>
        </div>
      )}
    </>
  );
};
