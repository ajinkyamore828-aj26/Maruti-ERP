import React from 'react';
import { Breadcrumbs } from '../components/corporate/Breadcrumbs';
import { CtaBanner } from '../components/corporate/CtaBanner';
import { MANUFACTURING_STEPS } from '../data/company';
import { Layers, Cpu, Package, Scissors, CheckCircle2, Truck, Wrench, ShieldCheck, RefreshCw } from 'lucide-react';

interface ManufacturingPageProps {
  onRequestQuote: (productName?: string) => void;
}

export const ManufacturingPage: React.FC<ManufacturingPageProps> = ({ onRequestQuote }) => {
  const getStepIcon = (step: number) => {
    switch (step) {
      case 1:
        return <Layers className="w-5 h-5 text-[#D71920]" />;
      case 2:
        return <Cpu className="w-5 h-5 text-[#D71920]" />;
      case 3:
        return <Package className="w-5 h-5 text-[#D71920]" />;
      case 4:
        return <Scissors className="w-5 h-5 text-[#D71920]" />;
      case 5:
        return <CheckCircle2 className="w-5 h-5 text-[#D71920]" />;
      case 6:
        return <Truck className="w-5 h-5 text-[#D71920]" />;
      default:
        return <Layers className="w-5 h-5 text-[#D71920]" />;
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Hero Banner */}
      <section className="relative bg-[#0A2540] text-white py-14 sm:py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/machinery-extrusion.jpg"
            alt="Thermoforming manufacturing equipment"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A2540] via-[#0A2540]/90 to-[#0A2540]/75" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Manufacturing Capabilities
          </h1>
          <p className="mt-2 text-sm sm:text-base lg:text-lg text-slate-300">
            Precision Engineering & Industrial Thermoforming Standards
          </p>
        </div>
      </section>

      {/* 2. Breadcrumbs & Workflow */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <Breadcrumbs items={[{ label: 'Manufacturing' }]} />

        {/* 3. Process Overview */}
        <section className="py-10 sm:py-16 border-b border-[#DCE3E9]">
          <div className="max-w-3xl mb-8 sm:mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
              End-to-End Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight mt-1">
              Engineered Thermoforming Sequence
            </h2>
            <p className="mt-2 sm:mt-3 text-xs sm:text-base text-[#5E6B78] leading-relaxed">
              Our manufacturing plant in Kolhapur, Maharashtra operates on a synchronized production model designed for dimensional accuracy, rapid cycle times, and minimal polymer waste.
            </p>
          </div>

          {/* 6 Process Stages Detailed Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {MANUFACTURING_STEPS.map((step) => (
              <div
                key={step.step}
                className="bg-[#F8FAFC] rounded-lg p-5 sm:p-6 border border-[#DCE3E9] flex flex-col justify-between hover:border-[#D71920] transition-colors group shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-red-50 text-[#D71920]">
                      Phase 0{step.step}
                    </span>
                    <div className="w-10 h-10 rounded-full bg-white border border-[#DCE3E9] flex items-center justify-center shadow-xs">
                      {getStepIcon(step.step)}
                    </div>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#10243A] group-hover:text-[#D71920] transition-colors">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#5E6B78] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Equipment & Tooling Focus */}
        <section className="py-10 sm:py-16 border-b border-[#DCE3E9]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D71920]">
                Tooling & Machinery
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#10243A] tracking-tight">
                High-Performance Forming Lines
              </h2>
              <p className="text-xs sm:text-sm text-[#5E6B78] leading-relaxed">
                We utilize automated positive-pressure and vacuum thermoforming lines configured with quartz or ceramic multi-zone heating banks. This ensures uniform temperature distribution across thin-gauge food trays as well as thick-gauge industrial dunnage trays.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 p-3 sm:p-0 rounded-lg bg-[#F8FAFC] sm:bg-transparent border border-[#DCE3E9] sm:border-0">
                  <Wrench className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#10243A]">Custom Aluminum Tooling</h3>
                    <p className="text-xs text-[#5E6B78] mt-0.5">CNC-machined aluminum molds with conformal vacuum channels for sharp rib definition and rapid cooling.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 sm:p-0 rounded-lg bg-[#F8FAFC] sm:bg-transparent border border-[#DCE3E9] sm:border-0">
                  <Scissors className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#10243A]">Hydraulic Die-Cutting & Punching</h3>
                    <p className="text-xs text-[#5E6B78] mt-0.5">Automated post-forming trim presses providing smooth, burr-free edges and accurate perimeter stacking lugs.</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 sm:p-0 rounded-lg bg-[#F8FAFC] sm:bg-transparent border border-[#DCE3E9] sm:border-0">
                  <RefreshCw className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-[#10243A]">Sustainable Regrind & Recycling</h3>
                    <p className="text-xs text-[#5E6B78] mt-0.5">Clean edge-trim scrap is granulating and re-introduced in non-food co-extrusion layers, minimizing ecological footprint.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-lg overflow-hidden border border-[#DCE3E9] shadow-xs">
                <img
                  src="/images/forming-lines-tooling.jpg"
                  alt="Precision CNC-machined aluminum thermoforming mold inside automated forming machinery"
                  className="w-full h-60 sm:h-80 lg:h-96 object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 5. CTA Banner */}
      <CtaBanner
        title="Discuss Your Custom Tooling Specifications"
        description="Share CAD drawings or sample physical parts with our Kolhapur manufacturing engineering team."
        buttonText="Request a Quote"
        onButtonClick={() => onRequestQuote()}
        variant="navy"
      />
    </div>
  );
};
