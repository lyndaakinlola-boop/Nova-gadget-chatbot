import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Footer } from '../../components/nova/Footer';
import { Navbar } from '../../components/nova/Navbar';
import { ProductCard } from '../../components/nova/ProductCard';
import { NOVA_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/novaProducts';
import type { AvailabilityStatus, ProductCategory } from '../../types/nova';

const ALL_BRANDS = Array.from(new Set(NOVA_PRODUCTS.map((p) => p.brand))).sort();

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState<string>(initialCategory);
  const [brand, setBrand] = useState<string>('All');
  const [availability, setAvailability] = useState<'All' | AvailabilityStatus>('All');
  const [priceRange, setPriceRange] = useState<'All' | 'under-200k' | '200k-700k' | 'over-700k'>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price-asc' | 'price-desc'>('featured');

  const handleReset = () => {
    setSearch('');
    setCategory('All');
    setBrand('All');
    setAvailability('All');
    setPriceRange('All');
    setSortBy('featured');
    setSearchParams({});
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = NOVA_PRODUCTS.filter((p) => {
      if (category !== 'All' && p.category !== (category as ProductCategory)) return false;
      if (brand !== 'All' && p.brand !== brand) return false;
      if (availability !== 'All' && p.availability !== availability) return false;

      if (priceRange === 'under-200k' && p.priceNgn >= 200000) return false;
      if (priceRange === '200k-700k' && (p.priceNgn < 200000 || p.priceNgn > 700000)) return false;
      if (priceRange === 'over-700k' && p.priceNgn <= 700000) return false;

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
  }, [search, category, brand, availability, priceRange, sortBy]);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172333]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172333] sm:text-3xl">Product Catalogue</h1>
            <p className="mt-1 text-sm text-[#687789]">
              Search by name, brand, SKU, or category and filter by price or availability.
            </p>
          </div>
          <p className="text-xs font-semibold text-[#183B63]">
            {filtered.length} of {NOVA_PRODUCTS.length} products
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#687789]" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, brand, SKU, category..."
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] py-2.5 pr-4 pl-10 text-xs text-[#172333] focus:border-[#2878C7] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs text-[#172333] focus:border-[#2878C7] focus:outline-none"
              >
                <option value="All">All Categories</option>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                aria-label="Filter by brand"
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs text-[#172333] focus:border-[#2878C7] focus:outline-none"
              >
                <option value="All">All Brands</option>
                {ALL_BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value as typeof priceRange)}
                aria-label="Filter by price range"
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs text-[#172333] focus:border-[#2878C7] focus:outline-none"
              >
                <option value="All">All Prices</option>
                <option value="under-200k">Under ₦200,000</option>
                <option value="200k-700k">₦200,000 – ₦700,000</option>
                <option value="over-700k">Above ₦700,000</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={availability}
                onChange={(e) => setAvailability(e.target.value as typeof availability)}
                aria-label="Filter by availability"
                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2.5 text-xs text-[#172333] focus:border-[#2878C7] focus:outline-none"
              >
                <option value="All">All Availability</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3">
            <div className="flex items-center gap-2 text-xs text-[#687789]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Sort order:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="Sort products"
                className="rounded-lg border border-[#E2E8F0] bg-[#F5F7FA] px-2.5 py-1 text-xs font-semibold text-[#172333] focus:border-[#2878C7] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2878C7] hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-12 text-center">
            <p className="text-base font-bold text-[#172333]">No products match your filters</p>
            <p className="mt-1 text-xs text-[#687789]">
              Try broadening your search terms or clearing the active filters.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 rounded-xl bg-[#183B63] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2878C7]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
