import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Mail, MapPin, Phone } from 'lucide-react';
import { BUSINESS_CONFIG } from '../../config/businessConfig';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#E2E8F0] bg-[#183B63] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <Cpu className="h-5 w-5 text-[#EAF2FA]" />
              </span>
              <div>
                <p className="text-base font-bold">{BUSINESS_CONFIG.name}</p>
                <p className="text-xs text-[#EAF2FA]/80">{BUSINESS_CONFIG.tagline}</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-[#EAF2FA]/80">
              {BUSINESS_CONFIG.demoNotice}
            </p>
          </div>

          {/* Store Links */}
          <div>
            <h3 className="text-sm font-semibold text-white">Products</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#EAF2FA]/80">
              <li>
                <Link to="/store" className="hover:text-white">
                  Product Showcase
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-white">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?category=Smartphones" className="hover:text-white">
                  Smartphones
                </Link>
              </li>
              <li>
                <Link to="/products?category=Laptops+%26+Computers" className="hover:text-white">
                  Laptops &amp; Computers
                </Link>
              </li>
              <li>
                <Link to="/products?category=Home+Electronics" className="hover:text-white">
                  Home Electronics
                </Link>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="text-sm font-semibold text-white">Customer Support</h3>
            <ul className="mt-3 space-y-2 text-xs text-[#EAF2FA]/80">
              <li>
                <Link to="/help" className="hover:text-white">
                  Help Centre &amp; FAQs
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-white">
                  Order Tracking
                </Link>
              </li>
              <li>
                <Link to="/help#delivery" className="hover:text-white">
                  Delivery Information
                </Link>
              </li>
              <li>
                <Link to="/help#warranty" className="hover:text-white">
                  Warranty &amp; Returns
                </Link>
              </li>
              <li>
                <Link to="/help#contact" className="hover:text-white">
                  Contact Human Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white">Contact (Demo)</h3>
            <ul className="mt-3 space-y-2.5 text-xs text-[#EAF2FA]/80">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EAF2FA]" />
                <span>{BUSINESS_CONFIG.location}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#EAF2FA]" />
                <span>{BUSINESS_CONFIG.supportPhone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#EAF2FA]" />
                <span>{BUSINESS_CONFIG.supportEmail}</span>
              </li>
              <li className="pt-1 text-[11px] text-[#EAF2FA]/65">
                {BUSINESS_CONFIG.supportHours}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-[#EAF2FA]/75 sm:flex-row sm:items-center">
          <p>{BUSINESS_CONFIG.brandDisclaimer}</p>
          <p>
            Portfolio Demonstration by <strong className="text-white">{BUSINESS_CONFIG.portfolioCredit}</strong>
          </p>
        </div>
      </div>
    </footer>
  );
};
