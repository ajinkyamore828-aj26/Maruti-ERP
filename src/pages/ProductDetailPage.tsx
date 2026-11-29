import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLenis } from 'lenis/react';
import { Breadcrumbs } from '../components/corporate/Breadcrumbs';
import { PRODUCTS_CATALOGUE, ProductItem } from '../data/catalogue';
import { Check, ArrowRight, ShieldCheck, Box, HelpCircle } from 'lucide-react';

interface ProductDetailPageProps {
  onRequestQuote: (productName?: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ onRequestQuote }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // Find product by slug or id
  const product: ProductItem | undefined = PRODUCTS_CATALOGUE.find(
    (p) => p.slug === id || p.id === id
  );

  const [activeImage, setActiveImage] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'specs' | 'custom' | 'moq'>('specs');
  const lenis = useLenis();

  useEffect(() => {
    if (product) {
      setActiveImage(product.primaryImage);
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo(0, 0);
    }
  }, [product, lenis]);

  if (!product) {
    return (
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#10243A]">Product Not Found</h1>
        <p className="mt-2 text-sm text-[#5E6B78]">The requested packaging item does not exist or has been relocated.</p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#D71920] hover:bg-[#B9141A] text-white text-xs font-semibold"
        >
          Return to Product Catalogue
        </Link>
      </div>
    );
  }

  // Related products
  const relatedProducts = PRODUCTS_CATALOGUE.filter(
    (p) => p.id !== product.id
  ).slice(0, 3);

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Breadcrumbs */}
      <div className="border-b border-[#DCE3E9] bg-white">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <Breadcrumbs
            items={[
              { label: 'Products', path: '/products' },
              { label: product.name },
            ]}
          />
        </div>
      </div>

      {/* 2. Top Product Showcase Section */}
      <section className="py-8 sm:py-14 bg-white border-b border-[#DCE3E9]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
            {/* Left: Product Image Gallery (span 6) */}
            <div className="lg:col-span-6 space-y-3 sm:space-y-4">
              {/* Main Display Image */}
              <div className="rounded-lg overflow-hidden border border-[#DCE3E9] bg-slate-50 shadow-xs h-64 sm:h-80 lg:h-96">
                <img
                  src={activeImage || product.primaryImage}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Thumbnails row (3 thumbnails) */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {product.galleryImages.slice(0, 3).map((thumb, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImage(thumb)}
                    className={`h-18 sm:h-24 rounded-md overflow-hidden border transition-all ${
                      (activeImage || product.primaryImage) === thumb
                        ? 'border-[#D71920] ring-2 ring-[#D71920]/20'
                        : 'border-[#DCE3E9] hover:border-slate-400 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={thumb}
                      alt={`${product.name} angle ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Right: Product Information & CTAs (span 6) */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-5">
              <div>
                <span className="inline-block px-3 py-1 rounded bg-red-50 text-[#D71920] text-xs font-semibold uppercase tracking-wider mb-2">
                  {product.category}
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
                  {product.name}
                </h1>
              </div>

              <p className="text-sm text-[#5E6B78] leading-relaxed">
                {product.shortDescription}
              </p>

              {/* Capacity / Size Options Selector */}
              {product.variants && product.variants.length > 1 && (
                <div className="p-3.5 sm:p-4 bg-[#F8FAFC] rounded-lg border border-[#DCE3E9] space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#10243A]">
                      Choose Size / Capacity:
                    </span>
                    <span className="text-xs text-[#D71920] font-semibold">
                      Selected: {product.capacity}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {product.variants.map((v) => {
                      const isSelected = v.slug === product.slug;
                      return (
                        <Link
                          key={v.slug}
                          to={`/products/${v.slug}`}
                          className={`px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 border min-h-[36px] ${
                            isSelected
                              ? 'bg-[#D71920] text-white border-[#D71920] shadow-xs'
                              : 'bg-white text-[#10243A] border-[#DCE3E9] hover:border-[#D71920] hover:bg-slate-50'
                          }`}
                        >
                          <span>{v.capacity}</span>
                          {isSelected && <Check className="w-3.5 h-3.5" />}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Verified Checklist Benefits */}
              <div className="space-y-2 pt-1">
                {product.keyBenefits.map((benefit, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <div className="w-5 h-5 rounded-full bg-red-50 flex items-center justify-center shrink-0 text-[#D71920]">
                      <Check className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs sm:text-sm text-[#10243A] font-medium">
                      {benefit}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 sm:pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                <button
                  type="button"
                  onClick={() => onRequestQuote(product.name)}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 sm:py-3 rounded text-xs sm:text-sm font-semibold text-white bg-[#D71920] hover:bg-[#B9141A] transition-all shadow-xs focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:ring-offset-2 text-center"
                >
                  Request a Quote
                </button>

                <button
                  type="button"
                  onClick={() => onRequestQuote(product.name)}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 sm:py-3 rounded border border-[#DCE3E9] text-[#10243A] text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors text-center"
                >
                  Enquire Now
                </button>
              </div>

              <div className="pt-1 sm:pt-2 text-[11px] text-[#5E6B78] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D71920] shrink-0" />
                <span>Custom mold tooling & pilot trial batches available on request.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Bottom Tabs & Related Products Section */}
      <section className="py-10 sm:py-12 bg-[#F8FAFC]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
            {/* Left: Tabbed Technical Specifications (span 8) */}
            <div className="lg:col-span-8 bg-white rounded-lg border border-[#DCE3E9] p-4 sm:p-6 shadow-xs">
              {/* Tab Navigation Header */}
              <div className="flex items-center space-x-3 sm:space-x-6 border-b border-[#DCE3E9] pb-3 text-xs sm:text-sm font-semibold overflow-x-auto no-scrollbar whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => setActiveTab('specs')}
                  className={`pb-3 relative transition-colors ${
                    activeTab === 'specs'
                      ? 'text-[#D71920] font-bold'
                      : 'text-[#5E6B78] hover:text-[#10243A]'
                  }`}
                >
                  Specifications
                  {activeTab === 'specs' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D71920]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('custom')}
                  className={`pb-3 relative transition-colors ${
                    activeTab === 'custom'
                      ? 'text-[#D71920] font-bold'
                      : 'text-[#5E6B78] hover:text-[#10243A]'
                  }`}
                >
                  Customization
                  {activeTab === 'custom' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D71920]" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('moq')}
                  className={`pb-3 relative transition-colors ${
                    activeTab === 'moq'
                      ? 'text-[#D71920] font-bold'
                      : 'text-[#5E6B78] hover:text-[#10243A]'
                  }`}
                >
                  MOQ & Delivery
                  {activeTab === 'moq' && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D71920]" />
                  )}
                </button>
              </div>

              {/* Tab Content */}
              <div className="pt-6">
                {activeTab === 'specs' && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <tbody className="divide-y divide-[#F1F5F9]">
                        <tr>
                          <td className="py-3 px-2 font-semibold text-[#10243A] w-1/3">Material</td>
                          <td className="py-3 px-2 text-[#5E6B78]">{product.specs.material}</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-2 font-semibold text-[#10243A]">Application</td>
                          <td className="py-3 px-2 text-[#5E6B78]">{product.specs.application}</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-2 font-semibold text-[#10243A]">Available Sizes</td>
                          <td className="py-3 px-2 text-[#5E6B78]">{product.specs.availableSizes}</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-2 font-semibold text-[#10243A]">Color Options</td>
                          <td className="py-3 px-2 text-[#5E6B78]">{product.specs.colorOptions}</td>
                        </tr>
                        <tr>
                          <td className="py-3 px-2 font-semibold text-[#10243A]">Finish</td>
                          <td className="py-3 px-2 text-[#5E6B78]">{product.specs.finish}</td>
                        </tr>
                        {product.specs.thicknessRange && (
                          <tr>
                            <td className="py-3 px-2 font-semibold text-[#10243A]">Thickness Range</td>
                            <td className="py-3 px-2 text-[#5E6B78]">{product.specs.thicknessRange}</td>
                          </tr>
                        )}
                        {product.specs.tempResistance && (
                          <tr>
                            <td className="py-3 px-2 font-semibold text-[#10243A]">Temperature Range</td>
                            <td className="py-3 px-2 text-[#5E6B78]">{product.specs.tempResistance}</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {activeTab === 'custom' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-[#10243A]">Customization Capabilities</h3>
                    <p className="text-xs text-[#5E6B78] leading-relaxed">
                      Maruti Polymers provides full-spectrum customization for industrial clients. Our mold engineering team develops tooling tailored to your component geometry:
                    </p>
                    <ul className="space-y-2.5 text-xs text-[#5E6B78]">
                      {product.customizationDetails.map((detail, idx) => (
                        <li key={idx} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
                          <span>{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === 'moq' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-[#10243A]">Minimum Order Quantity & Lead Times</h3>
                    <div className="p-4 rounded-md bg-[#F4F6F8] border border-[#DCE3E9] space-y-2 text-xs text-[#5E6B78]">
                      <p><strong className="text-[#10243A]">MOQ Policy:</strong> {product.moqInfo}</p>
                      <p><strong className="text-[#10243A]">Production Lead Time:</strong> {product.leadTime}</p>
                    </div>
                    <p className="text-xs text-[#5E6B78] leading-relaxed">
                      Note: All quantities, tooling lead times, and unit prices are confirmed in the official commercial quotation based on raw polymer market indices (Platts / ICIS) and order volumes.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Related Products Card (span 4) */}
            <div className="lg:col-span-4 bg-white rounded-lg border border-[#DCE3E9] p-5 shadow-sm h-fit">
              <h2 className="text-sm font-bold text-[#10243A] pb-3 border-b border-[#DCE3E9]">
                Related Products
              </h2>

              <div className="divide-y divide-[#F1F5F9] mt-2">
                {relatedProducts.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/products/${rel.slug}`}
                    className="flex items-center gap-3 py-3 hover:bg-slate-50 transition-colors rounded p-1 group"
                  >
                    <div className="w-14 h-14 rounded overflow-hidden bg-slate-100 border border-[#DCE3E9] shrink-0">
                      <img
                        src={rel.primaryImage}
                        alt={rel.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-bold text-[#10243A] group-hover:text-[#D71920] transition-colors truncate">
                        {rel.name}
                      </h3>
                      <span className="text-[11px] text-[#5E6B78] block truncate">
                        {rel.category}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
