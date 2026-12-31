import { describe, expect, it } from 'vitest';
import { NOVA_PRODUCTS } from '../data/novaProducts';
import { calculateCartSummary, clampQuantityToStock } from './cartService';
import { sendChatMessage } from './chatService';
import { validateSupportTicket } from './supportService';

describe('Nova Gadgets Services', () => {
  it('provides a focused selection of 6 to 8 recognisable products', () => {
    expect(NOVA_PRODUCTS.length).toBeGreaterThanOrEqual(6);
    expect(NOVA_PRODUCTS.length).toBeLessThanOrEqual(8);
  });

  it('clamps cart quantities to available stock and calculates subtotal', () => {
    const hp = NOVA_PRODUCTS.find((p) => p.name === 'HP Pavilion Laptop')!;
    expect(clampQuantityToStock(hp.id, 999)).toBe(hp.stockQuantity);

    const summary = calculateCartSummary([{ productId: hp.id, quantity: 2 }]);
    expect(summary.totalItems).toBe(2);
    expect(summary.subtotalNgn).toBe(hp.priceNgn * 2);
  });

  it('does not fabricate AI responses when Make.com webhook is unconfigured', async () => {
    const res = await sendChatMessage('test-conv', 'How much is the HP Pavilion Laptop?');
    expect(res.isError).toBe(true);
    expect(res.offerHumanHandoff).toBe(true);
    expect(res.reply).toContain('VITE_MAKE_CHAT_WEBHOOK_URL');
  });

  it('validates human support form fields', () => {
    const errors = validateSupportTicket({
      name: '',
      contact: 'invalid',
      category: 'Product enquiry',
      message: 'short',
    });
    expect(errors.name).toBeDefined();
    expect(errors.contact).toBeDefined();
    expect(errors.message).toBeDefined();
  });
});
