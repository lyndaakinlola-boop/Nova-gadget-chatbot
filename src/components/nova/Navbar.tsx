import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Cpu, Menu, Search, ShoppingCart, X } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { useCart } from '../../context/CartContext';

export const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const { totalItems } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : '/products');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#2878C7] font-semibold' : 'text-[#687789] hover:text-[#172333]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#183B63] text-white shadow-xs">
            <Cpu className="h-5 w-5 text-[#EAF2FA]" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-[#172333]">
              {BUSINESS_CONFIG.name}
            </span>
            <span className="hidden text-[11px] font-medium text-[#687789] sm:block">
              {BUSINESS_CONFIG.tagline}
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary Navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Products
          </NavLink>
          <a
            href="/#about"
            className="text-sm font-medium text-[#687789] transition-colors hover:text-[#172333]"
          >
            About Us
          </a>
          <NavLink to="/help" className={navLinkClass}>
            Help Centre
          </NavLink>
          <NavLink to="/orders" className={navLinkClass}>
            Track Order
          </NavLink>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3 text-xs font-semibold text-[#172333] transition-colors hover:bg-[#EAF2FA] hover:text-[#183B63]"
            aria-label="Search products"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search</span>
          </button>

          <Link
            to="/cart"
            className="relative inline-flex h-10 items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-xs font-semibold text-[#172333] transition-colors hover:border-[#2878C7] hover:bg-[#EAF2FA]"
            aria-label={`Demo shopping cart with ${totalItems} items`}
          >
            <ShoppingCart className="h-4 w-4 text-[#183B63]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-[#2878C7] px-1.5 py-0.5 text-[11px] font-bold text-white">
              {totalItems}
            </span>
          </Link>

          <Link
            to="/help#contact"
            className="hidden sm:inline-flex h-10 items-center rounded-xl bg-[#EAF2FA] px-4 text-xs font-semibold text-[#183B63] transition-colors hover:bg-[#183B63] hover:text-white"
          >
            Contact Support
          </Link>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#172333] hover:bg-[#F5F7FA] md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E2E8F0] bg-[#F5F7FA] px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-3xl gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#687789]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search smartphones, laptops, brands, or SKUs..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2.5 pr-4 pl-10 text-sm text-[#172333] placeholder:text-[#687789] focus:border-[#2878C7] focus:outline-none"
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#183B63] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2878C7]"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1.5" aria-label="Mobile Navigation">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#172333] hover:bg-[#EAF2FA]"
            >
              Home
            </Link>
            <Link
              to="/store"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#172333] hover:bg-[#EAF2FA]"
            >
              Product Showcase
            </Link>
            <Link
              to="/products"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#172333] hover:bg-[#EAF2FA]"
            >
              Products
            </Link>
            <a
              href="/#about"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#172333] hover:bg-[#EAF2FA]"
            >
              About Us
            </a>
            <Link
              to="/help"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#172333] hover:bg-[#EAF2FA]"
            >
              Help Centre
            </Link>
            <Link
              to="/orders"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#172333] hover:bg-[#EAF2FA]"
            >
              Track Order
            </Link>
            <Link
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#172333] hover:bg-[#EAF2FA]"
            >
              Demo Cart ({totalItems})
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
