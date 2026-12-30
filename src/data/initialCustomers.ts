import type { Customer, CustomerType } from '../types';

const NAMED_CUSTOMERS: Array<{ id: string; fullName: string; customerType: CustomerType }> = [
  { id: 'CUS-001', fullName: 'Amara Okafor', customerType: 'Returning' },
  { id: 'CUS-002', fullName: 'Tolu Adeyemi', customerType: 'Regular' },
  { id: 'CUS-003', fullName: 'Zainab Bello', customerType: 'Returning' },
  { id: 'CUS-004', fullName: 'Chioma Eze', customerType: 'New' },
  { id: 'CUS-005', fullName: 'Favour Adebayo', customerType: 'Regular' },
  { id: 'CUS-006', fullName: 'Esther Johnson', customerType: 'Returning' },
  { id: 'CUS-007', fullName: 'Ifeoma Nwosu', customerType: 'New' },
  { id: 'CUS-008', fullName: 'Mariam Yusuf', customerType: 'Regular' },
  { id: 'CUS-009', fullName: 'Deborah James', customerType: 'Returning' },
  { id: 'CUS-010', fullName: 'Grace Oladipo', customerType: 'New' },
  { id: 'CUS-011', fullName: 'Kemi Balogun', customerType: 'Regular' },
  { id: 'CUS-012', fullName: 'Adaobi Okoro', customerType: 'Returning' },
];

const EXTRA_NAMES: string[] = [
  'Ngozi Uche', 'Temitope Bakare', 'Halima Lawal', 'Chidinma Nnadi', 'Funke Akindele',
  'Sadiya Garba', 'Bimpe Ogunleye', 'Chisom Obi', 'Rukayat Sulaiman', 'Eberechukwu Igwe',
  'Damilola Adesina', 'Hauwa Abubakar', 'Yemi Alade', 'Oluwaseun Ajayi', 'Nneka Chukwu',
  'Amina Danjuma', 'Motunrayo Fashola', 'Uju Anozie', 'Bukola Ojo', 'Fatima Sani',
  'Toyin Abraham', 'Somtochukwu Onyeka', 'Khadija Ibrahim', 'Eniola Badmus', 'Precious Peters',
  'Chiamaka Ezenwa', 'Simisola Kosoko', 'Adebisi Coker', 'Maryam Musa', 'Onyinyechi Okeke',
  'Titilayo Shittu', 'Nafisat Usman', 'Busayo Ogundele', 'Chinenye Maduka', 'Rashidat Aliyu',
  'Teniola Apata', 'Ibukun Awosika', 'Ngozika Iheanacho', 'Zainab Abdullahi', 'Olajumoke Martins',
  'Amarachi Kalu', 'Bolanle Austen', 'Hadiza Bala', 'Folashade Ogunbiyi', 'Chinyere Onwuka',
  'Mobolaji Johnson', 'Salamatu Yakubu', 'Omotola Ekeinde',
];

const TYPES_CYCLE: CustomerType[] = ['Regular', 'Returning', 'New'];

function toEmail(name: string): string {
  return `${name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')}@example.ng`;
}

function toPhone(idx: number): string {
  const num = 1000000 + idx * 13721;
  return `+234 80${(idx % 8) + 2} ${String(num).slice(0, 3)} ${String(num).slice(3, 7)}`;
}

function toRegDate(idx: number): string {
  // Spread between June 2026 and Dec 2026
  const month = 6 + (idx % 7);
  const day = 1 + ((idx * 3) % 27);
  return `2026-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export const INITIAL_CUSTOMERS: Customer[] = [
  ...NAMED_CUSTOMERS.map((c, idx) => ({
    id: c.id,
    fullName: c.fullName,
    email: toEmail(c.fullName),
    phone: toPhone(idx + 1),
    registrationDate: toRegDate(idx),
    customerType: c.customerType,
    status: 'Active' as const,
  })),
  ...EXTRA_NAMES.map((name, idx) => {
    const num = idx + 13;
    return {
      id: `CUS-${String(num).padStart(3, '0')}`,
      fullName: name,
      email: toEmail(name),
      phone: toPhone(num),
      registrationDate: toRegDate(num),
      customerType: TYPES_CYCLE[idx % TYPES_CYCLE.length],
      status: 'Active' as const,
    };
  }),
];
