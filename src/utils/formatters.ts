import type { DateRange, DateRangePreset } from '../types';

export const BUSINESS_CURRENT_DATE = '2026-12-29';

export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `₦${Math.round(safeAmount).toLocaleString('en-NG')}`;
}

export function formatCompactCurrency(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (Math.abs(safe) >= 1_000_000) {
    return `₦${(safe / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(safe) >= 1_000) {
    return `₦${(safe / 1_000).toFixed(1)}k`;
  }
  return formatCurrency(safe);
}

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export function formatDate(
  dateStr?: string | null,
  format: 'DD MMM YYYY' | 'YYYY-MM-DD' | 'DD/MM/YYYY' = 'DD MMM YYYY'
): string {
  if (!dateStr) return '—';
  const clean = dateStr.slice(0, 10);
  const parts = clean.split('-');
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  const monthIdx = Number(m) - 1;
  if (format === 'YYYY-MM-DD') return clean;
  if (format === 'DD/MM/YYYY') return `${d}/${m}/${y}`;
  const monthName = MONTHS_SHORT[monthIdx] ?? m;
  return `${d} ${monthName} ${y}`;
}

export function formatDateTime(isoStr?: string | null): string {
  if (!isoStr) return '—';
  const datePart = formatDate(isoStr.slice(0, 10));
  if (isoStr.length > 10 && isoStr.includes('T')) {
    const timePart = isoStr.slice(11, 16);
    return `${datePart}, ${timePart}`;
  }
  return datePart;
}

export function getDateRangeFromPreset(
  preset: DateRangePreset,
  referenceDate: string = BUSINESS_CURRENT_DATE
): DateRange {
  const ref = new Date(`${referenceDate}T00:00:00`);
  const toYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  if (preset === 'today') {
    return { preset, startDate: referenceDate, endDate: referenceDate };
  }
  if (preset === 'last_7_days') {
    const start = new Date(ref);
    start.setDate(start.getDate() - 6);
    return { preset, startDate: toYMD(start), endDate: referenceDate };
  }
  if (preset === 'last_30_days') {
    const start = new Date(ref);
    start.setDate(start.getDate() - 29);
    return { preset, startDate: toYMD(start), endDate: referenceDate };
  }
  if (preset === 'this_month') {
    const start = new Date(ref.getFullYear(), ref.getMonth(), 1);
    return { preset, startDate: toYMD(start), endDate: referenceDate };
  }
  if (preset === 'last_month') {
    const start = new Date(ref.getFullYear(), ref.getMonth() - 1, 1);
    const end = new Date(ref.getFullYear(), ref.getMonth(), 0);
    return { preset, startDate: toYMD(start), endDate: toYMD(end) };
  }
  if (preset === 'all_time') {
    return { preset, startDate: '2026-01-01', endDate: referenceDate };
  }
  return { preset: 'custom', startDate: referenceDate, endDate: referenceDate };
}

export function isDateInRange(dateStr: string, range: DateRange): boolean {
  const d = dateStr.slice(0, 10);
  return d >= range.startDate && d <= range.endDate;
}

export function generateNextId(prefix: string, existingIds: string[], padLength = 3): string {
  let maxNum = 0;
  const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`^${escaped}-(\\d+)$`);
  for (const id of existingIds) {
    const match = id.match(regex);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `${prefix}-${String(maxNum + 1).padStart(padLength, '0')}`;
}

export function calculateHoursWorked(clockIn: string, clockOut: string): string {
  if (!clockIn || !clockOut || clockIn === '-' || clockOut === '-') return '—';
  const [inH, inM] = clockIn.split(':').map(Number);
  const [outH, outM] = clockOut.split(':').map(Number);
  if (Number.isNaN(inH) || Number.isNaN(inM) || Number.isNaN(outH) || Number.isNaN(outM)) {
    return '—';
  }
  const diffMins = outH * 60 + outM - (inH * 60 + inM);
  if (diffMins <= 0) return '—';
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return `${hrs}h ${String(mins).padStart(2, '0')}m`;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}
