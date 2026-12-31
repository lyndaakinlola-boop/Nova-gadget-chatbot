import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Headphones,
  Laptop,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Speaker,
  Tablet,
  Truck,
} from 'lucide-react';
import heroImage from '../../assets/nova-hero.jpg';
import { Footer } from '../../components/nova/Footer';
import { HumanSupportForm } from '../../components/nova/HumanSupportForm';
import { Navbar } from '../../components/nova/Navbar';
import { ProductCard } from '../../components/nova/ProductCard';
import { BUSINESS_CONFIG } from '../../config/businessConfig';
import { CATEGORY_DESCRIPTIONS, NOVA_PRODUCTS, PRODUCT_CATEGORIES } from '../../data/novaProducts';
import type { ProductCategory } from '../../types/nova';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphones: Smartphone,
  'Laptops & Computers': Laptop,
  Tablets: Tablet,
  'Headphones & Speakers': Headphones,
  'Home Electronics': Speaker,
};

const QUICK_AI_PROMPTS = [
  "I'm looking for a laptop. Can you help me choose?",
  'Which laptop would you recommend for programming?',
  'What is the difference between the iPhone 13 and Galaxy A55?',
  'I want to purchase this product. What should I do?',
];

const JOURNEY_STAGES = [
  {
    stage: 'Stage 1: Initial Enquiries',
    desc: 'Welcomes visitors, explains products and services, and shares business hours, location, and policies.',
  },
  {
    stage: 'Stage 2: Product Discovery',
    desc: 'Understands needs and budget, compares specifications, and recommends suitable devices.',
  },
  {
    stage: 'Stage 3: Purchase Consideration',
    desc: 'Provides accurate prices, stock availability, warranty, delivery fees, and purchasing guidance.',
  },
  {
    stage: 'Stage 4: After-Sales Support',
    desc: 'Assists with delivery enquiries, returns, order tracking lookups, and human support handoff.',
  },
];

const AUTOWEB_CAPABILITIES = [
  'AI-powered customer support',
  'Automated enquiry handling',
  'Product discovery and recommendations',
  'Customer journey support',
  'Business knowledge-base integration',
  'Human support handoff',
  'Website integration',
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const [showBusinessForm, setShowBusinessForm] = useState(false);

  const openAssistant = (question?: string) => {
    window.dispatchEvent(new CustomEvent('nova-open-chat', { detail: { question } }));
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172333]">
      <Navbar />

      {/* Hero Section */}
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EAF2FA] px-3.5 py-1.5 text-xs font-semibold text-[#183B63]">
              <MapPin className="h-3.5 w-3.5 text-[#2878C7]" />
              {BUSINESS_CONFIG.name} • {BUSINESS_CONFIG.location}
            </span>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#172333] sm:text-5xl sm:leading-[1.12]">
              Find the Right Technology for Your Everyday Life.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#687789] sm:text-lg">
              Discover smartphones, laptops, accessories and everyday electronics. Explore quality
              technology and get the support you need before and after your purchase.
            </p>

            {/* Single Hero Primary CTA */}
            <div className="mt-8">
              <button
                type="button"
                onClick={() => navigate('/store')}
                className="nova-explore-cta group inline-flex w-full max-w-xs sm:w-auto sm:max-w-none items-center justify-center gap-3 rounded-2xl bg-[#183B63] px-10 py-4.5 sm:px-12 sm:py-5 text-lg sm:text-xl font-bold tracking-wide text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#2878C7] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#2878C7]/40"
              >
                <span>Explore Demo</span>
                <ArrowRight className="h-5 w-5 sm:h-6 sm:w-6 stroke-[2.5] transition-transform duration-300 group-hover:translate-x-1.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-[#EAF2FA] p-2 shadow-sm">
              <img
                src={heroImage}
                alt="Nova Gadgets smartphones, laptop, and wireless headphones"
                className="aspect-[16/10] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* AI Customer Support Central Feature + 4-Stage Customer Journey */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E2E8F0] bg-[#183B63] p-6 text-white sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#EAF2FA]">
                <Bot className="h-3.5 w-3.5" />
                Live AutoWeb Solution Demo • AI Customer Support
              </span>
              <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                Experience AI Support Across the Entire Customer Journey
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#EAF2FA]/85 sm:text-base">
                Test how an AI assistant handles real customer conversations—from initial product
                discovery and specification comparisons to delivery, warranty, order tracking, and
                human support handoff.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => openAssistant()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2878C7] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white hover:text-[#183B63]"
                >
                  <Bot className="h-4.5 w-4.5" />
                  Launch Ask Nova AI
                </button>
                <Link
                  to="/help"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Help Centre &amp; Policies
                </Link>
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Track Sample Order
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white p-5 text-[#172333] shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#2878C7]">
                  Try a Customer Journey Question
                </p>
                <div className="mt-3 space-y-2">
                  {QUICK_AI_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => openAssistant(q)}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3.5 py-2.5 text-left text-xs font-medium text-[#172333] transition-colors hover:border-[#2878C7] hover:bg-[#EAF2FA]"
                    >
                      <span>&ldquo;{q}&rdquo;</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#2878C7]" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4 Customer Journey Stages */}
          <div className="mt-8 grid gap-4 border-t border-white/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            {JOURNEY_STAGES.map((item) => (
              <div key={item.stage} className="rounded-2xl bg-white/10 p-4">
                <p className="text-xs font-bold text-white">{item.stage}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#EAF2FA]/85">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2878C7]">
              Product Showcase
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#172333] sm:text-3xl">
              Featured Electronics
            </h2>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2878C7] hover:underline"
          >
            Search &amp; Filter All Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {NOVA_PRODUCTS.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Browse Departments */}
      <section className="border-y border-[#E2E8F0] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#2878C7]">
              Departments
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#172333] sm:text-3xl">
              Browse by Category
            </h2>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {PRODUCT_CATEGORIES.map((category: ProductCategory) => {
              const Icon = CATEGORY_ICONS[category] || Laptop;
              return (
                <Link
                  key={category}
                  to={`/products?category=${encodeURIComponent(category)}`}
                  className="group flex flex-col rounded-2xl border border-[#E2E8F0] bg-[#F5F7FA] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#2878C7] hover:bg-white hover:shadow-xs"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2FA] text-[#183B63] transition-colors group-hover:bg-[#183B63] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-[#172333] group-hover:text-[#2878C7]">
                    {category}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#687789]">
                    {CATEGORY_DESCRIPTIONS[category]}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Business Benefits & About Nova Gadgets */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#2878C7]">
            Business Benefits
          </span>
          <h2 className="mt-1 text-2xl font-bold text-[#172333] sm:text-3xl">
            How AI Customer Support Helps Real Businesses
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#687789] sm:text-base">
            Demonstrated inside {BUSINESS_CONFIG.name} ({BUSINESS_CONFIG.location}), AI-powered
            support reduces manual enquiry load and creates a smoother, faster customer journey.
          </p>
        </div>

        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: MessageSquare,
              title: 'Faster Enquiry Responses',
              desc: 'Answer common product, delivery, and policy questions promptly—including outside working hours when deployed.',
            },
            {
              icon: CheckCircle2,
              title: 'Consistent Information',
              desc: 'Provide accurate prices, specifications, and policies directly from your business knowledge base.',
            },
            {
              icon: Truck,
              title: 'Reduced Support Friction',
              desc: 'Help customers compare options, check availability, and find answers without waiting on hold.',
            },
            {
              icon: ShieldCheck,
              title: 'Focused Human Staff',
              desc: 'Automate repetitive questions so human representatives can focus on complex enquiries.',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EAF2FA] text-[#2878C7]">
                <item.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold text-[#172333]">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#687789]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AutoWeb Solution Provider Section */}
      <section id="autoweb-enquiry" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-10">
          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FA] px-3 py-1 text-xs font-semibold text-[#183B63]">
                AutoWeb AI Customer Support Solution
              </span>
              <h2 className="mt-3 text-2xl font-bold text-[#172333] sm:text-3xl">
                See What AI Customer Support Could Do for Your Business.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#687789] sm:text-base">
                Imagine your customers getting answers when they need them, finding the right
                products more easily and receiving support throughout their journey. AutoWeb helps
                businesses implement AI-powered customer support solutions that make customer
                interactions more efficient.
              </p>

              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {AUTOWEB_CAPABILITIES.map((cap) => (
                  <li key={cap} className="flex items-center gap-2 text-xs font-semibold text-[#172333]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16845B]" />
                    <span>{cap}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-6 text-xs font-bold text-[#183B63]">
                AutoWeb doesn&apos;t just talk about AI automation. We demonstrate how it can work
                inside a business.
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setShowBusinessForm((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#183B63] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#2878C7]"
                >
                  Bring AI to Your Business.
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F5F7FA] p-5">
                <h3 className="text-sm font-bold text-[#172333]">
                  {showBusinessForm
                    ? 'Enquire About Implementing This for Your Business'
                    : 'Interested in This Solution for Your Business?'}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#687789]">
                  Share your business name and requirements below to discuss an AutoWeb AI customer
                  support integration.
                </p>
                <div className="mt-4">
                  <HumanSupportForm compact />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
