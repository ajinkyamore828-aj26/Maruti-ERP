import React from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/corporate/Breadcrumbs';
import { CtaBanner } from '../components/corporate/CtaBanner';
import { ShieldCheck, Users, Lightbulb, Handshake, CheckCircle2, ArrowRight } from 'lucide-react';

interface AboutPageProps {
  onRequestQuote: (productName?: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onRequestQuote }) => {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Hero Banner */}
      <section className="relative bg-[#0A2540] text-white py-14 sm:py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/facility-exterior.jpg"
            alt="Maruti Polymers modern manufacturing plant"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2540] via-[#0A2540]/90 to-[#0A2540]/75" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            About Us
          </h1>
          <p className="mt-2 text-sm sm:text-base lg:text-lg text-slate-300">
            Quality Packaging Solutions for a Better Tomorrow
          </p>
        </div>
      </section>

      {/* 2. Breadcrumbs & Page Body */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        {/* 3. Who We Are */}
        <section className="py-10 sm:py-16 border-b border-[#DCE3E9]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            {/* Left Description Column */}
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                Company Profile
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
                Who We Are
              </h2>
              <p className="text-xs sm:text-base text-[#5E6B78] leading-relaxed">
                Maruti Polymers is a trusted manufacturer of plastic packaging and thermoformed products, committed to delivering high-quality, reliable and customized solutions for industrial customers.
              </p>
              <p className="text-xs sm:text-sm text-[#5E6B78] leading-relaxed">
                We focus on precision manufacturing, consistent quality and long-term partnerships. Located strategically in Kolhapur, Maharashtra, our facility is equipped with automated thermoforming and trimming machinery capable of delivering high-volume bulk packaging and customer-specific tooling.
              </p>
              <div className="pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3 sm:py-2.5 rounded bg-[#D71920] text-white text-xs sm:text-sm font-semibold hover:bg-[#B9141A] transition-all shadow-xs"
                >
                  <span>Get in Touch</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Right Facility Exterior Photo */}
            <div className="lg:col-span-5">
              <div className="rounded-lg overflow-hidden border border-[#DCE3E9] shadow-xs">
                <img
                  src="/images/facility-exterior.jpg"
                  alt="Maruti Polymers manufacturing building in Kolhapur, Maharashtra"
                  className="w-full h-56 sm:h-72 lg:h-80 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Our Business Focus */}
        <section className="py-10 sm:py-16 border-b border-[#DCE3E9]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            {/* Left Factory Photo */}
            <div className="lg:col-span-5 order-2 lg:order-1">
              <div className="rounded-lg overflow-hidden border border-[#DCE3E9] shadow-xs">
                <img
                  src="/images/machinery-extrusion.jpg"
                  alt="Precision thermoforming sheet rolling line"
                  className="w-full h-56 sm:h-72 lg:h-80 object-cover"
                />
              </div>
            </div>

            {/* Right Capabilities Checklist */}
            <div className="lg:col-span-7 order-1 lg:order-2 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                Core Competencies
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
                Our Business Focus
              </h2>
              <p className="text-xs sm:text-sm text-[#5E6B78] leading-relaxed">
                We partner with procurement managers, tier-1 industrial suppliers, and FMCG brands to provide comprehensive packaging solutions tailored to end-user environments:
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 p-3 sm:p-0 rounded-lg bg-[#F8FAFC] sm:bg-transparent border border-[#DCE3E9] sm:border-0">
                  <CheckCircle2 className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#10243A]">Thermoformed plastic packaging</h3>
                    <p className="text-xs text-[#5E6B78]">High-clarity food containers, tamper-evident blisters, punnets, and retail packaging.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 sm:p-0 rounded-lg bg-[#F8FAFC] sm:bg-transparent border border-[#DCE3E9] sm:border-0">
                  <CheckCircle2 className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#10243A]">Custom plastic trays and components</h3>
                    <p className="text-xs text-[#5E6B78]">Precision partitioned dunnage trays, part organizers, and automated robotic carriers.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 sm:p-0 rounded-lg bg-[#F8FAFC] sm:bg-transparent border border-[#DCE3E9] sm:border-0">
                  <CheckCircle2 className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#10243A]">Industrial packaging solutions</h3>
                    <p className="text-xs text-[#5E6B78]">Heavy-gauge covers, protective caps, and transit shields for engineering assemblies.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 sm:p-0 rounded-lg bg-[#F8FAFC] sm:bg-transparent border border-[#DCE3E9] sm:border-0">
                  <CheckCircle2 className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#10243A]">Bulk orders and customized requirements</h3>
                    <p className="text-xs text-[#5E6B78]">Full mold design, sample batch verification, and scheduled recurring production deliveries.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Our Values */}
        <section className="py-10 sm:py-16">
          <div className="text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
              Our Values
            </h2>
            <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#5E6B78]">
              Principles that govern our engineering, quality verification, and commercial relationships.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-[#F4F6F8] rounded-lg p-5 sm:p-6 border border-[#DCE3E9] text-center flex flex-col items-center shadow-xs">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-[#DCE3E9] flex items-center justify-center mb-3 sm:mb-4 text-[#D71920] shadow-xs shrink-0">
                <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10243A]">Quality</h3>
              <p className="text-xs text-[#D71920] font-medium mt-0.5">in every product</p>
              <p className="text-xs text-[#5E6B78] mt-1.5 sm:mt-2 leading-relaxed">
                Zero tolerance for wall thickness variations, burrs, or dimensional warping.
              </p>
            </div>

            <div className="bg-[#F4F6F8] rounded-lg p-5 sm:p-6 border border-[#DCE3E9] text-center flex flex-col items-center shadow-xs">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-[#DCE3E9] flex items-center justify-center mb-3 sm:mb-4 text-[#D71920] shadow-xs shrink-0">
                <Users className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10243A]">Customer</h3>
              <p className="text-xs text-[#D71920] font-medium mt-0.5">focused approach</p>
              <p className="text-xs text-[#5E6B78] mt-1.5 sm:mt-2 leading-relaxed">
                Transparent communication, rapid technical feedback, and committed delivery timelines.
              </p>
            </div>

            <div className="bg-[#F4F6F8] rounded-lg p-5 sm:p-6 border border-[#DCE3E9] text-center flex flex-col items-center shadow-xs">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-[#DCE3E9] flex items-center justify-center mb-3 sm:mb-4 text-[#D71920] shadow-xs shrink-0">
                <Lightbulb className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10243A]">Innovation</h3>
              <p className="text-xs text-[#D71920] font-medium mt-0.5">in manufacturing</p>
              <p className="text-xs text-[#5E6B78] mt-1.5 sm:mt-2 leading-relaxed">
                Continuous optimization of mold cooling, sheet cycle times, and scrap minimization.
              </p>
            </div>

            <div className="bg-[#F4F6F8] rounded-lg p-5 sm:p-6 border border-[#DCE3E9] text-center flex flex-col items-center shadow-xs">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-[#DCE3E9] flex items-center justify-center mb-3 sm:mb-4 text-[#D71920] shadow-xs shrink-0">
                <Handshake className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10243A]">Long-term</h3>
              <p className="text-xs text-[#D71920] font-medium mt-0.5">partnerships</p>
              <p className="text-xs text-[#5E6B78] mt-1.5 sm:mt-2 leading-relaxed">
                Building durable supplier agreements grounded in cost efficiency and supply continuity.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 6. Discuss Requirements CTA Banner */}
      <CtaBanner
        title="Let's Discuss Your Business Requirements"
        description="Contact us to learn more about our products and manufacturing capabilities."
        buttonText="Request a Quote"
        onButtonClick={() => onRequestQuote()}
        variant="navy"
      />
    </div>
  );
};
