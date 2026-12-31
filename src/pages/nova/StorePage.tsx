import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Search } from 'lucide-react';
import { Footer } from '../../components/nova/Footer';
import { Navbar } from '../../components/nova/Navbar';
import { ProductCard } from '../../components/nova/ProductCard';
import { NOVA_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/novaProducts';
import type { ProductCategory } from '../../types/nova';

export const StorePage: React.FC = () => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price-asc' | 'price-desc'>('featured');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = NOVA_PRODUCTS.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.priceNgn - b.priceNgn;
      if (sortBy === 'price-desc') return b.priceNgn - a.priceNgn;
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return Number(b.featured) - Number(a.featured);
    });
  }, [search, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172333]">
      <Navbar />

      {/* Product Showcase Banner */}
      <section className="border-b border-[#E2E8F0] bg-[#183B63] text-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#EAF2FA]">
                Nova Gadgets Product Showcase • Ibadan, Nigeria
              </span>
              <h1 className="mt-2.5 text-2xl font-bold sm:text-4xl">
                Explore Electronics &amp; Ask Nova AI
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#EAF2FA]/85">
                Browse our demonstration range of smartphones, laptops, tablets, audio, and smart
                TVs—or click Ask Nova AI at the bottom-right for instant guidance.
              </p>
            </div>

            <div className="w-full max-w-md">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#687789]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by product name, brand, or SKU..."
                  className="w-full rounded-xl border border-white/20 bg-white py-3 pr-4 pl-10 text-sm text-[#172333] placeholder:text-[#687789] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Category Navigation */}
          <div className="mt-7 flex gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                selectedCategory === 'All'
                  ? 'bg-[#2878C7] text-white'
                  : 'bg-white/10 text-[#EAF2FA] hover:bg-white/20'
              }`}
            >
              All Categories
            </button>
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedCategory === cat
                    ? 'bg-[#2878C7] text-white'
                    : 'bg-white/10 text-[#EAF2FA] hover:bg-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* AI Support Prompt Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-[#EAF2FA] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#183B63] text-white">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#172333]">
                Not sure which device fits your needs or budget?
              </p>
              <p className="text-xs text-[#687789]">
                Ask our AI assistant to compare specs, check stock, or explain delivery and warranty.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('nova-open-chat'))}
              className="rounded-xl bg-[#183B63] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#2878C7]"
            >
              Open Ask Nova AI
            </button>
            <Link
              to="/help"
              className="rounded-xl border border-[#E2E8F0] bg-white px-4 py-2.5 text-xs font-semibold text-[#172333] hover:bg-[#F5F7FA]"
            >
              Help Centre
            </Link>
          </div>
        </div>

        {/* Product Grid */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 className="text-xl font-bold text-[#172333]">
                {selectedCategory === 'All' ? 'Product Showcase' : selectedCategory}
              </h2>
              <p className="text-xs text-[#687789]">
                Showing {filteredProducts.length} demonstration product
                {filteredProducts.length === 1 ? '' : 's'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <label className="text-xs font-medium text-[#687789]" htmlFor="store-sort">
                Sort by
              </label>
              <select
                id="store-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs font-semibold text-[#172333] focus:border-[#2878C7] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
              <p className="text-sm font-semibold text-[#172333]">No matching products found</p>
              <p className="mt-1 text-xs text-[#687789]">
                Try clearing your search or selecting another category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('All');
                }}
                className="mt-4 rounded-xl bg-[#183B63] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2878C7]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};
