import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import type { Product } from '../../types/nova';
import { formatNaira } from '../../utils/currency';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const outOfStock = product.stockQuantity <= 0 || product.availability === 'Out of Stock';

  const badgeClasses =
    product.availability === 'In Stock'
      ? 'bg-[#16845B]/10 text-[#16845B]'
      : product.availability === 'Low Stock'
        ? 'bg-[#C58A32]/15 text-[#C58A32]'
        : 'bg-[#C94C4C]/10 text-[#C94C4C]';

  const handleAdd = () => {
    if (outOfStock) return;
    const res = addToCart(product.id, 1);
    if (res.ok) {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1800);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2878C7]/40 hover:shadow-md">
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#F5F7FA]"
      >
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <span
          className={`absolute top-3 right-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold shadow-xs backdrop-blur-xs ${badgeClasses}`}
        >
          {product.availability}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#2878C7]">
            {product.brand}
          </span>
          <span className="text-[11px] text-[#687789]">{product.category}</span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="mt-1.5 line-clamp-2 text-sm font-bold text-[#172333] hover:text-[#2878C7]"
        >
          {product.name}
        </Link>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#687789]">
          {product.shortDescription}
        </p>

        <div className="mt-auto pt-4 border-t border-[#E2E8F0]/70 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-base font-bold text-[#183B63]">
              {formatNaira(product.priceNgn)}
            </span>
            <Link
              to={`/products/${product.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2878C7] hover:underline"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors ${
              added
                ? 'bg-[#16845B] text-white'
                : outOfStock
                  ? 'cursor-not-allowed bg-[#E2E8F0] text-[#687789]'
                  : 'bg-[#183B63] text-white hover:bg-[#2878C7]'
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added to Cart
              </>
            ) : (
              <>
                <ShoppingCart className="h-3.5 w-3.5" />
                {outOfStock ? 'Out of Stock' : 'Add to Cart'}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
