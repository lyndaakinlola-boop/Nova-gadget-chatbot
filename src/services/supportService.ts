import { getMakeWebhookUrl } from './chatService';
import type { SupportTicketPayload } from '../types/nova';

export interface SupportSubmissionResult {
  success: boolean;
  mode: 'live' | 'demo';
  ticketRef?: string;
  message: string;
}

export function validateSupportTicket(payload: SupportTicketPayload): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!payload.name.trim() || payload.name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  const contact = payload.contact.trim();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const isPhone = /^[+\d\s()-]{7,20}$/.test(contact);
  if (!contact || (!isEmail && !isPhone)) {
    errors.contact = 'Please enter a valid email address or phone number.';
  }

  if (!payload.category) {
    errors.category = 'Please select an enquiry category.';
  }

  if (!payload.message.trim() || payload.message.trim().length < 10) {
    errors.message = 'Please describe your enquiry or issue (at least 10 characters).';
  }

  return errors;
}

export async function submitSupportTicket(
  payload: SupportTicketPayload
): Promise<SupportSubmissionResult> {
  const supportWebhook =
    (typeof import.meta.env.VITE_MAKE_SUPPORT_WEBHOOK_URL === 'string' &&
      import.meta.env.VITE_MAKE_SUPPORT_WEBHOOK_URL.trim()) ||
    getMakeWebhookUrl();

  const ticketRef = `SUP-${Date.now().toString().slice(-6)}`;

  if (!supportWebhook) {
    // Honest demo mode: never claim an email or SMS was dispatched
    await new Promise((resolve) => setTimeout(resolve, 350));
    return {
      success: true,
      mode: 'demo',
      ticketRef,
      message: `Demo request ${ticketRef} recorded locally. No email or SMS was sent because the Make.com support webhook is not connected.`,
    };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(supportWebhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'human_support_handoff',
        ticketRef,
        ...payload,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        success: false,
        mode: 'live',
        message: `Support submission failed (HTTP ${response.status}). Please try again.`,
      };
    }

    return {
      success: true,
      mode: 'live',
      ticketRef,
      message: `Your support request (${ticketRef}) was submitted to the Make.com automation endpoint.`,
    };
  } catch {
    return {
      success: false,
      mode: 'live',
      message: 'Network error while submitting your support request. Please try again.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
