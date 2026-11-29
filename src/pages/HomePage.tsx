import React from 'react';
import { Link } from 'react-router-dom';
import { PRODUCT_CATEGORIES, MANUFACTURING_STEPS, WHY_CHOOSE_US, INDUSTRIES_SERVED } from '../data/company';
import { CtaBanner } from '../components/corporate/CtaBanner';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Cpu,
  Layers,
  Scissors,
  Package,
  Truck,
  Settings,
  Headphones,
  CalendarCheck,
  Award,
  Factory,
} from 'lucide-react';

interface HomePageProps {
  onRequestQuote: (productName?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onRequestQuote }) => {
  const getStepIcon = (step: number) => {
    switch (step) {
      case 1:
        return <Layers className="w-5 h-5 text-[#0B356D]" />;
      case 2:
        return <Cpu className="w-5 h-5 text-[#0B356D]" />;
      case 3:
        return <Package className="w-5 h-5 text-[#0B356D]" />;
      case 4:
        return <Scissors className="w-5 h-5 text-[#0B356D]" />;
      case 5:
        return <CheckCircle2 className="w-5 h-5 text-[#0B356D]" />;
      case 6:
        return <Truck className="w-5 h-5 text-[#0B356D]" />;
      default:
        return <Layers className="w-5 h-5 text-[#0B356D]" />;
    }
  };

  const getBenefitIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Settings className="w-5 h-5 text-[#D71920]" />;
      case 1:
        return <Package className="w-5 h-5 text-[#D71920]" />;
      case 2:
        return <Award className="w-5 h-5 text-[#D71920]" />;
      case 3:
        return <Headphones className="w-5 h-5 text-[#D71920]" />;
      case 4:
        return <CalendarCheck className="w-5 h-5 text-[#D71920]" />;
      default:
        return <ShieldCheck className="w-5 h-5 text-[#D71920]" />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Hero Section - Widescreen 2-Column Responsive Layout */}
      <section className="relative bg-[#0A2540] text-white overflow-hidden py-12 sm:py-16 lg:py-24 border-b-2 border-[#D71920]">
        {/* Background Image with Dark Navy Industrial Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="/images/hero-packaging.jpg"
            alt="Thermoformed packaging containers"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2540] via-[#0A2540]/95 to-[#0A2540]/80" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-16 items-center">
            {/* Left Column: Headline, Trust Badges, Description, CTAs & Metrics */}
            <div className="lg:col-span-7 xl:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold text-slate-200 backdrop-blur-xs">
                <ShieldCheck className="w-4 h-4 text-[#D71920]" />
                <span>ISO 9001:2015 Certified • Food-Grade Virgin Polymers</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.12]">
                Precision Plastic Packaging.{' '}
                <span className="text-[#D71920]">Built</span> for Industry.
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-300 leading-relaxed max-w-2xl font-normal">
                Explore dependable food-grade plastic packaging and thermoformed solutions tailored to industrial requirements, bulk orders, and dairy & food processing applications in Kolhapur, Maharashtra.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onRequestQuote()}
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-lg text-sm font-semibold text-white bg-[#D71920] hover:bg-[#B9141A] transition-all shadow-lg shadow-black/20 text-center"
                >
                  Request a Quote
                </button>

                <Link
                  to="/products"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-lg text-sm font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-all text-center"
                >
                  Explore Our Products
                </Link>
              </div>

              {/* Quick Industrial Metrics Strip */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 max-w-xl">
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#D71920]">12+</p>
                  <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Manufactured Products</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-[#D71920]">100%</p>
                  <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Food-Grade Virgin Poly</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-extrabold text-white">Kolhapur</p>
                  <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">Production Plant</p>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Showcase Card (Fills widescreen displays naturally) */}
            <div className="lg:col-span-5 xl:col-span-5">
              <div className="relative rounded-2xl overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 p-4 sm:p-5 shadow-2xl">
                <div className="relative rounded-xl overflow-hidden border border-white/15 h-56 sm:h-72">
                  <img
                    src="/images/machinery-extrusion.jpg"
                    alt="Precision thermoforming line at Maruti Polymers"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A2540]/90 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                    <span className="font-bold flex items-center gap-1.5 bg-[#0A2540]/85 px-2.5 py-1 rounded backdrop-blur-xs">
                      <Factory className="w-3.5 h-3.5 text-[#D71920]" />
                      High-Speed Thermoforming Line
                    </span>
                    <span className="text-slate-300 text-[11px]">Kolhapur, MH</span>
                  </div>
                </div>

                <div className="mt-3.5 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                    <p className="text-slate-400 text-[11px]">Core Capabilities</p>
                    <p className="text-white font-bold mt-0.5">Containers & Custom Trays</p>
                  </div>
                  <div className="p-3 rounded-lg bg-white/5 border border-white/10">
                    <p className="text-slate-400 text-[11px]">Quality Guarantee</p>
                    <p className="text-white font-bold mt-0.5">ISO 9001:2015 Lot Verified</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Company Introduction ("Your Trusted Partner") */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#DCE3E9]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            {/* Manufacturing Photo */}
            <div className="lg:col-span-6">
              <div className="relative rounded-lg overflow-hidden shadow-md border border-[#DCE3E9]">
                <img
                  src="/images/forming-lines-tooling.jpg"
                  alt="Precision thermoforming and sheet extrusion tooling at Maruti Polymers"
                  className="w-full h-60 sm:h-80 lg:h-96 object-cover"
                />
              </div>
            </div>

            {/* Content Column */}
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                Manufacturing Excellence
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
                Your Trusted Partner in Plastic Packaging Solutions
              </h2>
              <p className="text-sm sm:text-base text-[#5E6B78] leading-relaxed">
                Maruti Polymers is a leading manufacturer of high-quality plastic packaging and thermoformed products, serving industries with reliable, customized and cost-effective solutions.
              </p>
              <p className="text-sm text-[#5E6B78] leading-relaxed">
                Based in Kolhapur, Maharashtra, our facility specializes in precision vacuum and pressure forming, strict dimensional consistency, and rapid sample turnaround for OEMs, distributors, and bulk enterprise buyers.
              </p>

              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D71920] hover:text-[#B9141A] transition-colors group"
                >
                  <span>Learn More About Us</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Product Categories */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#F4F6F8] border-b border-[#DCE3E9]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-3 sm:gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
                Our Product Categories
              </h2>
              <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#5E6B78]">
                Engineered plastic packaging manufactured to stringent dimensional and material standards.
              </p>
            </div>
            <Link
              to="/products"
              className="text-xs font-semibold text-[#D71920] hover:underline flex items-center gap-1 shrink-0 self-start sm:self-auto"
            >
              View Full Catalogue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
            {PRODUCT_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="bg-white rounded-lg border border-[#DCE3E9] overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col group"
              >
                <div className="h-44 sm:h-48 overflow-hidden bg-slate-100">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#10243A] group-hover:text-[#D71920] transition-colors leading-snug">
                      {cat.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#5E6B78] line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-3.5 pt-3 border-t border-[#F1F5F9]">
                    <Link
                      to={`/products?category=${encodeURIComponent(cat.name)}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#D71920] hover:text-[#B9141A] transition-colors"
                    >
                      <span>Explore Products</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Manufacturing Capabilities (6-Step Sequence) */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#DCE3E9]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
              Our Manufacturing Capabilities
            </h2>
            <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#5E6B78]">
              An integrated thermoforming workflow ensuring rigorous tolerance control from resin to dispatch.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-6">
            {MANUFACTURING_STEPS.map((step, idx) => (
              <div
                key={step.step}
                className="relative bg-[#F4F6F8] rounded-lg p-3.5 sm:p-5 border border-[#DCE3E9] flex flex-col items-center text-center group hover:border-[#D71920] transition-colors"
              >
                {/* Step Icon Badge */}
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white border border-[#DCE3E9] shadow-xs flex items-center justify-center mb-2.5 sm:mb-3 group-hover:border-[#D71920] transition-colors shrink-0">
                  {getStepIcon(step.step)}
                </div>

                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-[#D71920] mb-1">
                  Step 0{step.step}
                </span>

                <h3 className="text-xs sm:text-sm font-bold text-[#10243A] mb-1 leading-snug">
                  {step.title}
                </h3>

                <p className="text-[11px] text-[#5E6B78] leading-relaxed hidden sm:block">
                  {step.description}
                </p>

                {/* Arrow indicator for desktop layout */}
                {idx < 5 && (
                  <div className="hidden lg:block absolute -right-3.5 top-1/2 -translate-y-1/2 z-10 text-slate-300">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 sm:mt-8 text-center">
            <Link
              to="/manufacturing"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D71920] hover:underline"
            >
              <span>Explore equipment and tooling capabilities</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us (5 Benefits) */}
      <section className="py-12 sm:py-14 bg-[#F4F6F8] border-b border-[#DCE3E9]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="text-center mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
              Why Choose Us
            </h2>
            <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#5E6B78]">
              Delivering dependable commercial and manufacturing commitments to our industrial partners.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-6">
            {WHY_CHOOSE_US.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg p-4 sm:p-5 border border-[#DCE3E9] shadow-xs flex flex-col items-center text-center"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-red-50 text-[#D71920] flex items-center justify-center mb-2.5 sm:mb-3 shrink-0">
                  {getBenefitIcon(idx)}
                </div>
                <h3 className="text-sm font-bold text-[#10243A] leading-snug">
                  {item.title}
                </h3>
                <span className="text-xs text-[#D71920] font-medium mt-0.5">
                  {item.subtitle}
                </span>
                <p className="mt-1.5 sm:mt-2 text-xs text-[#5E6B78] leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Industries We Serve (5 Image Cards) */}
      <section className="py-12 sm:py-16 lg:py-20 bg-[#0A2540] text-white border-b border-[#1C3654]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="mb-8 sm:mb-10 text-center sm:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
              Target Sectors
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
              Industries We Serve
            </h2>
            <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-slate-300 max-w-2xl">
              Configurable packaging configurations developed for leading automotive, electronic, consumer, and logistics operations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-5">
            {INDUSTRIES_SERVED.map((ind, idx) => (
              <div
                key={idx}
                className="relative rounded-lg overflow-hidden border border-[#1C3654] group bg-[#0B1928] flex flex-col h-48 sm:h-64"
              >
                <img
                  src={ind.image}
                  alt={ind.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A2540] via-[#0A2540]/60 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-3.5 sm:p-4">
                  <h3 className="text-sm font-bold text-white group-hover:text-[#D71920] transition-colors leading-snug">
                    {ind.name}
                  </h3>
                  <p className="mt-0.5 sm:mt-1 text-[11px] text-slate-300 line-clamp-2">
                    {ind.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Quality & Consistency Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white border-b border-[#DCE3E9]">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            {/* Cleanroom Inspection Photo */}
            <div className="lg:col-span-6">
              <div className="relative rounded-lg overflow-hidden shadow-md border border-[#DCE3E9]">
                <img
                  src="/images/quality-inspection.jpg"
                  alt="Quality inspection and cleanroom testing of thermoformed plastic trays"
                  className="w-full h-60 sm:h-80 lg:h-96 object-cover"
                />
              </div>
            </div>

            {/* Quality Details */}
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                Optical Clarity & Hygiene
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
                Quality & Consistency
              </h2>
              <p className="text-sm sm:text-base text-[#5E6B78] leading-relaxed">
                We follow stringent quality checks, consistent material selection and precise manufacturing processes to ensure reliable and high-performance products.
              </p>
              <div className="space-y-2.5 pt-2">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-[#10243A] font-medium">
                    100% food-grade virgin polymers safe for dairy, curd, shrikhand, and food contact.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-[#10243A] font-medium">
                    Consistent rim and wall dimensions engineered for automated filling and heat-seal foil lines.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#D71920] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-[#10243A] font-medium">
                    Batch-by-batch seal integrity and snap-lid fit checks to prevent leakage during transit.
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/quality"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#D71920] hover:text-[#B9141A] transition-colors group"
                >
                  <span>Learn More About Our Quality Protocols</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Bottom Enquiry CTA Banner */}
      <CtaBanner
        title="Looking for the Right Packaging Solution?"
        description="Share your product requirements with our team to discuss specifications, quantities and pricing."
        buttonText="Request a Quote"
        onButtonClick={() => onRequestQuote()}
        variant="navy"
      />
    </div>
  );
};
