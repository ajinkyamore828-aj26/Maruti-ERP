import React, { useState, useEffect, useRef } from 'react';
import { X, UploadCloud, CheckCircle2, AlertCircle, FileText, Loader2 } from 'lucide-react';
import { PRODUCTS_CATALOGUE } from '../../data/catalogue';

interface RfqModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedProduct?: string;
}

export const RfqModal: React.FC<RfqModalProps> = ({
  isOpen,
  onClose,
  preselectedProduct = '',
}) => {
  const [productName, setProductName] = useState(preselectedProduct);
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [quantity, setQuantity] = useState('');
  const [requirements, setRequirements] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState<{
    referenceNumber: string;
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (preselectedProduct) {
      setProductName(preselectedProduct);
    }
  }, [preselectedProduct]);

  // Lock body scroll and handle Escape key
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          handleClose();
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
  }, [isOpen]);

  const currentProduct = PRODUCTS_CATALOGUE.find(
    (p) => p.name === productName || p.slug === productName
  );
  const matchedVariants = currentProduct?.variants || (
    productName.toLowerCase().includes('curd') || productName.toLowerCase().includes('dahi')
      ? PRODUCTS_CATALOGUE.find((p) => p.id === 'prod-curd-100gm')?.variants
      : productName.toLowerCase().includes('shrikhand')
      ? PRODUCTS_CATALOGUE.find((p) => p.id === 'prod-shrikhand-100ml')?.variants
      : productName.toLowerCase().includes('food')
      ? PRODUCTS_CATALOGUE.find((p) => p.id === 'prod-food-400gm')?.variants
      : null
  );

  const handleClose = () => {
    setErrorMessage('');
    setSuccessData(null);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setErrorMessage('Attached file exceeds 10MB limit. Please upload a smaller file.');
        return;
      }
      const allowedExts = ['.pdf', '.png', '.jpg', '.jpeg'];
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!allowedExts.includes(ext)) {
        setErrorMessage('Invalid file format. Only PDF, PNG, and JPG files are supported.');
        return;
      }
      setSelectedFile(file);
      setErrorMessage('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Field validations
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
      setErrorMessage('Please enter a valid telephone or mobile number.');
      return;
    }
    if (!quantity) {
      setErrorMessage('Please select an estimated quantity range.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/public/rfq', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          full_name: fullName.trim(),
          company_name: companyName.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          product_name: productName.trim() || 'General Custom Packaging',
          estimated_quantity: quantity,
          additional_requirements: requirements.trim(),
          attachment_name: selectedFile ? selectedFile.name : null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit RFQ');
      }

      setSuccessData({
        referenceNumber: data.reference_number || 'RFQ-2026-SUBMITTED',
        message: data.message,
      });

      // Clear form inputs
      setFullName('');
      setCompanyName('');
      setEmail('');
      setPhone('');
      setQuantity('');
      setRequirements('');
      setSelectedFile(null);
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while transmitting your request.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 bg-[#0B1928]/70 backdrop-blur-xs animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        ref={modalRef}
        data-lenis-prevent
        className="relative w-full sm:max-w-xl bg-white rounded-t-2xl sm:rounded-xl shadow-2xl border-t-4 sm:border-t-4 border-[#D71920] sm:border-x sm:border-b sm:border-[#DCE3E9] overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[90vh] animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between p-4 sm:p-6 pb-3 sm:pb-4 border-b border-[#E9EFF4] bg-white shrink-0">
          <div>
            <h2 id="rfq-modal-title" className="text-lg sm:text-xl font-bold text-[#10243A]">
              Request a Quote
            </h2>
            <p className="text-xs text-[#5E6B78] mt-0.5">
              Tell us about your requirements and we'll get back to you with a quote.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="text-slate-400 hover:text-[#0F172A] p-1.5 rounded-md hover:bg-[#F8FAFC] transition-colors focus:outline-none focus:ring-2 focus:ring-[#D71920]"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-sm flex-1">
          {successData ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[#0F172A]">Quotation Request Received</h3>
              <p className="text-xs text-[#475569] max-w-md mx-auto leading-relaxed">
                {successData.message}
              </p>
              <div className="p-3 bg-red-50 rounded-md max-w-xs mx-auto border border-red-200">
                <span className="text-[11px] uppercase tracking-wider text-[#475569] block">Reference Number</span>
                <span className="font-mono font-bold text-[#D71920] text-sm">{successData.referenceNumber}</span>
              </div>
              <p className="text-[11px] text-[#475569]">
                A confirmation has been logged with Maruti Polymers Commercial Engineering team (Kolhapur).
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="mt-4 px-6 py-2.5 bg-[#D71920] text-white rounded font-medium text-xs hover:bg-[#B9141A] transition-all shadow-sm"
              >
                Close Window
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

              {/* Product with Size / Capacity Options */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-[#10243A]">
                    Product
                  </label>
                  {productName && (
                    <button
                      type="button"
                      onClick={() => setProductName('')}
                      className="text-[11px] text-[#D71920] hover:underline"
                    >
                      Clear selection
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <select
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none bg-white cursor-pointer"
                  >
                    <option value="">-- Select Product from Manufactured Catalogue --</option>
                    <optgroup label="Dairy Packaging Containers">
                      <option value="100ml Plastic Shrikhand Container">100ml Plastic Shrikhand Container</option>
                      <option value="500gm Shrikhand Container">500gm Shrikhand Container</option>
                      <option value="100gm Curd (Dahi) Packing Container">100gm Curd (Dahi) Packing Container</option>
                      <option value="150gm Curd (Dahi) Packing Container">150gm Curd (Dahi) Packing Container</option>
                      <option value="200gm Curd (Dahi) Packing Container">200gm Curd (Dahi) Packing Container</option>
                      <option value="Lassi Packing Container">Lassi Packing Container</option>
                    </optgroup>
                    <optgroup label="Food Packaging Containers">
                      <option value="400gm Plastic Food Packing Container">400gm Plastic Food Packing Container</option>
                      <option value="White Plastic Food Packing Container">White Plastic Food Packing Container</option>
                    </optgroup>
                    <optgroup label="Bakery & Food Trays">
                      <option value="Clear Plastic Food Packing Tray">Clear Plastic Food Packing Tray</option>
                      <option value="Biscuit Packing Tray">Biscuit Packing Tray</option>
                      <option value="Cake & Cupcake Tray">Cake & Cupcake Tray</option>
                    </optgroup>
                    <optgroup label="Industrial Packaging">
                      <option value="Industrial Packing Tray">Industrial Packing Tray</option>
                    </optgroup>
                  </select>

                  {/* Quick Capacity / Size Pills for same product categories */}
                  {matchedVariants && matchedVariants.length > 1 && (
                    <div className="p-2.5 bg-[#F4F6F8] rounded-md border border-[#DCE3E9] flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#5E6B78]">
                        Choose Size Option:
                      </span>
                      {matchedVariants.map((v) => {
                        const isSelected = productName === v.name || productName.includes(v.capacity);
                        return (
                          <button
                            key={v.slug}
                            type="button"
                            onClick={() => setProductName(v.name)}
                            className={`px-2.5 py-1 rounded text-xs font-bold transition-all border ${
                              isSelected
                                ? 'bg-[#D71920] text-white border-[#D71920] shadow-xs'
                                : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-[#D71920] hover:bg-red-50/50'
                            }`}
                          >
                            {v.capacity}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Full Name & Company Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Full Name <span className="text-[#D71920]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-3.5 py-2.5 rounded border border-[#E2E8F0] text-sm sm:text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Company Name <span className="text-[#D71920]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Enter your company name"
                    className="w-full px-3.5 py-2.5 rounded border border-[#E2E8F0] text-sm sm:text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none"
                  />
                </div>
              </div>

              {/* Business Email & Phone Number */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Business Email <span className="text-[#D71920]">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full px-3.5 py-2.5 rounded border border-[#E2E8F0] text-sm sm:text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                    Phone Number <span className="text-[#D71920]">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    className="w-full px-3.5 py-2.5 rounded border border-[#E2E8F0] text-sm sm:text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none"
                  />
                </div>
              </div>

              {/* Estimated Quantity */}
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Estimated Quantity <span className="text-[#D71920]">*</span>
                </label>
                <select
                  required
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded border border-[#E2E8F0] text-xs text-[#0F172A] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none bg-white"
                >
                  <option value="">Select quantity range</option>
                  <option value="5,000 - 10,000 pcs">5,000 - 10,000 pcs</option>
                  <option value="10,000 - 50,000 pcs">10,000 - 50,000 pcs</option>
                  <option value="50,000 - 100,000 pcs">50,000 - 100,000 pcs</option>
                  <option value="100,000+ pcs">100,000+ pcs (Enterprise Contract)</option>
                  <option value="Custom Prototype / Pilot Run">Custom Prototype / Pilot Run</option>
                </select>
              </div>

              {/* Additional Requirements */}
              <div>
                <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                  Additional Requirements
                </label>
                <textarea
                  rows={3}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Share any special requirements, dimensions, material preferences etc."
                  className="w-full px-3.5 py-2.5 rounded border border-[#E2E8F0] text-xs text-[#0F172A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none resize-none"
                />
              </div>

              {/* Attach File (optional) */}
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf,.png,.jpg,.jpeg"
                  className="hidden"
                />

                {selectedFile ? (
                  <div className="flex items-center justify-between p-3 rounded border border-[#D71920] bg-red-50/50">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <FileText className="w-4 h-4 text-[#D71920] shrink-0" />
                      <span className="text-xs font-medium text-[#0F172A] truncate">
                        {selectedFile.name}
                      </span>
                      <span className="text-[10px] text-[#475569] shrink-0">
                        ({(selectedFile.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full p-4 rounded border border-dashed border-[#E2E8F0] hover:border-[#D71920] bg-[#F8FAFC] hover:bg-red-50/20 transition-all flex items-center gap-3.5 text-left group"
                  >
                    <div className="w-9 h-9 rounded bg-white shadow-sm border border-[#E2E8F0] flex items-center justify-center text-[#0B356D] shrink-0 group-hover:border-[#D71920] group-hover:text-[#D71920]">
                      <UploadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-[#0F172A]">
                        Attach File (optional)
                      </div>
                      <div className="text-[11px] text-[#475569]">
                        Upload drawing, specification or reference file (Only PDF, PNG, JPG. Max 10MB)
                      </div>
                    </div>
                  </button>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex-1 sm:flex-initial px-5 py-3 sm:py-2.5 rounded border border-[#E2E8F0] text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC] transition-colors text-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 sm:py-2.5 rounded bg-[#D71920] text-white text-xs font-semibold hover:bg-[#B9141A] transition-all shadow-xs disabled:opacity-70 text-center"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Transmitting...</span>
                    </>
                  ) : (
                    <span>Submit Request</span>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
