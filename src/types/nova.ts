export type ProductCategory =
  | 'Smartphones'
  | 'Laptops & Computers'
  | 'Tablets'
  | 'Headphones & Speakers'
  | 'Smartwatches'
  | 'Computer Accessories'
  | 'Home Electronics'
  | 'Networking Devices';

export type AvailabilityStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  priceNgn: number;
  shortDescription: string;
  fullDescription: string;
  image: string;
  specifications: ProductSpec[];
  stockQuantity: number;
  availability: AvailabilityStatus;
  warranty: string;
  featured: boolean;
  bestSeller?: boolean;
  newArrival?: boolean;
  createdAt: string;
  recommendedFor?: string[];
}

export type OrderStatus =
  | 'Order received'
  | 'Processing'
  | 'Dispatched'
  | 'In transit'
  | 'Delivered'
  | 'Delayed';

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
  location: string;
}

export interface Order {
  orderId: string;
  customerName: string;
  city: string;
  state: string;
  itemsSummary: string[];
  totalNgn: number;
  status: OrderStatus;
  orderDate: string;
  estimatedDelivery: string;
  timeline: OrderTimelineEvent[];
}

export interface DeliveryZone {
  location: string;
  region: string;
  feeNgn: number;
  estimatedTimeline: string;
  notes: string;
}

export interface FaqItem {
  id: string;
  category: 'Orders & Delivery' | 'Products & Warranty' | 'Returns & Refunds' | 'Support & Payments';
  question: string;
  answer: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type EnquiryCategory =
  | 'Product enquiry'
  | 'Order issue'
  | 'Delivery issue'
  | 'Returns and refunds'
  | 'Warranty'
  | 'Other';

export interface SupportTicketPayload {
  name: string;
  contact: string;
  orderId?: string;
  category: EnquiryCategory;
  message: string;
  conversationId?: string;
}

export interface ChatSuggestedProduct {
  id: string;
  name: string;
  brand: string;
  priceNgn: number;
  availability: AvailabilityStatus;
  sku: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isError?: boolean;
  isDemoMode?: boolean;
  suggestedProducts?: ChatSuggestedProduct[];
  offerHumanHandoff?: boolean;
}

export interface MakeChatResponse {
  success: boolean;
  reply?: string;
  suggestedProductIds?: string[];
  suggestedProducts?: ChatSuggestedProduct[];
  handoffRequired?: boolean;
  error?: string;
}

export interface BusinessConfig {
  name: string;
  tagline: string;
  businessType: string;
  location: string;
  currencySymbol: string;
  currencyCode: string;
  supportEmail: string;
  supportPhone: string;
  supportHours: string;
  demoNotice: string;
  brandDisclaimer: string;
  portfolioCredit: string;
}
