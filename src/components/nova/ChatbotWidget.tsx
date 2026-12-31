import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Headphones,
  Minus,
  Send,
  X,
} from 'lucide-react';
import { isLiveMakeConnected, sendChatMessage } from '../../services/chatService';
import type { ChatMessage } from '../../types/nova';
import { formatChatTime, formatNaira } from '../../utils/currency';
import { HumanSupportForm } from './HumanSupportForm';

const SUGGESTED_QUESTIONS = [
  "I'm looking for a laptop. Can you help me choose?",
  'Which laptop would you recommend for programming?',
  'What is the difference between the iPhone 13 and Galaxy A55?',
  'What is your delivery policy?',
  'What warranty do you offer?',
  'I want to purchase this product. What should I do?',
  'I have a problem with an order. Can you help?',
  'Can I speak with a human representative?',
];

const WELCOME_MESSAGE =
  "Hello! Welcome to Nova Gadgets. I'm your virtual shopping assistant. I can help you find products, compare specifications, check store information and answer your questions. What would you like to know?";

export const ChatbotWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showHandoffForm, setShowHandoffForm] = useState(false);
  const [conversationId] = useState(() => `nova-session-${Date.now().toString(36)}`);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'assistant',
      text: WELCOME_MESSAGE,
      timestamp: formatChatTime(),
      isDemoMode: !isLiveMakeConnected(),
    },
  ]);

  const liveConnected = isLiveMakeConnected();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOpenChatEvent = (event: Event) => {
      const custom = event as CustomEvent<{ question?: string }>;
      setIsOpen(true);
      setIsMinimized(false);
      if (custom.detail?.question) {
        void handleSend(custom.detail.question);
      }
    };
    window.addEventListener('nova-open-chat', handleOpenChatEvent);
    return () => window.removeEventListener('nova-open-chat', handleOpenChatEvent);
  });

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading, showHandoffForm, isOpen, isMinimized]);

  const handleSend = async (rawMessage?: string) => {
    const text = (rawMessage ?? input).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: formatChatTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!rawMessage) setInput('');
    setIsLoading(true);

    const response = await sendChatMessage(conversationId, text);

    const assistantMsg: ChatMessage = {
      id: `bot-${Date.now()}`,
      sender: 'assistant',
      text: response.reply,
      timestamp: formatChatTime(),
      isError: response.isError,
      isDemoMode: response.isDemoMode,
      suggestedProducts: response.suggestedProducts,
      offerHumanHandoff: response.offerHumanHandoff,
    };

    setMessages((prev) => [...prev, assistantMsg]);
    setIsLoading(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleSend();
  };

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      {/* Floating Launcher */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setIsMinimized(false);
          }}
          className="nova-ai-launcher group inline-flex min-h-[68px] sm:min-h-[76px] items-center gap-3.5 sm:gap-4 rounded-full border-2 border-white/25 bg-[#183B63] px-8 py-5 sm:px-10 sm:py-5.5 text-lg sm:text-xl font-extrabold tracking-wide text-white transition-all duration-300 hover:-translate-y-1.5 hover:bg-[#2878C7] active:translate-y-0 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2878C7]/50"
          aria-label="Open Nova Gadgets AI Assistant"
        >
          <span className="relative flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-full bg-[#2878C7] text-white shadow-inner transition-transform duration-300 group-hover:scale-110">
            <Bot className="h-6 w-6 sm:h-7 sm:w-7" />
            <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#183B63] bg-[#16845B]" />
          </span>
          <span className="whitespace-nowrap">Ask Nova AI</span>
        </button>
      )}

      {/* Minimised Pill */}
      {isOpen && isMinimized && (
        <div className="flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-[#183B63] px-4 py-3 text-white shadow-xl">
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="flex items-center gap-2 text-left text-sm font-semibold"
          >
            <Bot className="h-4.5 w-4.5 text-[#EAF2FA]" />
            <span>Nova Gadgets AI Assistant</span>
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-lg p-1 text-[#EAF2FA] hover:bg-white/10"
            aria-label="Close chat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Open Chat Window */}
      {isOpen && !isMinimized && (
        <section
          aria-label="Nova Gadgets AI Assistant"
          className="nova-chat-window-in flex h-[min(78vh,600px)] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl"
        >
          {/* Chat Header */}
          <header className="flex items-center justify-between bg-[#183B63] px-4 py-3.5 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-5 w-5 text-[#EAF2FA]" />
              </span>
              <div>
                <h2 className="text-sm font-bold leading-tight">Nova Gadgets AI Assistant</h2>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#EAF2FA]/90">
                  <span
                    className={`h-2 w-2 rounded-full ${
                      liveConnected ? 'bg-[#16845B]' : 'bg-[#C58A32]'
                    }`}
                  />
                  <span>
                    {liveConnected ? 'Online • Make.com AI Connected' : 'Webhook Not Configured'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsMinimized(true)}
                className="rounded-lg p-1.5 text-[#EAF2FA] transition-colors hover:bg-white/15"
                aria-label="Minimise chat"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-1.5 text-[#EAF2FA] transition-colors hover:bg-white/15"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          {/* Honest Make.com connection notice */}
          {!liveConnected && (
            <div className="border-b border-[#E2E8F0] bg-[#EAF2FA] px-3.5 py-2 text-[11px] text-[#183B63]">
              Make.com webhook not connected. Set <code className="font-semibold">VITE_MAKE_CHAT_WEBHOOK_URL</code> in <code className="font-semibold">.env</code> to enable live AI responses.
            </div>
          )}

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#F5F7FA] p-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'rounded-br-sm bg-[#2878C7] text-white'
                      : msg.isError
                        ? 'rounded-bl-sm border border-[#C94C4C]/30 bg-[#C94C4C]/10 text-[#172333]'
                        : 'rounded-bl-sm border border-[#E2E8F0] bg-white text-[#172333]'
                  }`}
                >
                  {msg.text}
                </div>

                {/* Suggested Product Cards */}
                {msg.suggestedProducts && msg.suggestedProducts.length > 0 && (
                  <div className="mt-2 w-[88%] space-y-1.5">
                    {msg.suggestedProducts.map((p) => (
                      <Link
                        key={p.id}
                        to={`/products/${p.id}`}
                        onClick={() => setIsMinimized(true)}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-xs transition-colors hover:border-[#2878C7]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#172333]">{p.name}</p>
                          <p className="text-[11px] text-[#687789]">
                            {p.sku} • {p.availability}
                          </p>
                        </div>
                        <span className="shrink-0 font-bold text-[#183B63]">
                          {formatNaira(p.priceNgn)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Human Support Handoff Trigger */}
                {msg.offerHumanHandoff && !showHandoffForm && (
                  <button
                    type="button"
                    onClick={() => setShowHandoffForm(true)}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-xl border border-[#2878C7] bg-white px-3 py-1.5 text-xs font-semibold text-[#2878C7] hover:bg-[#EAF2FA]"
                  >
                    <Headphones className="h-3.5 w-3.5" />
                    Connect with Human Support
                  </button>
                )}

                <span className="mt-1 px-1 text-[10px] text-[#687789]">{msg.timestamp}</span>
              </div>
            ))}

            {/* Typing indicator */}
            {isLoading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-xs text-[#687789]">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2878C7]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2878C7] [animation-delay:0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2878C7] [animation-delay:0.3s]" />
                  <span className="ml-1">Assistant is typing...</span>
                </div>
              </div>
            )}

            {/* Inline Human Support Form */}
            {showHandoffForm && (
              <div className="rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-xs">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#183B63]">
                    Human Support Handoff
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowHandoffForm(false)}
                    className="text-[11px] font-medium text-[#687789] hover:text-[#172333]"
                  >
                    Hide
                  </button>
                </div>
                <HumanSupportForm conversationId={conversationId} compact />
              </div>
            )}
          </div>

          {/* Suggested Questions */}
          <div className="border-t border-[#E2E8F0] bg-white px-3 py-2">
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void handleSend(q)}
                  className="shrink-0 rounded-full border border-[#E2E8F0] bg-[#F5F7FA] px-2.5 py-1 text-[11px] font-medium text-[#172333] transition-colors hover:border-[#2878C7] hover:bg-[#EAF2FA] disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E2E8F0] bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about prices, specs, delivery, or orders..."
              disabled={isLoading}
              className="flex-1 rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3.5 py-2.5 text-xs text-[#172333] placeholder:text-[#687789] focus:border-[#2878C7] focus:bg-white focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#183B63] text-white transition-colors hover:bg-[#2878C7] disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
};
