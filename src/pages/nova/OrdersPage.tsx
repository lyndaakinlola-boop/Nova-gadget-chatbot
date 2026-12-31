import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  PackageCheck,
  Search,
  Truck,
} from 'lucide-react';
import { Footer } from '../../components/nova/Footer';
import { Navbar } from '../../components/nova/Navbar';
import { NOVA_ORDERS } from '../../data/novaOrders';
import type { Order, OrderStatus } from '../../types/nova';
import { formatNaira } from '../../utils/currency';

const SAMPLE_IDS = [
  'NG-2026-1001',
  'NG-2026-1002',
  'NG-2026-1003',
  'NG-2026-1004',
  'NG-2026-1005',
  'NG-2026-1006',
];

const STATUS_BADGE: Record<OrderStatus, string> = {
  'Order received': 'bg-[#EAF2FA] text-[#183B63]',
  Processing: 'bg-[#2878C7]/15 text-[#2878C7]',
  Dispatched: 'bg-[#2878C7]/15 text-[#2878C7]',
  'In transit': 'bg-[#C58A32]/15 text-[#C58A32]',
  Delivered: 'bg-[#16845B]/15 text-[#16845B]',
  Delayed: 'bg-[#C94C4C]/15 text-[#C94C4C]',
};

export const OrdersPage: React.FC = () => {
  const [query, setQuery] = useState('NG-2026-1002');
  const [submittedId, setSubmittedId] = useState('NG-2026-1002');

  const matchedOrder: Order | undefined = NOVA_ORDERS.find(
    (o) => o.orderId.toUpperCase() === submittedId.trim().toUpperCase()
  );

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedId(query.trim());
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-[#172333]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
          <span className="inline-block rounded-full bg-[#EAF2FA] px-3 py-1 text-xs font-semibold text-[#183B63]">
            Demonstration Order Tracking
          </span>
          <h1 className="mt-3 text-2xl font-bold text-[#172333] sm:text-3xl">
            Track Your Order
          </h1>
          <p className="mt-1.5 text-sm text-[#687789]">
            Enter a sample demonstration Order ID to inspect its live timeline and delivery status.
          </p>

          <form onSubmit={handleTrack} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#687789]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter Order ID (e.g. NG-2026-1002)"
                className="w-full rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] py-3 pr-4 pl-10 text-sm text-[#172333] focus:border-[#2878C7] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#183B63] px-6 py-3 text-sm font-semibold text-white hover:bg-[#2878C7]"
            >
              Track Order
            </button>
          </form>

          {/* Quick-try sample IDs */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#687789]">Sample IDs:</span>
            {SAMPLE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setQuery(id);
                  setSubmittedId(id);
                }}
                className="rounded-full border border-[#E2E8F0] bg-[#F5F7FA] px-3 py-1 text-xs font-semibold text-[#183B63] hover:border-[#2878C7] hover:bg-[#EAF2FA]"
              >
                {id}
              </button>
            ))}
          </div>
        </div>

        {/* Result */}
        {submittedId && !matchedOrder && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#C94C4C]/30 bg-white p-6">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C94C4C]" />
            <div>
              <h2 className="text-base font-bold text-[#172333]">Order Not Found</h2>
              <p className="mt-1 text-xs leading-relaxed text-[#687789]">
                No demonstration order matched <strong>{submittedId}</strong>. Please check the
                Order ID and try again, or select one of the sample IDs above.
              </p>
            </div>
          </div>
        )}

        {matchedOrder && (
          <section className="mt-6 rounded-3xl border border-[#E2E8F0] bg-white p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
              <div>
                <p className="text-xs font-semibold text-[#687789]">
                  Demo Order • {matchedOrder.orderDate}
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#183B63]">
                  {matchedOrder.orderId}
                </h2>
                <p className="mt-1 text-xs text-[#687789]">
                  {matchedOrder.customerName} • {matchedOrder.city}, {matchedOrder.state}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span
                  className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${STATUS_BADGE[matchedOrder.status]}`}
                >
                  {matchedOrder.status}
                </span>
                <p className="mt-2 text-xs text-[#687789]">
                  Estimated Delivery: <strong className="text-[#172333]">{matchedOrder.estimatedDelivery}</strong>
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#183B63]">
                  {formatNaira(matchedOrder.totalNgn)}
                </p>
              </div>
            </div>

            {/* Items */}
            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#687789]">
                Items in Order
              </h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {matchedOrder.itemsSummary.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] px-3 py-1.5 text-xs font-medium text-[#172333]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Timeline */}
            <div className="mt-7">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#687789]">
                Tracking Timeline
              </h3>
              <ol className="mt-4 space-y-4 border-l-2 border-[#E2E8F0] pl-5">
                {matchedOrder.timeline.map((event, idx) => {
                  const isLatest = idx === matchedOrder.timeline.length - 1;
                  const Icon =
                    event.status === 'Delivered'
                      ? CheckCircle2
                      : event.status === 'Delayed'
                        ? AlertTriangle
                        : event.status === 'In transit' || event.status === 'Dispatched'
                          ? Truck
                          : event.status === 'Processing'
                            ? PackageCheck
                            : Clock;

                  return (
                    <li key={`${event.status}-${event.timestamp}`} className="relative">
                      <span
                        className={`absolute -left-[29px] top-0.5 flex h-5 w-5 items-center justify-center rounded-full ${
                          isLatest ? 'bg-[#183B63] text-white' : 'bg-[#EAF2FA] text-[#2878C7]'
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                      </span>
                      <div className="rounded-xl border border-[#E2E8F0] bg-[#F5F7FA] p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#172333]">{event.status}</span>
                          <span className="text-[11px] text-[#687789]">{event.timestamp}</span>
                        </div>
                        <p className="mt-1 text-xs text-[#687789]">{event.note}</p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#2878C7]">
                          <MapPin className="h-3 w-3" />
                          {event.location}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};
