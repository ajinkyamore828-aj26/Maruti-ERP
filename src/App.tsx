import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ReactLenis, useLenis } from 'lenis/react';
import { Navbar } from './components/corporate/Navbar';
import { Footer } from './components/corporate/Footer';
import { RfqModal } from './components/corporate/RfqModal';
import { MobileQuickBar } from './components/corporate/MobileQuickBar';
import { ScrollToTop } from './components/corporate/ScrollToTop';

// Corporate Public Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ProductsPage } from './pages/ProductsPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ManufacturingPage } from './pages/ManufacturingPage';
import { QualityPage } from './pages/QualityPage';
import { ContactPage } from './pages/ContactPage';

// Internal ERP Application (Lazy Loaded to keep corporate website bundle ultra-fast)
const ErpApp = lazy(() => import('./components/erp/ErpApp').then(m => ({ default: m.ErpApp })));

// Corporate Layout Component
const CorporateLayout: React.FC<{
  children: React.ReactNode;
  onRequestQuote: (productName?: string) => void;
}> = ({ children, onRequestQuote }) => {
  const location = useLocation();

  return (
    <div className="flex flex-col min-h-screen bg-white text-[#10243A] font-sans antialiased">
      {/* 1. Header Navigation */}
      <Navbar onRequestQuote={onRequestQuote} />

      {/* 2. Main Page Content (key forces fresh mount and zero scroll offset on route switch) */}
      <main key={location.pathname} className="flex-1 pb-16 md:pb-0">
        {children}
      </main>

      {/* 3. Deep Navy Footer */}
      <Footer />

      {/* 4. Mobile Quick Action Bar */}
      <MobileQuickBar onRequestQuote={() => onRequestQuote()} />
    </div>
  );
};

// Lenis Lifecycle and Window Exposure Component
const LenisManager: React.FC = () => {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    (window as any).lenis = lenis;

    // Recalculate dimensions after assets settle
    const timer = setTimeout(() => {
      lenis.resize();
    }, 250);

    const handleResize = () => {
      lenis.resize();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [lenis]);

  return null;
};

export const AppContent: React.FC = () => {
  const [rfqModalOpen, setRfqModalOpen] = useState(false);
  const [preselectedProduct, setPreselectedProduct] = useState<string>('');
  const location = useLocation();

  const handleOpenRfq = (productName?: string) => {
    setPreselectedProduct(productName || '');
    setRfqModalOpen(true);
  };

  const handleCloseRfq = () => {
    setRfqModalOpen(false);
    setPreselectedProduct('');
  };

  // Corporate website is the primary standalone application
  // Only route to internal ERP if explicitly accessing /erp
  const isErpRoute = location.pathname.startsWith('/erp');

  if (isErpRoute) {
    return (
      <Suspense fallback={
        <div className="flex h-screen w-screen items-center justify-center bg-[#F3F6FA] text-xs font-semibold text-[#10243A]">
          Loading PolymerOS ERP Portal...
        </div>
      }>
        <ErpApp />
      </Suspense>
    );
  }

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.055, // Buttery smooth physical inertia damping (true floating momentum)
        wheelMultiplier: 1.05,
        touchMultiplier: 1.6,
        syncTouch: true,
        syncTouchLerp: 0.075,
        touchInertiaExponent: 1.7,
        smoothWheel: true,
        respectReducedMotion: false, // Ensure smooth scrolling is never disabled by Windows accessibility flags
        autoRaf: true,
      }}
    >
      <LenisManager />
      <CorporateLayout onRequestQuote={handleOpenRfq}>
        {/* Automatically scrolls to top on every navigation */}
        <ScrollToTop />

        <Routes>
          <Route path="/" element={<HomePage onRequestQuote={handleOpenRfq} />} />
          <Route path="/website" element={<Navigate to="/" replace />} />
          <Route path="/about" element={<AboutPage onRequestQuote={handleOpenRfq} />} />
          <Route path="/products" element={<ProductsPage onRequestQuote={handleOpenRfq} />} />
          <Route path="/products/:id" element={<ProductDetailPage onRequestQuote={handleOpenRfq} />} />
          <Route path="/manufacturing" element={<ManufacturingPage onRequestQuote={handleOpenRfq} />} />
          <Route path="/quality" element={<QualityPage onRequestQuote={handleOpenRfq} />} />
          <Route path="/quality-portal" element={<QualityPage onRequestQuote={handleOpenRfq} />} />
          <Route path="/contact" element={<ContactPage onRequestQuote={handleOpenRfq} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        {/* Global RFQ Modal matching Screen 8 */}
        <RfqModal
          isOpen={rfqModalOpen}
          onClose={handleCloseRfq}
          preselectedProduct={preselectedProduct}
        />
      </CorporateLayout>
    </ReactLenis>
  );
};

// ─────────────────────────────────────────────────────────────────
// PORT-BASED ROUTING — PERMANENT, DO NOT CHANGE
//   http://localhost:5173  →  PolymerOS ERP (manufacturing dashboard)
//   http://localhost:3000  →  Maruti Polymers B2B Corporate Website
// ─────────────────────────────────────────────────────────────────
export const App: React.FC = () => {
  const port = typeof window !== 'undefined' ? window.location.port : '';
  const isErpPort = port === '5173';

  if (isErpPort) {
    return (
      <BrowserRouter>
        <Suspense fallback={
          <div className="flex h-screen w-screen items-center justify-center bg-[#F3F6FA] text-sm font-semibold text-[#172D42]">
            Loading PolymerOS ERP...
          </div>
        }>
          <ErpApp />
        </Suspense>
      </BrowserRouter>
    );
  }

  // Corporate B2B website — port 3000 (or any other port)
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
