import type { Product, ProductCategory } from '../types';

function makeProductImage(category: ProductCategory, sku: string): string {
  const palette: Record<ProductCategory, { bg: string; fg: string; accent: string }> = {
    Skincare: { bg: '#FAF7F0', fg: '#302820', accent: '#C6A46A' },
    Makeup: { bg: '#FDF4F4', fg: '#5E2323', accent: '#C94C4C' },
    Haircare: { bg: '#F2F8F5', fg: '#1E4D36', accent: '#27845B' },
    Accessories: { bg: '#FBF6EC', fg: '#5C3D12', accent: '#C58A32' },
  };
  const { bg, fg, accent } = palette[category];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><rect width="80" height="80" rx="12" fill="${bg}"/><circle cx="40" cy="30" r="14" fill="${accent}" fill-opacity="0.18"/><rect x="31" y="20" width="18" height="22" rx="5" fill="${accent}"/><rect x="35" y="15" width="10" height="5" rx="2" fill="${fg}"/><text x="40" y="62" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="700" fill="${fg}">${sku}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

interface RawProduct {
  sku: string;
  name: string;
  category: ProductCategory;
  costPrice: number;
  sellingPrice: number;
  quantity: number;
  minimumStock: number;
  supplierId: string;
  description: string;
}

const RAW_PRODUCTS: RawProduct[] = [
  // Skincare (SK001 - SK010)
  { sku: 'SK001', name: 'Hydrating Facial Cleanser', category: 'Skincare', costPrice: 4000, sellingPrice: 6500, quantity: 45, minimumStock: 10, supplierId: 'SUP-001', description: 'Gentle daily gel cleanser formulated to remove impurities while preserving skin hydration.' },
  { sku: 'SK002', name: 'Vitamin C Brightening Serum', category: 'Skincare', costPrice: 6500, sellingPrice: 9500, quantity: 8, minimumStock: 10, supplierId: 'SUP-001', description: 'Concentrated antioxidant serum for radiant, even-toned skin.' },
  { sku: 'SK003', name: 'Daily Sunscreen SPF 50', category: 'Skincare', costPrice: 5000, sellingPrice: 7500, quantity: 32, minimumStock: 10, supplierId: 'SUP-001', description: 'Lightweight broad-spectrum SPF 50 sunscreen with zero white cast.' },
  { sku: 'SK004', name: 'Hyaluronic Moisturiser', category: 'Skincare', costPrice: 4500, sellingPrice: 7000, quantity: 21, minimumStock: 8, supplierId: 'SUP-001', description: 'Deep-hydrating daily moisturiser enriched with multi-weight hyaluronic acid.' },
  { sku: 'SK005', name: 'Gentle Face Toner', category: 'Skincare', costPrice: 3000, sellingPrice: 5000, quantity: 18, minimumStock: 8, supplierId: 'SUP-004', description: 'Alcohol-free balancing toner to refresh pores and prep skin.' },
  { sku: 'SK006', name: 'Niacinamide Serum', category: 'Skincare', costPrice: 5500, sellingPrice: 8500, quantity: 6, minimumStock: 10, supplierId: 'SUP-001', description: '10% Niacinamide + Zinc formula to refine texture and balance oil.' },
  { sku: 'SK007', name: 'Aloe Vera Face Gel', category: 'Skincare', costPrice: 2500, sellingPrice: 4000, quantity: 28, minimumStock: 8, supplierId: 'SUP-004', description: 'Soothing botanical aloe gel for calming sensitive or sun-exposed skin.' },
  { sku: 'SK008', name: 'Exfoliating Face Scrub', category: 'Skincare', costPrice: 3200, sellingPrice: 5200, quantity: 15, minimumStock: 8, supplierId: 'SUP-004', description: 'Fine micro-exfoliating scrub for smoother, brighter complexion.' },
  { sku: 'SK009', name: 'Overnight Repair Cream', category: 'Skincare', costPrice: 6000, sellingPrice: 9000, quantity: 12, minimumStock: 5, supplierId: 'SUP-001', description: 'Rich restorative night cream with ceramides and peptides.' },
  { sku: 'SK010', name: 'Clay Face Mask', category: 'Skincare', costPrice: 2800, sellingPrice: 4500, quantity: 0, minimumStock: 5, supplierId: 'SUP-004', description: 'Detoxifying kaolin clay mask for clarifying congested pores.' },

  // Makeup (MK001 - MK010)
  { sku: 'MK001', name: 'Matte Liquid Foundation', category: 'Makeup', costPrice: 5500, sellingPrice: 8500, quantity: 24, minimumStock: 8, supplierId: 'SUP-002', description: 'Long-wear breathable matte foundation with buildable full coverage.' },
  { sku: 'MK002', name: 'Velvet Matte Lipstick', category: 'Makeup', costPrice: 2500, sellingPrice: 4000, quantity: 40, minimumStock: 10, supplierId: 'SUP-002', description: 'Richly pigmented non-drying velvet matte lip colour.' },
  { sku: 'MK003', name: 'Full Coverage Concealer', category: 'Makeup', costPrice: 3000, sellingPrice: 4800, quantity: 17, minimumStock: 6, supplierId: 'SUP-002', description: 'Crease-resistant creamy concealer for brightening and spot concealing.' },
  { sku: 'MK004', name: 'Setting Powder', category: 'Makeup', costPrice: 3500, sellingPrice: 5500, quantity: 19, minimumStock: 6, supplierId: 'SUP-002', description: 'Finely milled translucent setting powder for shine-free wear.' },
  { sku: 'MK005', name: 'Waterproof Mascara', category: 'Makeup', costPrice: 2800, sellingPrice: 4500, quantity: 25, minimumStock: 8, supplierId: 'SUP-005', description: 'Smudge-proof lengthening and volumising waterproof mascara.' },
  { sku: 'MK006', name: 'Makeup Setting Spray', category: 'Makeup', costPrice: 3800, sellingPrice: 6000, quantity: 7, minimumStock: 8, supplierId: 'SUP-002', description: 'Fine mist setting spray that locks makeup in place for 16 hours.' },
  { sku: 'MK007', name: 'Brow Defining Pencil', category: 'Makeup', costPrice: 1200, sellingPrice: 2500, quantity: 50, minimumStock: 12, supplierId: 'SUP-005', description: 'Ultra-fine retractable brow pencil with built-in spoolie.' },
  { sku: 'MK008', name: 'Eyeshadow Palette', category: 'Makeup', costPrice: 6000, sellingPrice: 9500, quantity: 11, minimumStock: 5, supplierId: 'SUP-002', description: '12-shade curated matte and shimmer eyeshadow palette.' },
  { sku: 'MK009', name: 'Liquid Blush', category: 'Makeup', costPrice: 2700, sellingPrice: 4500, quantity: 20, minimumStock: 6, supplierId: 'SUP-005', description: 'Weightless blendable liquid blush for a natural flushed glow.' },
  { sku: 'MK010', name: 'Beauty Primer', category: 'Makeup', costPrice: 4000, sellingPrice: 6500, quantity: 9, minimumStock: 8, supplierId: 'SUP-006', description: 'Pore-blurring silk primer for smooth makeup application.' },

  // Haircare (HC001 - HC007)
  { sku: 'HC001', name: 'Nourishing Hair Shampoo', category: 'Haircare', costPrice: 3000, sellingPrice: 4800, quantity: 30, minimumStock: 8, supplierId: 'SUP-003', description: 'Sulfate-free cleansing shampoo infused with shea butter and botanical oils.' },
  { sku: 'HC002', name: 'Deep Conditioner', category: 'Haircare', costPrice: 3500, sellingPrice: 5500, quantity: 26, minimumStock: 8, supplierId: 'SUP-003', description: 'Intensive moisture-repair mask for dry and textured hair.' },
  { sku: 'HC003', name: 'Argan Hair Oil', category: 'Haircare', costPrice: 4000, sellingPrice: 6500, quantity: 18, minimumStock: 6, supplierId: 'SUP-003', description: 'Cold-pressed Moroccan argan oil elixir for shine and frizz control.' },
  { sku: 'HC004', name: 'Hair Growth Treatment', category: 'Haircare', costPrice: 5000, sellingPrice: 8000, quantity: 13, minimumStock: 5, supplierId: 'SUP-003', description: 'Strengthening rosemary and biotin follicle treatment.' },
  { sku: 'HC005', name: 'Leave-in Conditioner', category: 'Haircare', costPrice: 3800, sellingPrice: 6000, quantity: 22, minimumStock: 8, supplierId: 'SUP-003', description: 'Lightweight detangling leave-in cream for daily moisture.' },
  { sku: 'HC006', name: 'Curl Defining Cream', category: 'Haircare', costPrice: 3200, sellingPrice: 5200, quantity: 16, minimumStock: 6, supplierId: 'SUP-006', description: 'Soft-hold curl enhancer that defines coils without crunch.' },
  { sku: 'HC007', name: 'Scalp Care Oil', category: 'Haircare', costPrice: 2500, sellingPrice: 4200, quantity: 5, minimumStock: 8, supplierId: 'SUP-003', description: 'Soothing peppermint and tea tree scalp oil.' },

  // Accessories (BA001 - BA008)
  { sku: 'BA001', name: 'Professional Makeup Brush Set', category: 'Accessories', costPrice: 5500, sellingPrice: 8500, quantity: 14, minimumStock: 5, supplierId: 'SUP-005', description: '10-piece ultra-soft synthetic makeup brush collection with case.' },
  { sku: 'BA002', name: 'Beauty Blender Sponge', category: 'Accessories', costPrice: 1000, sellingPrice: 2000, quantity: 60, minimumStock: 15, supplierId: 'SUP-005', description: 'Latex-free teardrop blending sponge for seamless liquid makeup.' },
  { sku: 'BA003', name: 'Cosmetic Storage Bag', category: 'Accessories', costPrice: 2000, sellingPrice: 3500, quantity: 35, minimumStock: 10, supplierId: 'SUP-004', description: 'Water-resistant structured vanity organiser bag.' },
  { sku: 'BA004', name: 'Facial Cleansing Brush', category: 'Accessories', costPrice: 3500, sellingPrice: 5800, quantity: 12, minimumStock: 5, supplierId: 'SUP-004', description: 'Dual-sided silicone and soft bristle facial cleansing tool.' },
  { sku: 'BA005', name: 'Makeup Mirror', category: 'Accessories', costPrice: 4000, sellingPrice: 6500, quantity: 10, minimumStock: 5, supplierId: 'SUP-006', description: 'Foldable tabletop vanity mirror with natural daylight clarity.' },
  { sku: 'BA006', name: 'Travel Cosmetic Pouch', category: 'Accessories', costPrice: 1800, sellingPrice: 3000, quantity: 27, minimumStock: 8, supplierId: 'SUP-005', description: 'Compact zip-top travel pouch for daily beauty essentials.' },
  { sku: 'BA007', name: 'Makeup Brush Cleaner', category: 'Accessories', costPrice: 2200, sellingPrice: 3800, quantity: 8, minimumStock: 5, supplierId: 'SUP-006', description: 'Textured silicone brush cleansing mat and gentle soap bar.' },
  { sku: 'BA008', name: 'Reusable Facial Pads', category: 'Accessories', costPrice: 1500, sellingPrice: 2800, quantity: 30, minimumStock: 8, supplierId: 'SUP-004', description: 'Pack of 12 washable bamboo cotton makeup removal pads.' },
];

export const INITIAL_PRODUCTS: Product[] = RAW_PRODUCTS.map((p, idx) => ({
  id: `PRD-${String(idx + 1).padStart(3, '0')}`,
  sku: p.sku,
  name: p.name,
  category: p.category,
  description: p.description,
  costPrice: p.costPrice,
  sellingPrice: p.sellingPrice,
  quantity: p.quantity,
  minimumStock: p.minimumStock,
  supplierId: p.supplierId,
  status: 'Active',
  imageUrl: makeProductImage(p.category, p.sku),
  createdAt: '2026-09-25',
  updatedAt: '2026-12-29',
}));
