import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bot,
  Headphones,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { Footer } from '../../components/nova/Footer';
import { Navbar } from '../../components/nova/Navbar';
import { useCart } from '../../context/CartContext';
import { getProductById } from '../../services/cartService';
import { formatNaira } from '../../utils/currency';

export const CartPage: React.FC = () => {
  const {
    items,
    totalItems,
    subtotalNgn,
    totalNgn,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [showCheckoutNotice, setShowCheckoutNotice] = useState(false);

  const handleOpenAssistant = () => {
    window.dispatchEvent(
      new CustomEvent('nova-open-chat', {
        detail: {
          question: 'I have a purchasing enquiry about items in my cart. How can I get help choosing or checking delivery fees?',
        },
      })
    );
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172333]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172333] sm:text-3xl">
              Demonstration Cart
            </h1>
            <p className="mt-1 text-sm text-[#687789]">
              {totalItems} item{totalItems === 1 ? '' : 's'} saved in your browser (LocalStorage).
              This cart is for product estimation and AI support demonstration.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2878C7] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Continue Browsing
          </Link>
        </div>

        {items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#687789]" />
            <h2 className="mt-3 text-lg font-bold text-[#172333]">Your demonstration cart is empty</h2>
            <p className="mt-1 text-xs text-[#687789]">
              Browse our electronics showcase to add items and estimate totals, or ask Nova AI for
              product recommendations.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-[#183B63] px-5 py-3 text-sm font-semibold text-white hover:bg-[#2878C7]"
              >
                Browse Products
              </Link>
              <button
                type="button"
                onClick={handleOpenAssistant}
                className="inline-flex items-center gap-2 rounded-xl border border-[#2878C7] bg-[#EAF2FA] px-5 py-3 text-sm font-semibold text-[#183B63] hover:bg-[#2878C7] hover:text-white"
              >
                <Bot className="h-4 w-4" />
                Ask Nova AI
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* Cart Items */}
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => {
                const product = getProductById(item.productId);
                if (!product) return null;

                return (
                  <div
                    key={item.productId}
                    className="flex flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <Link
                      to={`/products/${product.id}`}
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F5F7FA]"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wide text-[#2878C7]">
                        {product.brand}
                      </span>
                      <Link
                        to={`/products/${product.id}`}
                        className="block truncate text-sm font-bold text-[#172333] hover:text-[#2878C7]"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-[#687789]">
                        Unit price: {formatNaira(product.priceNgn)} • Available stock:{' '}
                        {product.stockQuantity}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="flex items-center rounded-xl border border-[#E2E8F0] bg-[#F5F7FA]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, item.quantity - 1)}
                          className="flex h-9 w-9 items-center justify-center text-[#172333]"
                          aria-label={`Decrease ${product.name} quantity`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          disabled={item.quantity >= product.stockQuantity}
                          onClick={() => updateQuantity(product.id, item.quantity + 1)}
                          className="flex h-9 w-9 items-center justify-center text-[#172333] disabled:opacity-40"
                          aria-label={`Increase ${product.name} quantity`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="w-28 text-right">
                        <p className="text-sm font-bold text-[#183B63]">
                          {formatNaira(product.priceNgn * item.quantity)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        className="rounded-lg p-2 text-[#687789] hover:bg-[#C94C4C]/10 hover:text-[#C94C4C]"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-[#C94C4C] hover:underline"
                >
                  Clear Cart
                </button>
              </div>
            </div>

            {/* Cart Summary & Honest Checkout Notice */}
            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold text-[#172333]">Cart Summary</h2>

                <dl className="mt-4 space-y-2.5 border-b border-[#E2E8F0] pb-4 text-xs">
                  <div className="flex justify-between">
                    <dt className="text-[#687789]">Items ({totalItems})</dt>
                    <dd className="font-semibold text-[#172333]">{formatNaira(subtotalNgn)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#687789]">Subtotal</dt>
                    <dd className="font-semibold text-[#172333]">{formatNaira(subtotalNgn)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#687789]">Delivery</dt>
                    <dd className="text-[#687789]">From ₦3,500 (see Help Centre)</dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-[#172333]">Total</span>
                  <span className="text-xl font-bold text-[#183B63]">{formatNaira(totalNgn)}</span>
                </div>

                {/* Proceed to Checkout (Demonstration Notice Only) */}
                <div className="mt-6 space-y-3 border-t border-[#E2E8F0] pt-5">
                  <button
                    type="button"
                    onClick={() => setShowCheckoutNotice(true)}
                    className="w-full rounded-xl bg-[#183B63] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-[#2878C7]"
                  >
                    Proceed to Checkout
                  </button>

                  {showCheckoutNotice && (
                    <div className="rounded-xl border border-[#C58A32]/40 bg-[#C58A32]/10 p-3.5 text-xs leading-relaxed text-[#172333]">
                      <div className="flex items-start gap-2">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C58A32]" />
                        <div>
                          <p className="font-bold text-[#172333]">
                            Checkout &amp; Payment Not Enabled
                          </p>
                          <p className="mt-1 text-[#687789]">
                            This website is an AI customer support demonstration for Nova Gadgets,
                            not a live transactional store. Online payment and order placement are
                            not enabled, and no payment or banking details are collected.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      onClick={handleOpenAssistant}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#2878C7] bg-[#EAF2FA] px-4 py-2.5 text-xs font-bold text-[#183B63] transition-colors hover:bg-[#2878C7] hover:text-white"
                    >
                      <Bot className="h-4 w-4" />
                      Ask Nova AI for Purchasing Help
                    </button>

                    <Link
                      to="/help#contact"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-4 py-2.5 text-xs font-semibold text-[#172333] transition-colors hover:bg-[#EAF2FA]"
                    >
                      <Headphones className="h-4 w-4 text-[#2878C7]" />
                      Contact Nova Gadgets Support
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};
