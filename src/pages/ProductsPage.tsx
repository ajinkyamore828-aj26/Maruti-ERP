import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/corporate/Breadcrumbs';
import { PRODUCTS_CATALOGUE, ProductItem } from '../data/catalogue';
import {
  Search,
  RotateCcw,
  ArrowRight,
  PackageX,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface ProductsPageProps {
  onRequestQuote: (productName?: string) => void;
}

export const ProductsPage: React.FC<ProductsPageProps> = ({ onRequestQuote }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'All Categories';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedCapacity, setSelectedCapacity] = useState('All Capacities');
  const [selectedMaterial, setSelectedMaterial] = useState('All Materials');
  const [selectedApplication, setSelectedApplication] = useState('All Applications');
  const [mobileFiltersExpanded, setMobileFiltersExpanded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Sync category param if URL changes
  useEffect(() => {
    if (categoryParam && categoryParam !== selectedCategory) {
      setSelectedCategory(categoryParam);
    }
  }, [categoryParam]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory !== 'All Categories') count++;
    if (selectedCapacity !== 'All Capacities') count++;
    if (selectedMaterial !== 'All Materials') count++;
    if (selectedApplication !== 'All Applications') count++;
    return count;
  }, [selectedCategory, selectedCapacity, selectedMaterial, selectedApplication]);

  const categories = useMemo(() => {
    const set = new Set(PRODUCTS_CATALOGUE.map((p) => p.category));
    return ['All Categories', ...Array.from(set)];
  }, []);

  const capacities = useMemo(() => {
    return [
      'All Capacities',
      '100ml',
      '100gm',
      '150gm',
      '200gm',
      '400gm',
      '500gm',
      'White Standard',
      'Multi-Cavity',
      '6-Cavity Dome',
      'Standard Tray',
      'Heavy Grid',
    ];
  }, []);

  const materials = useMemo(() => {
    return ['All Materials', 'PET', 'PP', 'HIPS', 'HDPE', 'ABS'];
  }, []);

  const applications = useMemo(() => {
    const set = new Set(PRODUCTS_CATALOGUE.map((p) => p.specs.application));
    return ['All Applications', ...Array.from(set)];
  }, []);

  const filteredProducts = useMemo(() => {
    return PRODUCTS_CATALOGUE.filter((product) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = product.name.toLowerCase().includes(q);
        const matchesCat = product.category.toLowerCase().includes(q);
        const matchesDesc = product.shortDescription.toLowerCase().includes(q);
        const matchesMat = product.specs.material.toLowerCase().includes(q);
        const matchesCap = product.capacity.toLowerCase().includes(q);
        if (!matchesName && !matchesCat && !matchesDesc && !matchesMat && !matchesCap) {
          return false;
        }
      }

      // 2. Category Filter
      if (selectedCategory !== 'All Categories') {
        if (product.category.toLowerCase() !== selectedCategory.toLowerCase()) {
          return false;
        }
      }

      // 3. Capacity / Size Filter
      if (selectedCapacity !== 'All Capacities') {
        const matchesDirectCap = product.capacity.toLowerCase() === selectedCapacity.toLowerCase();
        const matchesNameCap = product.name.toLowerCase().includes(selectedCapacity.toLowerCase());
        const matchesVariantCap = product.variants?.some(
          (v) => v.capacity.toLowerCase() === selectedCapacity.toLowerCase()
        );
        if (!matchesDirectCap && !matchesNameCap && !matchesVariantCap) {
          return false;
        }
      }

      // 4. Material Filter
      if (selectedMaterial !== 'All Materials') {
        if (!product.specs.material.toLowerCase().includes(selectedMaterial.toLowerCase())) {
          return false;
        }
      }

      // 5. Application Filter
      if (selectedApplication !== 'All Applications') {
        if (product.specs.application.toLowerCase() !== selectedApplication.toLowerCase()) {
          return false;
        }
      }

      return true;
    });
  }, [searchQuery, selectedCategory, selectedCapacity, selectedMaterial, selectedApplication]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredProducts, currentPage]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All Categories');
    setSelectedCapacity('All Capacities');
    setSelectedMaterial('All Materials');
    setSelectedApplication('All Applications');
    setCurrentPage(1);
    setSearchParams({});
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCat = e.target.value;
    setSelectedCategory(newCat);
    setCurrentPage(1);
    if (newCat !== 'All Categories') {
      setSearchParams({ category: newCat });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* 1. Header & Title Section */}
      <section className="bg-white border-b border-[#DCE3E9] pt-10 pb-6">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#10243A] tracking-tight">
            Products
          </h1>
          <p className="mt-2 text-sm text-[#5E6B78]">
            Explore our range of high-quality plastic packaging and thermoformed solutions.
          </p>

          <div className="mt-4">
            <Breadcrumbs items={[{ label: 'Products' }]} />
          </div>
        </div>
      </section>

      {/* 2. Filter Bar */}
      <section className="bg-[#F8FAFC] border-b border-[#DCE3E9] py-4 lg:py-5 relative lg:sticky lg:top-20 z-20 shadow-2xs">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
            {/* Search Input Row with Mobile Filter Toggle */}
            <div className="flex items-center gap-2 w-full lg:w-72 shrink-0">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search products..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#DCE3E9] text-xs text-[#10243A] placeholder-[#94A3B8] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none bg-white"
                />
              </div>

              {/* Mobile Filter Toggle Button */}
              <button
                type="button"
                onClick={() => setMobileFiltersExpanded(!mobileFiltersExpanded)}
                className={`lg:hidden flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border text-xs font-semibold transition-colors shrink-0 ${
                  activeFilterCount > 0 || mobileFiltersExpanded
                    ? 'border-[#D71920] bg-red-50 text-[#D71920]'
                    : 'border-[#DCE3E9] bg-white text-[#10243A]'
                }`}
                aria-expanded={mobileFiltersExpanded}
                aria-label="Toggle product filters"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-[#D71920] text-white text-[10px] flex items-center justify-center font-bold">
                    {activeFilterCount}
                  </span>
                )}
                {mobileFiltersExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>

            {/* Dropdown Filters (Always visible on lg, Collapsible on mobile) */}
            <div className={`${mobileFiltersExpanded ? 'grid' : 'hidden lg:grid'} grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 w-full flex-1 animate-in fade-in duration-150`}>
              {/* Category */}
              <select
                value={selectedCategory}
                onChange={handleCategoryChange}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE3E9] text-xs text-[#10243A] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none bg-white cursor-pointer"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {/* Capacity / Size Option */}
              <select
                value={selectedCapacity}
                onChange={(e) => {
                  setSelectedCapacity(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE3E9] text-xs text-[#10243A] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none bg-white cursor-pointer"
              >
                {capacities.map((cap) => (
                  <option key={cap} value={cap}>
                    {cap === 'All Capacities' ? 'All Sizes / Capacities' : `Size: ${cap}`}
                  </option>
                ))}
              </select>

              {/* Material */}
              <select
                value={selectedMaterial}
                onChange={(e) => {
                  setSelectedMaterial(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE3E9] text-xs text-[#10243A] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none bg-white cursor-pointer"
              >
                {materials.map((mat) => (
                  <option key={mat} value={mat}>
                    {mat}
                  </option>
                ))}
              </select>

              {/* Application */}
              <select
                value={selectedApplication}
                onChange={(e) => {
                  setSelectedApplication(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-3 py-2.5 rounded-lg border border-[#DCE3E9] text-xs text-[#10243A] focus:border-[#D71920] focus:ring-1 focus:ring-[#D71920] focus:outline-none bg-white cursor-pointer"
              >
                {applications.map((app) => (
                  <option key={app} value={app}>
                    {app}
                  </option>
                ))}
              </select>
            </div>

            {/* Reset Button */}
            {(activeFilterCount > 0 || searchQuery || mobileFiltersExpanded) && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#DCE3E9] bg-white text-xs font-semibold text-[#5E6B78] hover:text-[#10243A] hover:bg-slate-50 transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 3. Product Catalogue Grid */}
      <section className="py-12 bg-white flex-1">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16 px-4 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-full bg-[#F4F6F8] flex items-center justify-center mx-auto text-[#5E6B78] mb-4 border border-[#DCE3E9]">
                <PackageX className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-[#10243A]">No matching products found</h3>
              <p className="text-xs text-[#5E6B78] mt-1.5 leading-relaxed">
                We could not find any products matching your specific filter criteria. You can reset filters or contact our engineering team for custom thermoforming.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 inline-flex items-center gap-1.5 px-5 py-2 rounded bg-[#D71920] text-white text-xs font-semibold hover:bg-[#B9141A] transition-all"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6 text-xs text-[#5E6B78]">
                <span>
                  Showing <strong className="text-[#10243A]">{filteredProducts.length}</strong> industrial packaging items
                </span>
                <span>Page {currentPage} of {totalPages}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 lg:gap-8">
                {paginatedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-lg border border-[#DCE3E9] overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col group"
                  >
                    {/* Product Photo */}
                    <Link
                      to={`/products/${product.slug}`}
                      className="block h-56 overflow-hidden bg-slate-100 relative"
                    >
                      <img
                        src={product.primaryImage}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>

                    {/* Product Card Details */}
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <h2 className="text-base font-bold text-[#10243A] group-hover:text-[#D71920] transition-colors leading-snug">
                          <Link to={`/products/${product.slug}`}>
                            {product.name}
                          </Link>
                        </h2>
                        <span className="inline-block mt-1 text-xs text-[#D71920] font-medium">
                          {product.category}
                        </span>
                        <p className="mt-2 text-xs text-[#5E6B78] line-clamp-2 leading-relaxed">
                          {product.shortDescription}
                        </p>
                      </div>

                      {/* Size / Capacity Options Selector */}
                      {product.variants && product.variants.length > 1 && (
                        <div className="mt-3 pt-2.5 border-t border-[#F1F5F9]">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#5E6B78]">
                              Sizes:
                            </span>
                            {product.variants.map((variant) => {
                              const isCurrent = variant.slug === product.slug;
                              return (
                                <Link
                                  key={variant.slug}
                                  to={`/products/${variant.slug}`}
                                  title={`Switch to ${variant.name}`}
                                  className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-all border ${
                                    isCurrent
                                      ? 'bg-[#D71920] text-white border-[#D71920] shadow-xs'
                                      : 'bg-[#F4F6F8] text-[#10243A] border-[#DCE3E9] hover:border-[#D71920] hover:text-[#D71920] hover:bg-white'
                                  }`}
                                >
                                  {variant.capacity}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 pt-3.5 border-t border-[#F1F5F9] flex items-center justify-between">
                        <Link
                          to={`/products/${product.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D71920] hover:text-[#B9141A] transition-colors"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => onRequestQuote(product.name)}
                          className="text-xs text-[#5E6B78] hover:text-[#10243A] font-semibold transition-colors"
                        >
                          Enquire
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* 4. Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 pt-6 border-t border-[#DCE3E9] flex items-center justify-between sm:justify-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                    className="flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#DCE3E9] text-xs font-semibold text-slate-700 hover:text-[#10243A] disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50 transition-colors"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span className="hidden xs:inline">Prev</span>
                  </button>

                  <span className="sm:hidden text-xs text-[#5E6B78] font-medium">
                    Page <strong className="text-[#10243A]">{currentPage}</strong> of {totalPages}
                  </span>

                  <div className="hidden sm:flex items-center gap-1.5">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`w-9 h-9 rounded-lg text-xs font-semibold transition-colors ${
                          currentPage === page
                            ? 'bg-[#D71920] text-white shadow-xs'
                            : 'border border-[#DCE3E9] text-[#10243A] hover:bg-slate-50'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                    className="flex items-center gap-1 px-3.5 py-2 rounded-lg border border-[#DCE3E9] text-xs font-semibold text-slate-700 hover:text-[#10243A] disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-50 transition-colors"
                    aria-label="Next page"
                  >
                    <span className="hidden xs:inline">Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};
