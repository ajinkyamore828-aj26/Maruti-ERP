import React from 'react';
import { ArrowRight } from 'lucide-react';

interface CtaBannerProps {
  title?: string;
  description?: string;
  buttonText?: string;
  onButtonClick: () => void;
  variant?: 'blue' | 'navy';
}

export const CtaBanner: React.FC<CtaBannerProps> = ({
  title = 'Looking for the Right Packaging Solution?',
  description = 'Share your product requirements with our team to discuss specifications, quantities and pricing.',
  buttonText = 'Request a Quote',
  onButtonClick,
  variant = 'navy',
}) => {
  const isNavy = variant === 'navy';

  return (
    <section className={`py-12 sm:py-16 ${isNavy ? 'bg-[#0A2540]' : 'bg-[#0B356D]'} text-white border-t-2 border-[#D71920]`}>
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
          <div className="text-center md:text-left max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {title}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-300 leading-relaxed">
              {description}
            </p>
          </div>
          <div className="shrink-0 w-full md:w-auto">
            <button
              type="button"
              onClick={onButtonClick}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 sm:py-3 rounded text-sm font-semibold text-white bg-[#D71920] hover:bg-[#B9141A] transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-[#D71920] focus:ring-offset-2 focus:ring-offset-[#0A2540]"
            >
              <span>{buttonText}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
