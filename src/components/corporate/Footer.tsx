import React from 'react';
import { Link } from 'react-router-dom';
import { MarutiLogo } from './MarutiLogo';
import { NAVIGATION_LINKS, PRODUCT_CATEGORIES, COMPANY_CONFIG } from '../../data/company';
import { MapPin, Phone, Mail, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0A2540] text-white pt-16 pb-10 border-t-4 border-[#D71920]">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[#143A66]">
          {/* Column 1: Company Brand (span 4) */}
          <div className="lg:col-span-4 flex flex-col space-y-4">
            <Link
              to="/"
              onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })}
              className="inline-block"
              aria-label="Maruti Polymers Home"
            >
              <MarutiLogo variant="light" size="md" showTagline />
            </Link>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              Manufacturer of quality plastic packaging and thermoformed solutions for industrial use. Engineered for precision, dimensional stability, and bulk enterprise distribution.
            </p>
            <div className="pt-2 flex items-center gap-2 text-xs text-slate-300">
              <ShieldCheck className="w-4 h-4 text-[#D71920]" />
              <span>Certified Polymer Processing Facility • Kolhapur, MH</span>
            </div>
          </div>

          {/* Column 2: Quick Links (span 2) */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold tracking-wider text-slate-200 uppercase mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {NAVIGATION_LINKS.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })}
                    className="hover:text-[#D71920] transition-colors flex items-center gap-1"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Product Categories (span 3) */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wider text-slate-200 uppercase mb-4">
              Product Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              {PRODUCT_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/products?category=${encodeURIComponent(cat.name)}`}
                    onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })}
                    className="hover:text-[#D71920] transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact Us (span 3) */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold tracking-wider text-slate-200 uppercase mb-4">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                <span className="leading-snug">
                  {COMPANY_CONFIG.address.street}, {COMPANY_CONFIG.address.industrialArea},<br />
                  {COMPANY_CONFIG.address.city}, {COMPANY_CONFIG.address.state} {COMPANY_CONFIG.address.pincode}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#D71920] shrink-0" />
                <a
                  href={`tel:${COMPANY_CONFIG.contact.phone.replace(/\s+/g, '')}`}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {COMPANY_CONFIG.contact.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#D71920] shrink-0" />
                <a
                  href={`mailto:${COMPANY_CONFIG.contact.email}`}
                  className="hover:text-[#D71920] transition-colors"
                >
                  {COMPANY_CONFIG.contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-3 sm:gap-4 text-center sm:text-left">
          <p>© {currentYear} Maruti Polymers. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <span className="hover:text-slate-200 transition-colors cursor-pointer">
              Privacy Policy
            </span>
            <span className="hover:text-slate-200 transition-colors cursor-pointer">
              Terms of Supply
            </span>
            <span className="text-slate-400">
              Kolhapur, Maharashtra
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
