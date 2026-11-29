import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MarutiLogo } from './MarutiLogo';
import { NAVIGATION_LINKS, COMPANY_CONFIG } from '../../data/company';
import {
  Menu,
  X,
  ArrowRight,
  Phone,
  Home,
  Package,
  Factory,
  ShieldCheck,
  Building2,
  Mail,
  ChevronRight,
  MapPin,
} from 'lucide-react';

interface NavbarProps {
  onRequestQuote: (productName?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onRequestQuote }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Lock body scroll and handle Escape key when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setMobileMenuOpen(false);
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.body.style.overflow = 'auto';
        window.removeEventListener('keydown', handleKeyDown);
      };
    } else {
      document.body.style.overflow = 'auto';
    }
  }, [mobileMenuOpen]);

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const getNavIcon = (path: string) => {
    switch (path) {
      case '/':
        return <Home className="w-5 h-5" />;
      case '/products':
        return <Package className="w-5 h-5" />;
      case '/manufacturing':
        return <Factory className="w-5 h-5" />;
      case '/quality':
        return <ShieldCheck className="w-5 h-5" />;
      case '/about':
        return <Building2 className="w-5 h-5" />;
      case '/contact':
        return <Mail className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#DCE3E9] shadow-xs">
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* 1. Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:ring-offset-2 rounded"
            aria-label="Maruti Polymers Home"
            onClick={() => {
              setMobileMenuOpen(false);
              window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
            }}
          >
            <MarutiLogo variant="dark" size="md" />
          </Link>

          {/* 2. Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-6" aria-label="Main Navigation">
            {NAVIGATION_LINKS.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => {
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  }}
                  className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? 'text-[#D71920] font-semibold'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {link.name}
                  {active && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-[#D71920] rounded-full" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* 3. Primary CTA Button (Desktop) */}
          <div className="hidden md:flex items-center">
            <button
              type="button"
              onClick={() => onRequestQuote()}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded text-sm font-semibold text-white bg-[#D71920] hover:bg-[#B9141A] transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:ring-offset-2"
            >
              Request a Quote
            </button>
          </div>

          {/* 4. Mobile Controls (Phone Icon + Hamburger Button) */}
          <div className="flex items-center gap-2 md:hidden">
            <a
              href={`tel:${COMPANY_CONFIG.contact.phone.replace(/\s+/g, '')}`}
              className="p-2.5 rounded-md text-[#D71920] bg-red-50 hover:bg-red-100 transition-colors focus:outline-none focus:ring-2 focus:ring-[#D71920]"
              aria-label="Call Maruti Polymers"
            >
              <Phone className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2.5 rounded-md text-[#0F172A] hover:bg-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#D71920]"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* 5. Mobile Navigation Full Drawer with Backdrop */}
      {mobileMenuOpen && (
        <div className="md:hidden">
          {/* Backdrop Overlay */}
          <div
            className="fixed inset-0 top-16 bg-[#0B1928]/60 backdrop-blur-xs z-40 animate-in fade-in duration-200"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Slide-Down Drawer Container */}
          <div
            data-lenis-prevent
            className="fixed top-16 inset-x-0 bottom-0 bg-white z-50 overflow-y-auto flex flex-col justify-between p-4 sm:p-6 shadow-2xl animate-in slide-in-from-top-4 duration-200 border-t border-[#DCE3E9]"
          >
            {/* Navigation List */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#5E6B78] px-3 mb-2 block">
                Menu Navigation
              </span>
              {NAVIGATION_LINKS.map((link) => {
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                    }}
                    className={`flex items-center justify-between px-3.5 py-3 rounded-lg text-sm font-medium transition-all ${
                      active
                        ? 'bg-red-50 text-[#D71920] font-bold shadow-xs border border-red-100'
                        : 'text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={active ? 'text-[#D71920]' : 'text-[#0B356D]'}>
                        {getNavIcon(link.path)}
                      </span>
                      <span>{link.name}</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 ${active ? 'text-[#D71920]' : 'text-slate-300'}`} />
                  </Link>
                );
              })}
            </div>

            {/* Bottom Actions & Contact Information in Mobile Drawer */}
            <div className="mt-6 pt-5 border-t border-[#E2E8F0] space-y-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onRequestQuote();
                }}
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-lg text-sm font-bold text-white bg-[#D71920] hover:bg-[#B9141A] shadow-sm transition-all"
              >
                Request a Quote
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <a
                  href={`tel:${COMPANY_CONFIG.contact.phone.replace(/\s+/g, '')}`}
                  className="flex items-center justify-center gap-1.5 p-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] font-semibold hover:border-[#D71920] hover:text-[#D71920] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#D71920]" />
                  Call Office
                </a>
                <a
                  href={`mailto:${COMPANY_CONFIG.contact.email}`}
                  className="flex items-center justify-center gap-1.5 p-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] font-semibold hover:border-[#D71920] hover:text-[#D71920] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#0B356D]" />
                  Email RFQ
                </a>
              </div>

              <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-[#475569]">
                <MapPin className="w-3.5 h-3.5 text-[#D71920] shrink-0" />
                <span>MIDC Industrial Area, Kolhapur, Maharashtra</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
