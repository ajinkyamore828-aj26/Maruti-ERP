import React, { useState } from 'react';
import { Breadcrumbs } from '../components/corporate/Breadcrumbs';
import { COMPANY_CONFIG } from '../data/company';
import { MapPin, Phone, Mail, Clock, CheckCircle2, AlertCircle, Loader2, ArrowRight } from 'lucide-react';

interface ContactPageProps {
  onRequestQuote: (productName?: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ onRequestQuote }) => {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState<{
    referenceNumber: string;
    message: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!companyName.trim()) {
      setErrorMessage('Please enter your company or organization name.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setErrorMessage('Please provide a valid business email address.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 8) {
      setErrorMessage('Please enter a valid telephone number.');
      return;
    }
    if (!message.trim() || message.trim().length < 5) {
      setErrorMessage('Please enter a brief message describing your requirements.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/public/enquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: fullName.trim(),
          company_name: companyName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          message: message.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit enquiry');
      }

      setSuccessData({
        referenceNumber: data.reference_number || 'ENQ-2026-LOGGED',
        message: data.message,
      });

      setFullName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while transmitting your enquiry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Hero Banner */}
      <section className="relative bg-[#10243A] text-white py-14 sm:py-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/facility-exterior.jpg"
            alt="Maruti Polymers Kolhapur Plant"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#10243A] via-[#10243A]/90 to-[#10243A]/75" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
            Contact Us
          </h1>
          <p className="mt-2 text-sm sm:text-base lg:text-lg text-slate-300">
            We're here to help with your packaging needs.
          </p>
        </div>
      </section>

      {/* 2. Breadcrumbs & Two-Column Layout */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
        <Breadcrumbs items={[{ label: 'Contact Us' }]} />

        <section className="py-10 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14">
            {/* Left Column: Get in Touch & Map (span 5) */}
            <div className="lg:col-span-5 space-y-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#10243A] tracking-tight">
                  Get in Touch
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#5E6B78]">
                  Reach our manufacturing sales and commercial estimation desk directly.
                </p>
              </div>

              {/* Contact Details List */}
              <div className="space-y-3.5 sm:space-y-4 text-xs sm:text-sm">
                <div className="flex items-start gap-3.5 p-3.5 sm:p-4 rounded-lg bg-[#F8FAFC] border border-[#DCE3E9]">
                  <MapPin className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-[#10243A]">Facility Address</h3>
                    <p className="text-[#5E6B78] mt-1 leading-relaxed">
                      {COMPANY_CONFIG.address.street}, {COMPANY_CONFIG.address.industrialArea},<br />
                      {COMPANY_CONFIG.address.city}, {COMPANY_CONFIG.address.state} {COMPANY_CONFIG.address.pincode}, India
                    </p>
                    <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded mt-1.5 inline-block border border-amber-200">
                      MIDC Industrial Area • Kolhapur
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 sm:p-4 rounded-lg bg-[#F8FAFC] border border-[#DCE3E9]">
                  <Phone className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-[#10243A]">Phone Support</h3>
                    <a
                      href={`tel:${COMPANY_CONFIG.contact.phone.replace(/\s+/g, '')}`}
                      className="text-[#D71920] font-semibold hover:underline block mt-0.5"
                    >
                      {COMPANY_CONFIG.contact.phoneDisplay}
                    </a>
                    <p className="text-[11px] text-[#5E6B78] mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Working Hours: {COMPANY_CONFIG.contact.workingHours}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 p-3.5 sm:p-4 rounded-lg bg-[#F8FAFC] border border-[#DCE3E9]">
                  <Mail className="w-5 h-5 text-[#D71920] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-bold text-[#10243A]">Direct Email</h3>
                    <a
                      href={`mailto:${COMPANY_CONFIG.contact.email}`}
                      className="text-[#D71920] font-semibold hover:underline block mt-0.5"
                    >
                      {COMPANY_CONFIG.contact.email}
                    </a>
                    <p className="text-[11px] text-[#5E6B78] mt-1">
                      Commercial proposals transmitted within 24 business hours.
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive SVG Location Map of Kolhapur */}
              <div className="rounded-lg overflow-hidden border border-[#DCE3E9] shadow-xs bg-slate-100 relative">
                <div className="p-3 bg-white border-b border-[#DCE3E9] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#D71920]" />
                    <span className="font-bold text-[#10243A]">Kolhapur, Maharashtra</span>
                  </div>
                  <span className="text-[11px] text-[#5E6B78]">MIDC Industrial Zone</span>
                </div>

                <div className="relative h-48 sm:h-60 bg-[#E2E8F0] overflow-hidden flex items-center justify-center">
                  {/* Clean SVG Vector Map of Kolhapur Industrial Hub */}
                  <svg
                    viewBox="0 0 500 300"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full object-cover"
                  >
                    {/* Background Land */}
                    <rect width="500" height="300" fill="#E8EEF5" />

                    {/* Panchganga River representation */}
                    <path
                      d="M0 70 Q 150 90 260 50 T 500 80"
                      stroke="#B8D5E5"
                      strokeWidth="16"
                      strokeLinecap="round"
                      fill="none"
                    />

                    {/* Major Highways & Roads (Pune-Bangalore NH48 & MIDC Arteries) */}
                    <path d="M70 0 L 230 300" stroke="#CBD5E1" strokeWidth="6" />
                    <path d="M220 300 L 480 20" stroke="#CBD5E1" strokeWidth="5" />
                    <path d="M0 180 L 500 160" stroke="#CBD5E1" strokeWidth="4" />
                    <path d="M120 120 L 380 260" stroke="#CBD5E1" strokeWidth="3" />
                    <path d="M180 80 L 320 220" stroke="#CBD5E1" strokeWidth="3" />

                    {/* Industrial Plots Grids */}
                    <rect x="230" y="110" width="130" height="90" rx="4" fill="#D5E0EB" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="240" y="130" fill="#64748B" fontSize="10" fontWeight="bold">SHIROLI MIDC</text>

                    <rect x="180" y="210" width="140" height="70" rx="4" fill="#D5E0EB" stroke="#94A3B8" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="190" y="230" fill="#64748B" fontSize="10" fontWeight="bold">GOKUL SHIRGAON</text>

                    {/* Target Location Marker for Maruti Polymers */}
                    <g transform="translate(295, 145)">
                      <circle cx="0" cy="0" r="16" fill="#D71920" fillOpacity="0.2" />
                      <circle cx="0" cy="0" r="6" fill="#D71920" />
                      {/* Callout box */}
                      <rect x="-65" y="-48" width="130" height="34" rx="4" fill="#0A2540" />
                      <polygon points="-5,-14 5,-14 0,-9" fill="#0A2540" />
                      <text x="0" y="-32" fill="#FFFFFF" fontSize="10" fontWeight="bold" textAnchor="middle">Maruti Polymers</text>
                      <text x="0" y="-20" fill="#93C5FD" fontSize="8" textAnchor="middle">Kolhapur Facility</text>
                    </g>
                  </svg>

                  {/* Zoom controls indicator matching reference */}
                  <div className="absolute right-3 bottom-3 flex flex-col bg-white rounded border border-[#DCE3E9] shadow-sm text-xs font-bold text-[#5E6B78] overflow-hidden">
                    <span className="w-6 h-6 flex items-center justify-center hover:bg-slate-100 cursor-pointer">+</span>
                    <span className="w-6 h-6 flex items-center justify-center hover:bg-slate-100 cursor-pointer border-t border-[#DCE3E9]">-</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Business Enquiry Form & RFQ Action (span 7) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Enquiry Card */}
              <div className="bg-white rounded-lg border border-[#DCE3E9] p-5 sm:p-8 shadow-xs">
                <div className="mb-6">
                  <h2 className="text-xl font-bold text-[#10243A]">
                    Business Enquiry
                  </h2>
                  <p className="mt-1 text-xs text-[#5E6B78]">
                    Send us your general questions or wholesale supply requirements.
                  </p>
                </div>

                {successData ? (
                  <div className="py-8 text-center space-y-4">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
                      <CheckCircle2 className="w-7 h-7" />
                    </div>
                    <h3 className="text-base font-bold text-[#10243A]">Enquiry Transmitted Successfully</h3>
                    <p className="text-xs text-[#5E6B78] max-w-sm mx-auto leading-relaxed">
                      {successData.message}
                    </p>
                    <div className="p-3 bg-[#F4F6F8] rounded max-w-xs mx-auto border border-[#DCE3E9]">
                      <span className="text-[10px] uppercase text-[#5E6B78] block">Tracking Code</span>
                      <span className="font-mono font-bold text-[#D71920] text-xs">{successData.referenceNumber}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSuccessData(null)}
                      className="px-5 py-2.5 bg-[#D71920] text-white rounded text-xs font-semibold hover:bg-[#B9141A] transition-all"
                    >
                      Send Another Message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {errorMessage && (
                      <div className="flex items-center gap-2 p-3 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md">
                        <AlertCircle className="w-4 h-4 shrink-0" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold text-[#10243A] mb-1">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full px-3.5 py-2.5 rounded border border-[#DCE3E9] text-sm sm:text-xs text-[#10243A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#10243A] mb-1">
                        Company Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Enter your company name"
                        className="w-full px-3.5 py-2.5 rounded border border-[#DCE3E9] text-sm sm:text-xs text-[#10243A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#10243A] mb-1">
                          Business Email <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email"
                          className="w-full px-3.5 py-2.5 rounded border border-[#DCE3E9] text-sm sm:text-xs text-[#10243A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#10243A] mb-1">
                          Phone Number <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="Enter your phone number"
                          className="w-full px-3.5 py-2.5 rounded border border-[#DCE3E9] text-sm sm:text-xs text-[#10243A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#10243A] mb-1">
                        Message <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="How can we help you?"
                        className="w-full px-3.5 py-2.5 rounded border border-[#DCE3E9] text-sm sm:text-xs text-[#10243A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none resize-none"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-3.5 sm:py-3 rounded bg-[#D71920] text-white text-xs sm:text-sm font-semibold hover:bg-[#B9141A] transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-70"
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Transmitting Enquiry...</span>
                          </>
                        ) : (
                          <span>Submit Enquiry</span>
                        )}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Request for Quotation Card below Enquiry form */}
              <div className="bg-[#F8FAFC] rounded-lg border border-[#DCE3E9] p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                <div>
                  <h3 className="text-sm font-bold text-[#10243A]">
                    Request for Quotation
                  </h3>
                  <p className="text-xs text-[#5E6B78] mt-1">
                    Share product details, quantity and any specific requirements.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRequestQuote()}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D71920] hover:text-[#B9141A] transition-colors shrink-0"
                >
                  <span>Fill out the RFQ form</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
