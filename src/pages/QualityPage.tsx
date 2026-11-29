import React from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '../components/corporate/Breadcrumbs';
import { CtaBanner } from '../components/corporate/CtaBanner';
import { ShieldCheck, Search, CheckSquare, Layers, FileText, ArrowRight } from 'lucide-react';

interface QualityPageProps {
  onRequestQuote: (productName?: string) => void;
}

export const QualityPage: React.FC<QualityPageProps> = ({ onRequestQuote }) => {
  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Hero Banner */}
      <section className="relative bg-[#0A2540] text-white py-14 sm:py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/quality-inspection.jpg"
            alt="Laboratory quality testing of thermoformed containers"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2540] via-[#0A2540]/90 to-[#0A2540]/75" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Quality
          </h1>
          <p className="mt-2 text-sm sm:text-base lg:text-lg text-slate-300">
            Consistent Quality. Reliable Performance.
          </p>
        </div>
      </section>

      {/* 2. Breadcrumbs & Page Content */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <Breadcrumbs items={[{ label: 'Quality' }]} />

        {/* 3. Our Quality Philosophy */}
        <section className="py-10 sm:py-16 border-b border-[#DCE3E9]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            {/* Left Philosophy Copy */}
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                Quality Management
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
                Our Quality Philosophy
              </h2>
              <p className="text-xs sm:text-base text-[#5E6B78] leading-relaxed">
                We are committed to delivering products that meet customer expectations through strict quality control, consistent processes and continuous improvement.
              </p>
              <p className="text-xs sm:text-sm text-[#5E6B78] leading-relaxed">
                Every batch manufactured at our Kolhapur facility undergoes standardized verification stages—from raw polymer density validation to mold temperature monitoring and destructive seal integrity testing.
              </p>
            </div>

            {/* Right Cleanroom Photo */}
            <div className="lg:col-span-5">
              <div className="rounded-lg overflow-hidden border border-[#DCE3E9] shadow-xs">
                <img
                  src="/images/quality-inspection.jpg"
                  alt="Quality inspector auditing packaging in cleanroom environment"
                  className="w-full h-56 sm:h-72 lg:h-80 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 4. Our Quality Checks (3 Key Inspection Cards) */}
        <section className="py-10 sm:py-16 border-b border-[#DCE3E9]">
          <div className="mb-8 sm:mb-10 text-center sm:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
              Our Quality Checks
            </h2>
            <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm text-[#5E6B78]">
              Three-tier verification protocol ensuring zero-defect packaging lots.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {/* Card 1: Material Inspection */}
            <div className="bg-[#F8FAFC] rounded-lg p-5 sm:p-6 border border-[#DCE3E9] text-center flex flex-col items-center shadow-xs hover:border-[#D71920] transition-colors group">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-[#DCE3E9] flex items-center justify-center mb-3 sm:mb-4 text-[#D71920] group-hover:border-[#D71920] transition-colors shrink-0">
                <Layers className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10243A]">Material Selection</h3>
              <p className="text-xs text-[#5E6B78] mt-1.5 sm:mt-2 leading-relaxed">
                Verified food-grade polymers (PP, PET, HIPS) safe for dairy, curd, and confectionery packaging applications.
              </p>
            </div>

            {/* Card 2: In-Process Control */}
            <div className="bg-[#F8FAFC] rounded-lg p-5 sm:p-6 border border-[#DCE3E9] text-center flex flex-col items-center shadow-xs hover:border-[#D71920] transition-colors group">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-[#DCE3E9] flex items-center justify-center mb-3 sm:mb-4 text-[#D71920] group-hover:border-[#D71920] transition-colors shrink-0">
                <Search className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10243A]">In-Process Forming Checks</h3>
              <p className="text-xs text-[#5E6B78] mt-1.5 sm:mt-2 leading-relaxed">
                Continuous dimensional monitoring ensuring uniform wall thickness, strong corners, and clean perimeter die-cuts.
              </p>
            </div>

            {/* Card 3: Final Inspection */}
            <div className="bg-[#F8FAFC] rounded-lg p-5 sm:p-6 border border-[#DCE3E9] text-center flex flex-col items-center shadow-xs hover:border-[#D71920] transition-colors group">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border border-[#DCE3E9] flex items-center justify-center mb-3 sm:mb-4 text-[#D71920] group-hover:border-[#D71920] transition-colors shrink-0">
                <CheckSquare className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h3 className="text-sm sm:text-base font-bold text-[#10243A]">Final Fit & Seal Inspection</h3>
              <p className="text-xs text-[#5E6B78] mt-1.5 sm:mt-2 leading-relaxed">
                Verification of rim flatness for foil heat-sealing, lid snap retention, and crate stacking strength before dispatch.
              </p>
            </div>
          </div>
        </section>

        {/* 5. Material & Product Consistency */}
        <section className="py-10 sm:py-16 border-b border-[#DCE3E9]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            {/* Left Description */}
            <div className="lg:col-span-7 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                Batch Repeatability
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
                Material & Product Consistency
              </h2>
              <p className="text-xs sm:text-base text-[#5E6B78] leading-relaxed">
                We use carefully selected raw materials and controlled processes to ensure consistent quality, strength and performance in every batch.
              </p>
              <p className="text-xs sm:text-sm text-[#5E6B78] leading-relaxed">
                Our tooling designs incorporate engineered draft angles and precision cooling lines, mitigating internal residual stresses and eliminating post-mold shrinkage or edge warpage.
              </p>
            </div>

            {/* Right Stacked Trays Photo */}
            <div className="lg:col-span-5">
              <div className="rounded-lg overflow-hidden border border-[#DCE3E9] shadow-xs">
                <img
                  src="/images/stacked-trays.jpg"
                  alt="Stacked thermoformed plastic containers showing uniform dimensional alignment"
                  className="w-full h-56 sm:h-72 lg:h-80 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 6. Certifications */}
        <section className="py-10 sm:py-16">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
              Certifications
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div className="p-4 sm:p-6 rounded-lg bg-[#F8FAFC] border border-[#DCE3E9]">
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#10243A]">Standards Compliance</h3>
                  <p className="mt-1 text-xs text-[#5E6B78] leading-relaxed">
                    We comply with industry standards and certifications. (Details to be confirmed by the client upon completion of official documentation review).
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6 rounded-lg bg-[#F8FAFC] border border-[#DCE3E9]">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#10243A]">Documented Test Reports</h3>
                  <p className="mt-1 text-xs text-[#5E6B78] leading-relaxed">
                    Certificates and official third-party laboratory test reports are provided directly to procurement teams upon commercial RFQ agreement.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 7. Bottom CTA Banner */}
      <CtaBanner
        title="Have a Quality or Technical Enquiry?"
        description="Get in touch with our team for your custom requirements and material specifications."
        buttonText="Contact Us"
        onButtonClick={() => {
          window.location.href = '/contact';
        }}
        variant="navy"
      />
    </div>
  );
};
