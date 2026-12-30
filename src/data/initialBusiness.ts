import type { BusinessSettings } from '../types';

export const INITIAL_BUSINESS_SETTINGS: BusinessSettings = {
  businessId: 'BUS-001',
  name: 'Glow Beauty Store',
  type: 'Beauty and Cosmetics Retail',
  location: 'Ikeja, Lagos, Nigeria',
  address: '14 Allen Avenue, Ikeja, Lagos, Nigeria',
  email: 'hello@glowbeautystore.ng',
  phone: '+234 803 456 7890',
  currency: 'NGN',
  status: 'Active',
  operatingDays: 'Monday–Saturday',
  openingTime: '9:00 AM',
  closingTime: '7:00 PM',
  monthlySalesTarget: 5000000,
  defaultLowStockThreshold: 8,
  lateArrivalThreshold: '09:15',
  autoDeductStockOnSale: true,
  dateFormat: 'DD MMM YYYY',
  description:
    'A retail beauty and cosmetics store selling skincare, makeup, haircare and beauty accessories.',
  notificationPreferences: {
    lowStock: true,
    sales: true,
    purchases: true,
    payroll: true,
    soundEnabled: true,
  },
};
