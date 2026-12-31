import type { DeliveryZone, FaqItem } from '../types/nova';

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    location: 'Ibadan',
    region: 'Oyo State (Local Dispatch)',
    feeNgn: 3500,
    estimatedTimeline: 'Same day or 1 business day',
    notes: 'Demo fee for orders within Ibadan metropolis (Bodija, Akobo, Ring Road, UI, Dugbe).',
  },
  {
    location: 'Lagos',
    region: 'South West Express',
    feeNgn: 6500,
    estimatedTimeline: '1 – 2 business days',
    notes: 'Demo fee for Mainland and Island deliveries.',
  },
  {
    location: 'Abuja',
    region: 'FCT Express',
    feeNgn: 9500,
    estimatedTimeline: '2 – 3 business days',
    notes: 'Demo air/express courier delivery to Abuja FCT.',
  },
  {
    location: 'Port Harcourt',
    region: 'South-South Express',
    feeNgn: 9500,
    estimatedTimeline: '2 – 4 business days',
    notes: 'Demo insured courier delivery to Port Harcourt.',
  },
  {
    location: 'Abeokuta & Ogun State',
    region: 'South West Corridor',
    feeNgn: 5500,
    estimatedTimeline: '1 – 2 business days',
    notes: 'Demo road courier dispatch from Ibadan.',
  },
  {
    location: 'Other Nigerian Cities (Enugu, Kano, Benin City)',
    region: 'Nationwide Courier',
    feeNgn: 10500,
    estimatedTimeline: '3 – 5 business days',
    notes: 'Demo nationwide delivery to major state capitals.',
  },
];

export const POLICIES = {
  returnsAndRefunds:
    'Demonstration Return Policy: Eligible unopened or defective items may be returned within 7 days of delivery with original packaging, accessories, and demo order ID. Software-locked devices or physically damaged items are excluded. Approved refunds are processed within 3–5 business days in this demo workflow.',
  warranty:
    'Demonstration Warranty Policy: Smartphones, laptops, tablets, smartwatches, TVs, and routers include a 12-month Nova Gadgets demonstration hardware warranty covering manufacturing defects. Headphones, speakers, power banks, and computer accessories include a 6-month demonstration warranty. Physical impact, liquid ingress (unless IP-rated and within rating), and power-surge damage are excluded.',
  orderTracking:
    'Use your Order ID (for example NG-2026-1001) on the Order Tracking page (/orders) or ask the AI Assistant to check the current demonstration status and delivery timeline.',
};

export const NOVA_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Orders & Delivery',
    question: 'What is your delivery fee to Ibadan?',
    answer:
      'In this demonstration store, delivery within Ibadan metropolis is ₦3,500 with same-day or next-business-day arrival.',
  },
  {
    id: 'faq-2',
    category: 'Orders & Delivery',
    question: 'How much does delivery to Lagos, Abuja, and Port Harcourt cost?',
    answer:
      'Demo delivery fees are ₦6,500 to Lagos (1–2 business days), ₦9,500 to Abuja (2–3 business days), and ₦9,500 to Port Harcourt (2–4 business days).',
  },
  {
    id: 'faq-3',
    category: 'Orders & Delivery',
    question: 'Do you deliver to other states across Nigeria?',
    answer:
      'Yes. In this demo, Abeokuta/Ogun State delivery is ₦5,500 (1–2 business days), and other major Nigerian cities such as Enugu, Kano, and Benin City are ₦10,500 (3–5 business days).',
  },
  {
    id: 'faq-4',
    category: 'Orders & Delivery',
    question: 'How can I track my order?',
    answer:
      'Visit the Order Tracking page (/orders) and enter your Order ID (such as NG-2026-1002). You can also ask the Nova Gadgets AI Assistant with your Order ID.',
  },
  {
    id: 'faq-5',
    category: 'Orders & Delivery',
    question: 'What does it mean if my order status shows Delayed?',
    answer:
      'A Delayed status indicates a courier or regional sorting bottleneck. You can view the latest hub note on /orders or submit a human support request for an updated ETA.',
  },
  {
    id: 'faq-6',
    category: 'Products & Warranty',
    question: 'Do your laptops come with a warranty?',
    answer:
      'Yes. All laptops listed in the Nova Gadgets demo store include a 12-month Nova Gadgets demonstration hardware warranty covering manufacturing defects.',
  },
  {
    id: 'faq-7',
    category: 'Products & Warranty',
    question: 'What warranty do headphones, speakers, and accessories carry?',
    answer:
      'Audio products, power banks, keyboards, mice, and USB-C hubs carry a 6-month Nova Gadgets demonstration warranty.',
  },
  {
    id: 'faq-8',
    category: 'Products & Warranty',
    question: 'Is Nova Gadgets an authorised distributor for Apple, Samsung, or HP?',
    answer:
      'No. Nova Gadgets is a fictional demonstration electronics retailer created by AutoWeb and does not claim to be an authorised distributor of any brand.',
  },
  {
    id: 'faq-9',
    category: 'Products & Warranty',
    question: 'Can I request a laptop recommendation for programming or school?',
    answer:
      'Yes! Open the AI Assistant and tell it your use case (such as programming, video editing, or student work) and your budget in Naira.',
  },
  {
    id: 'faq-10',
    category: 'Products & Warranty',
    question: 'Why are some items marked Low Stock or Out of Stock?',
    answer:
      'Our storefront reflects live demonstration inventory counts. You cannot add more units to your cart than are currently available in stock.',
  },
  {
    id: 'faq-11',
    category: 'Returns & Refunds',
    question: 'What is your return policy?',
    answer:
      'Eligible unopened or defective items can be returned within 7 days of delivery with original packaging, accessories, and the demo Order ID.',
  },
  {
    id: 'faq-12',
    category: 'Returns & Refunds',
    question: 'How long do refunds take after a return is approved?',
    answer:
      'In this demonstration policy, approved refunds are processed within 3–5 business days.',
  },
  {
    id: 'faq-13',
    category: 'Returns & Refunds',
    question: 'What items are excluded from returns?',
    answer:
      'Physically damaged items, items missing original accessories, or devices with active user locks (such as iCloud or Google FRP locks) are excluded.',
  },
  {
    id: 'faq-14',
    category: 'Support & Payments',
    question: 'Are real payments processed on this website?',
    answer:
      'No. This is an AutoWeb portfolio demonstration. The cart and checkout flow are simulated and never collect real card or banking details.',
  },
  {
    id: 'faq-15',
    category: 'Support & Payments',
    question: 'How do I speak to a human support agent?',
    answer:
      'You can request human support directly inside the AI Assistant chat or submit the Contact Support form on the Help Centre page (/help).',
  },
  {
    id: 'faq-16',
    category: 'Support & Payments',
    question: 'Where is Nova Gadgets located and what are your support hours?',
    answer:
      'Nova Gadgets is based in Ibadan, Nigeria. Demo support hours are Monday – Saturday, 8:30 AM – 6:30 PM WAT.',
  },
];
