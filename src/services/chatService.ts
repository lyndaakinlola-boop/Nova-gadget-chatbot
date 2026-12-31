import { NOVA_PRODUCTS } from '../data/novaProducts';
import type {
  ChatSuggestedProduct,
  MakeChatResponse,
  Product,
} from '../types/nova';

const REQUEST_TIMEOUT_MS = 15000;
const inFlightConversations = new Set<string>();

export function getMakeWebhookUrl(): string {
  const raw = import.meta.env.VITE_MAKE_CHAT_WEBHOOK_URL;
  return typeof raw === 'string' ? raw.trim() : '';
}

export function isLiveMakeConnected(): boolean {
  return getMakeWebhookUrl().length > 0;
}

export interface ChatServiceResult {
  reply: string;
  isDemoMode: boolean;
  isError?: boolean;
  suggestedProducts?: ChatSuggestedProduct[];
  offerHumanHandoff?: boolean;
}

function toSuggestedProduct(p: Product): ChatSuggestedProduct {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    priceNgn: p.priceNgn,
    availability: p.availability,
    sku: p.sku,
  };
}

function extractReplyFromPayload(rawText: string): {
  ok: boolean;
  reply?: string;
  suggestedProducts?: ChatSuggestedProduct[];
  handoffRequired?: boolean;
  error?: string;
} {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'The Make.com webhook returned an empty response.' };
  }

  // Try JSON first; fall back to plain text if Make.com returns raw text
  try {
    const parsed = JSON.parse(trimmed) as MakeChatResponse & {
      message?: string;
      answer?: string;
      response?: string;
      text?: string;
    };

    if (typeof parsed !== 'object' || parsed === null) {
      return { ok: false, error: 'Invalid response format from Make.com.' };
    }

    if (parsed.success === false) {
      return {
        ok: false,
        error: parsed.error || 'The Make.com scenario could not process your request.',
        handoffRequired: Boolean(parsed.handoffRequired ?? true),
      };
    }

    const replyText =
      parsed.reply ?? parsed.message ?? parsed.answer ?? parsed.response ?? parsed.text;

    if (typeof replyText !== 'string' || !replyText.trim()) {
      return {
        ok: false,
        error: 'The Make.com response did not include a reply message.',
      };
    }

    const suggestedProducts: ChatSuggestedProduct[] = Array.isArray(parsed.suggestedProducts)
      ? parsed.suggestedProducts
      : Array.isArray(parsed.suggestedProductIds)
        ? parsed.suggestedProductIds
            .map((id) => NOVA_PRODUCTS.find((p) => p.id === id))
            .filter((p): p is Product => Boolean(p))
            .map(toSuggestedProduct)
        : [];

    return {
      ok: true,
      reply: replyText.trim(),
      suggestedProducts: suggestedProducts.length > 0 ? suggestedProducts : undefined,
      handoffRequired: Boolean(parsed.handoffRequired),
    };
  } catch {
    // Plain-text response from Make.com Webhook Response module
    if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<html')) {
      return { ok: false, error: 'Received an unexpected HTML response from the webhook.' };
    }
    return { ok: true, reply: trimmed };
  }
}

export async function sendChatMessage(
  conversationId: string,
  message: string
): Promise<ChatServiceResult> {
  const cleanMessage = message.trim();
  if (!cleanMessage) {
    return {
      reply: 'Please enter a message before sending.',
      isDemoMode: !isLiveMakeConnected(),
      isError: true,
    };
  }

  const webhookUrl = getMakeWebhookUrl();

  // Do not fabricate AI responses when the Make.com webhook is not configured
  if (!webhookUrl) {
    return {
      reply:
        'The Make.com AI webhook (VITE_MAKE_CHAT_WEBHOOK_URL) is not configured yet, so live AI responses are currently unavailable. You can still browse our products, check the Help Centre, or submit a Human Support request below.',
      isDemoMode: true,
      isError: true,
      offerHumanHandoff: true,
    };
  }

  // Prevent duplicate concurrent submissions for the same conversation
  if (inFlightConversations.has(conversationId)) {
    return {
      reply: 'A message is already being processed. Please wait a moment.',
      isDemoMode: false,
      isError: true,
    };
  }

  inFlightConversations.add(conversationId);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversationId,
        message: cleanMessage,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        reply: `Unable to reach the AI assistant (HTTP ${response.status}). Please try again or contact human support below.`,
        isDemoMode: false,
        isError: true,
        offerHumanHandoff: true,
      };
    }

    const rawText = await response.text();
    const extracted = extractReplyFromPayload(rawText);

    if (!extracted.ok || !extracted.reply) {
      return {
        reply: `${extracted.error || 'Invalid response from Make.com.'} Please try again or contact human support below.`,
        isDemoMode: false,
        isError: true,
        offerHumanHandoff: true,
      };
    }

    return {
      reply: extracted.reply,
      isDemoMode: false,
      suggestedProducts: extracted.suggestedProducts,
      offerHumanHandoff: extracted.handoffRequired,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      reply: isAbort
        ? 'The AI request timed out. Please try again or submit a human support request below.'
        : 'A network error occurred while contacting Make.com. Please check your connection or request human support below.',
      isDemoMode: false,
      isError: true,
      offerHumanHandoff: true,
    };
  } finally {
    window.clearTimeout(timer);
    inFlightConversations.delete(conversationId);
  }
}
