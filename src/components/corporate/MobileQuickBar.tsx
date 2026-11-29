import React from 'react';
import { Phone, FileText, Package } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { COMPANY_CONFIG } from '../../data/company';

interface MobileQuickBarProps {
  onRequestQuote: () => void;
}

export const MobileQuickBar: React.FC<MobileQuickBarProps> = ({ onRequestQuote }) => {
  const location = useLocation();

  // If on contact page, don't crowd
  const isContact = location.pathname === '/contact';

  return (
    <aside
      aria-label="Mobile quick actions"
      className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#DCE3E9] px-3 py-2 shadow-lg safe-bottom"
    >
      <div className="flex items-center gap-2 max-w-lg mx-auto">
        {/* Direct Call Button */}
        <a
          href={`tel:${COMPANY_CONFIG.contact.phone.replace(/\s+/g, '')}`}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold text-[#0F172A] active:bg-[#EDF2F7] transition-colors"
          aria-label="Call Maruti Polymers factory desk"
        >
          <Phone className="w-3.5 h-3.5 text-[#D71920] shrink-0" />
          <span>Call Now</span>
        </a>

        {/* Explore Products if not on products */}
        {!location.pathname.startsWith('/products') ? (
          <Link
            to="/products"
            className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E2E8F0] bg-white text-xs font-bold text-[#0F172A] active:bg-[#EDF2F7] transition-colors"
          >
            <Package className="w-3.5 h-3.5 text-[#0B356D] shrink-0" />
            <span>Catalogue</span>
          </Link>
        ) : null}

        {/* Primary RFQ Action Button */}
        <button
          type="button"
          onClick={() => onRequestQuote()}
          className="flex-[1.4] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#D71920] text-white text-xs font-bold shadow-xs active:bg-[#B9141A] transition-all"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>Request Quote</span>
        </button>
      </div>
    </aside>
  );
};
