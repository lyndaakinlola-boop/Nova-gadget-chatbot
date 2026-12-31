import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bot,
  CheckCircle2,
  Headphones,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { Footer } from '../../components/nova/Footer';
import { Navbar } from '../../components/nova/Navbar';
import { ProductCard } from '../../components/nova/ProductCard';
import { useCart } from '../../context/CartContext';
import { NOVA_PRODUCTS } from '../../data/novaProducts';
import { formatNaira } from '../../utils/currency';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart } = useCart();
  const product = NOVA_PRODUCTS.find((p) => p.id === id);

  const [quantity, setQuantity] = useState(1);
  const [cartFeedback, setCartFeedback] = useState<string | null>(null);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F5F7FA] text-[#172333]">
        <Navbar />
        <main className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <h1 className="text-2xl font-bold">Product Not Found</h1>
          <p className="mt-2 text-sm text-[#687789]">
            The requested product could not be found in the Nova Gadgets demonstration catalogue.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#183B63] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2878C7]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const outOfStock = product.stockQuantity <= 0 || product.availability === 'Out of Stock';
  const related = NOVA_PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const handleAddToCart = () => {
    const res = addToCart(product.id, quantity);
    setCartFeedback(res.message);
  };

  const handleAskAi = () => {
    window.dispatchEvent(
      new CustomEvent('nova-open-chat', {
        detail: {
          question: `Tell me the price, stock availability, and key specifications of the ${product.name}.`,
        },
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172333]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2878C7] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Products
        </Link>

        <div className="mt-5 grid gap-8 rounded-3xl border border-[#E2E8F0] bg-white p-5 sm:p-8 lg:grid-cols-12">
          {/* Product Image */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F5F7FA]">
              <img
                src={product.image}
                alt={product.name}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>

          {/* Product Details */}
          <div className="flex flex-col lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#EAF2FA] px-3 py-1 text-xs font-semibold text-[#183B63]">
                {product.brand}
              </span>
              <span className="text-xs text-[#687789]">{product.category}</span>
              <span className="text-xs text-[#687789]">• SKU: {product.sku}</span>
            </div>

            <h1 className="mt-3 text-2xl font-bold text-[#172333] sm:text-3xl">{product.name}</h1>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <span className="text-3xl font-bold text-[#183B63]">
                {formatNaira(product.priceNgn)}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  product.availability === 'In Stock'
                    ? 'bg-[#16845B]/10 text-[#16845B]'
                    : product.availability === 'Low Stock'
                      ? 'bg-[#C58A32]/15 text-[#C58A32]'
                      : 'bg-[#C94C4C]/10 text-[#C94C4C]'
                }`}
              >
                {product.availability} ({product.stockQuantity} unit
                {product.stockQuantity === 1 ? '' : 's'} available)
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#687789]">
              {product.fullDescription}
            </p>

            {/* Demo Add to Cart + AI Support */}
            <div className="mt-6 space-y-3 border-y border-[#E2E8F0] py-5">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-xl border border-[#E2E8F0] bg-[#F5F7FA]">
                  <button
                    type="button"
                    disabled={outOfStock || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-11 items-center justify-center text-[#172333] disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-[#172333]">
                    {outOfStock ? 0 : quantity}
                  </span>
                  <button
                    type="button"
                    disabled={outOfStock || quantity >= product.stockQuantity}
                    onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                    className="flex h-11 w-11 items-center justify-center text-[#172333] disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={handleAddToCart}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#183B63] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#2878C7] disabled:cursor-not-allowed disabled:bg-[#687789]/40"
                >
                  <ShoppingCart className="h-4.5 w-4.5" />
                  {outOfStock ? 'Out of Stock' : 'Add to Cart (Demo)'}
                </button>
              </div>

              {cartFeedback && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#16845B]/30 bg-[#16845B]/10 px-4 py-2.5 text-xs text-[#16845B]">
                  <span className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="h-4 w-4" />
                    {cartFeedback}
                  </span>
                  <Link to="/cart" className="font-bold text-[#183B63] underline">
                    View Demo Cart
                  </Link>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleAskAi}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#2878C7] bg-[#EAF2FA] px-5 py-3 text-xs font-bold text-[#183B63] transition-colors hover:bg-[#2878C7] hover:text-white"
                >
                  <Bot className="h-4 w-4" />
                  Ask Nova AI About This Product
                </button>

                <Link
                  to="/help#contact"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-5 py-3 text-xs font-semibold text-[#172333] transition-colors hover:bg-[#EAF2FA]"
                >
                  <Headphones className="h-4 w-4 text-[#2878C7]" />
                  Contact Support
                </Link>
              </div>
            </div>

            {/* Warranty & Delivery Info */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] p-3.5">
                <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#2878C7]" />
                <div className="text-xs">
                  <p className="font-semibold text-[#172333]">Warranty Coverage</p>
                  <p className="mt-0.5 text-[#687789]">{product.warranty}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] p-3.5">
                <Truck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#2878C7]" />
                <div className="text-xs">
                  <p className="font-semibold text-[#172333]">Delivery (Demo)</p>
                  <p className="mt-0.5 text-[#687789]">
                    Ibadan: ₦3,500 (same/next day) • Lagos: ₦6,500 • Abuja &amp; PH: ₦9,500
                  </p>
                </div>
              </div>
            </div>

            {/* Specifications Table */}
            <div className="mt-6">
              <h2 className="text-sm font-bold text-[#172333]">Technical Specifications</h2>
              <dl className="mt-3 divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0]">
                {product.specifications.map((spec) => (
                  <div
                    key={spec.label}
                    className="grid grid-cols-3 gap-2 px-4 py-2.5 text-xs"
                  >
                    <dt className="font-semibold text-[#687789]">{spec.label}</dt>
                    <dd className="col-span-2 font-medium text-[#172333]">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-[#172333]">More in {product.category}</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};
