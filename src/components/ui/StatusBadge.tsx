import React from 'react';

type BadgeTone = 'success' | 'warning' | 'error' | 'info' | 'neutral';

const TONE_MAP: Record<string, BadgeTone> = {
  'In Stock': 'success',
  Completed: 'success',
  Paid: 'success',
  Active: 'success',
  Received: 'success',
  Present: 'success',
  Restocked: 'success',
  Regular: 'success',

  'Low Stock': 'warning',
  Pending: 'warning',
  Ordered: 'info',
  'Partially received': 'warning',
  'Partially Refunded': 'warning',
  Partial: 'warning',
  Late: 'warning',
  'On Leave': 'info',
  Returning: 'info',
  'Pending Inspection': 'warning',

  'Out of Stock': 'error',
  Cancelled: 'error',
  Unpaid: 'error',
  Absent: 'error',
  Damaged: 'error',
  Refunded: 'error',
  Failed: 'error',

  Draft: 'neutral',
  Archived: 'neutral',
  Inactive: 'neutral',
  New: 'info',
};

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-[#27845B]/10 text-[#27845B] border-[#27845B]/25',
  warning: 'bg-[#C58A32]/10 text-[#C58A32] border-[#C58A32]/25',
  error: 'bg-[#C94C4C]/10 text-[#C94C4C] border-[#C94C4C]/25',
  info: 'bg-[#C6A46A]/15 text-[#A98245] border-[#C6A46A]/35',
  neutral: 'bg-[#F3EDE2] text-[#8A7B6B] border-[#E7DED1]',
};

export const StatusBadge: React.FC<{ status: string; tone?: BadgeTone }> = ({ status, tone }) => {
  const resolvedTone = tone ?? TONE_MAP[status] ?? 'neutral';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${TONE_CLASSES[resolvedTone]}`}
    >
      {status}
    </span>
  );
};
