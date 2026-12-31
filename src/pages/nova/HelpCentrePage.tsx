import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronUp,
  HelpCircle,
  PackageSearch,
  RotateCcw,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { Footer } from '../../components/nova/Footer';
import { HumanSupportForm } from '../../components/nova/HumanSupportForm';
import { Navbar } from '../../components/nova/Navbar';
import { DELIVERY_ZONES, NOVA_FAQS, POLICIES } from '../../data/novaKnowledgeBase';
import { formatNaira } from '../../utils/currency';

export const HelpCentrePage: React.FC = () => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(NOVA_FAQS[0].id);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172333]">
      <Navbar />

      <section className="border-b border-[#E2E8F0] bg-[#183B63] text-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#EAF2FA]">
            <HelpCircle className="h-3.5 w-3.5" />
            Nova Gadgets Help Centre
          </span>
          <h1 className="mt-3 text-2xl font-bold sm:text-4xl">
            How Can We Help You Today?
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#EAF2FA]/85">
            Find answers on demonstration delivery timelines, warranty coverage, returns, order
            tracking, or submit a request to human support.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 lg:px-8">
        {/* Quick Links */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href="#faqs"
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#2878C7]"
          >
            <HelpCircle className="h-5 w-5 text-[#2878C7]" />
            <h2 className="mt-3 text-sm font-bold">FAQs ({NOVA_FAQS.length})</h2>
            <p className="mt-1 text-xs text-[#687789]">Expandable answers to common questions.</p>
          </a>
          <a
            href="#delivery"
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#2878C7]"
          >
            <Truck className="h-5 w-5 text-[#2878C7]" />
            <h2 className="mt-3 text-sm font-bold">Delivery Info</h2>
            <p className="mt-1 text-xs text-[#687789]">Ibadan, Lagos, Abuja, Port Harcourt &amp; more.</p>
          </a>
          <a
            href="#warranty"
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#2878C7]"
          >
            <ShieldCheck className="h-5 w-5 text-[#2878C7]" />
            <h2 className="mt-3 text-sm font-bold">Warranty &amp; Returns</h2>
            <p className="mt-1 text-xs text-[#687789]">Hardware warranty &amp; 7-day return policy.</p>
          </a>
          <Link
            to="/orders"
            className="rounded-2xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#2878C7]"
          >
            <PackageSearch className="h-5 w-5 text-[#2878C7]" />
            <h2 className="mt-3 text-sm font-bold">Order Tracking</h2>
            <p className="mt-1 text-xs text-[#687789]">Check sample order status &amp; timeline.</p>
          </Link>
        </div>

        {/* Expandable FAQs */}
        <section id="faqs" className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#172333]">Frequently Asked Questions</h2>
          <p className="mt-1 text-xs text-[#687789]">
            Click any question to expand or collapse its answer.
          </p>

          <div className="mt-6 divide-y divide-[#E2E8F0] rounded-2xl border border-[#E2E8F0]">
            {NOVA_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F5F7FA]"
                  >
                    <div>
                      <span className="block text-[11px] font-semibold uppercase tracking-wide text-[#2878C7]">
                        {faq.category}
                      </span>
                      <span className="mt-0.5 block text-sm font-semibold text-[#172333]">
                        {faq.question}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="h-4.5 w-4.5 shrink-0 text-[#2878C7]" />
                    ) : (
                      <ChevronDown className="h-4.5 w-4.5 shrink-0 text-[#687789]" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="bg-[#F5F7FA] px-5 py-4 text-xs leading-relaxed text-[#687789]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Delivery Information */}
        <section id="delivery" className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#172333]">
            Delivery Information (Demonstration Rates)
          </h2>
          <p className="mt-1 text-xs text-[#687789]">
            All delivery fees and timelines below are fictional demonstration figures dispatched from
            Ibadan, Nigeria.
          </p>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F5F7FA] text-[#687789]">
                  <th className="px-4 py-3 font-semibold">Location</th>
                  <th className="px-4 py-3 font-semibold">Zone</th>
                  <th className="px-4 py-3 font-semibold">Demo Fee</th>
                  <th className="px-4 py-3 font-semibold">Estimated Timeline</th>
                  <th className="px-4 py-3 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {DELIVERY_ZONES.map((zone) => (
                  <tr key={zone.location}>
                    <td className="px-4 py-3 font-bold text-[#172333]">{zone.location}</td>
                    <td className="px-4 py-3 text-[#687789]">{zone.region}</td>
                    <td className="px-4 py-3 font-bold text-[#183B63]">
                      {formatNaira(zone.feeNgn)}
                    </td>
                    <td className="px-4 py-3 text-[#172333]">{zone.estimatedTimeline}</td>
                    <td className="px-4 py-3 text-[#687789]">{zone.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Returns & Warranty */}
        <section id="warranty" className="grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-[#2878C7]" />
              <h2 className="text-lg font-bold text-[#172333]">Returns &amp; Refunds</h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#687789]">
              {POLICIES.returnsAndRefunds}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#16845B]" />
              <h2 className="text-lg font-bold text-[#172333]">Warranty Policy</h2>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#687789]">{POLICIES.warranty}</p>
          </div>
        </section>

        {/* Contact Support */}
        <section id="contact" className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold text-[#172333]">Contact Human Support</h2>
            <p className="mt-1 text-xs leading-relaxed text-[#687789]">
              Need help with an order, warranty claim, or product question? Submit your request
              below. Prepared for Make.com automation; in demo mode, requests are recorded locally
              without sending emails or SMS.
            </p>
            <div className="mt-6">
              <HumanSupportForm />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
