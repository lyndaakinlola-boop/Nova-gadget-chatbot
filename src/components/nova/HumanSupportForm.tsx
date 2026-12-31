import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { submitSupportTicket, validateSupportTicket } from '../../services/supportService';
import type { EnquiryCategory } from '../../types/nova';

const CATEGORIES: EnquiryCategory[] = [
  'Product enquiry',
  'Order issue',
  'Delivery issue',
  'Returns and refunds',
  'Warranty',
  'Other',
];

interface HumanSupportFormProps {
  conversationId?: string;
  compact?: boolean;
  onSuccess?: () => void;
}

export const HumanSupportForm: React.FC<HumanSupportFormProps> = ({
  conversationId,
  compact = false,
  onSuccess,
}) => {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [orderId, setOrderId] = useState('');
  const [category, setCategory] = useState<EnquiryCategory>('Product enquiry');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const payload = {
      name,
      contact,
      orderId: orderId.trim() || undefined,
      category,
      message,
      conversationId,
    };

    const validationErrors = validateSupportTicket(payload);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setResult(null);
    const res = await submitSupportTicket(payload);
    setSubmitting(false);

    setResult({ success: res.success, message: res.message });
    if (res.success) {
      setName('');
      setContact('');
      setOrderId('');
      setMessage('');
      onSuccess?.();
    }
  };

  if (result?.success) {
    return (
      <div className="rounded-xl border border-[#16845B]/30 bg-[#16845B]/10 p-4 text-xs text-[#172333]">
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16845B]" />
          <div>
            <p className="font-semibold text-[#16845B]">Support Request Recorded</p>
            <p className="mt-1 leading-relaxed text-[#172333]">{result.message}</p>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="mt-2 font-semibold text-[#2878C7] hover:underline"
            >
              Submit another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={compact ? 'space-y-2.5' : 'space-y-4'} noValidate>
      {result && !result.success && (
        <div className="flex items-start gap-2 rounded-xl border border-[#C94C4C]/30 bg-[#C94C4C]/10 p-3 text-xs text-[#C94C4C]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{result.message}</span>
        </div>
      )}

      <div className={compact ? 'space-y-2.5' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#172333]">
            Name <span className="text-[#C94C4C]">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#172333] focus:border-[#2878C7] focus:outline-none"
          />
          {errors.name && <p className="mt-1 text-[11px] text-[#C94C4C]">{errors.name}</p>}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#172333]">
            Email or Phone <span className="text-[#C94C4C]">*</span>
          </label>
          <input
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="you@example.com or +234..."
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#172333] focus:border-[#2878C7] focus:outline-none"
          />
          {errors.contact && <p className="mt-1 text-[11px] text-[#C94C4C]">{errors.contact}</p>}
        </div>
      </div>

      <div className={compact ? 'space-y-2.5' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#172333]">
            Order ID (Optional)
          </label>
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="e.g. NG-2026-1002"
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#172333] focus:border-[#2878C7] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#172333]">
            Enquiry Category <span className="text-[#C94C4C]">*</span>
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as EnquiryCategory)}
            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#172333] focus:border-[#2878C7] focus:outline-none"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-[#172333]">
          Message or Complaint <span className="text-[#C94C4C]">*</span>
        </label>
        <textarea
          rows={compact ? 2 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us how we can assist you..."
          className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-[#172333] focus:border-[#2878C7] focus:outline-none"
        />
        {errors.message && <p className="mt-1 text-[11px] text-[#C94C4C]">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#183B63] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2878C7] disabled:opacity-60"
      >
        <Send className="h-3.5 w-3.5" />
        {submitting ? 'Submitting...' : 'Submit Support Request'}
      </button>
    </form>
  );
};
