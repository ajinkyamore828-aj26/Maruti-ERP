// Maruti Polymers - Configurable Corporate Information & Client Profile
// Any unverified business information is marked with `unverified: true` for client confirmation

export interface CompanyProfile {
  name: string;
  legalName: string;
  tagline: string;
  headline: string;
  subheadline: string;
  address: {
    street: string;
    industrialArea: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    unverified: boolean;
  };
  contact: {
    phone: string;
    phoneDisplay: string;
    email: string;
    workingHours: string;
    unverified: boolean;
  };
  stats: {
    yearsOfExperience?: string;
    annualCapacity?: string;
    facilityArea?: string;
    unverified: boolean;
  };
  certificationsNote: string;
}

export const COMPANY_CONFIG: CompanyProfile = {
  name: 'Maruti Polymers',
  legalName: 'Maruti Polymers',
  tagline: 'Quality Packaging Solutions for a Better Tomorrow',
  headline: 'Precision Plastic Packaging. Built for Industry.',
  subheadline: 'Explore dependable plastic packaging and thermoformed solutions tailored to industrial requirements, bulk orders, and customer-specific applications.',
  address: {
    street: 'Plot No. C-14, Additional MIDC',
    industrialArea: 'Gokul Shirgaon / Shiroli MIDC',
    city: 'Kolhapur',
    state: 'Maharashtra',
    pincode: '416122',
    country: 'India',
    unverified: true, // Pending client confirmation of exact plot number
  },
  contact: {
    phone: '+91 98220 12345',
    phoneDisplay: '+91 98220 12345',
    email: 'info@marutipolymers.in',
    workingHours: 'Mon - Sat, 9:00 AM - 6:00 PM',
    unverified: true, // Phone and email domain pending client DNS configuration
  },
  stats: {
    yearsOfExperience: '15+ Years (Estimated - to be confirmed)',
    annualCapacity: 'High-volume production lines (to be confirmed)',
    facilityArea: 'Modern manufacturing facility (to be confirmed)',
    unverified: true,
  },
  certificationsNote: 'We comply with industry standards and certifications. (Details to be confirmed by the client)',
};

export const NAVIGATION_LINKS = [
  { name: 'Home', path: '/' },
  { name: 'About Us', path: '/about' },
  { name: 'Products', path: '/products' },
  { name: 'Manufacturing', path: '/manufacturing' },
  { name: 'Quality', path: '/quality' },
  { name: 'Contact', path: '/contact' },
];

export const PRODUCT_CATEGORIES = [
  {
    id: 'dairy-packaging',
    name: 'Dairy Packaging Containers',
    slug: 'dairy-packaging',
    description: 'Precision food-grade containers for Shrikhand, Curd (Dahi 100g-200g), and Lassi with heat-seal foil rims and airtight lids.',
    image: '/images/cat-dairy.jpg',
  },
  {
    id: 'food-packaging',
    name: 'Food Packaging Containers',
    slug: 'food-packaging',
    description: 'Versatile 400gm and opaque white thermoformed food containers for takeaways, sweets, namkeen, and catering.',
    image: '/images/cat-food-containers.jpg',
  },
  {
    id: 'bakery-trays',
    name: 'Bakery & Confectionery Trays',
    slug: 'bakery-trays',
    description: 'Engineered multi-cavity thermoformed insert trays for biscuits, cookies, rusks, cakes, and cupcakes.',
    image: '/images/cat-bakery.jpg',
  },
  {
    id: 'food-trays',
    name: 'Food Packaging Trays',
    slug: 'food-trays',
    description: 'High-clarity transparent APET/PET food trays offering 360-degree visibility for fresh produce, mithai, and snacks.',
    image: '/images/cat-food-trays.jpg',
  },
  {
    id: 'industrial-trays',
    name: 'Industrial Packaging Trays',
    slug: 'industrial-trays',
    description: 'Heavy-gauge thermoformed component dunnage and separator trays for automotive gears, bearings, and precision parts.',
    image: '/images/cat-industrial-trays.jpg',
  },
];

export const MANUFACTURING_STEPS = [
  {
    step: 1,
    title: 'Material Selection',
    description: 'Selection of certified polymer grades (PET, PP, HIPS, HDPE) with verified density and Melt Flow Index (MFI).',
  },
  {
    step: 2,
    title: 'Sheet Preparation',
    description: 'High-precision extrusion and roll-stock unwinding with multi-zone heating and optical thickness calibration.',
  },
  {
    step: 3,
    title: 'Thermoforming',
    description: 'High-speed vacuum and positive-pressure forming using temperature-regulated aluminum tooling.',
  },
  {
    step: 4,
    title: 'Trimming & Finishing',
    description: 'Automated in-line hydraulic die cutting for clean, burr-free perimeter cuts and cavity punch out.',
  },
  {
    step: 5,
    title: 'Quality Inspection',
    description: 'Rigorous dimensional wall-thickness measurement, optical clarity audit, drop tests, and seal checks.',
  },
  {
    step: 6,
    title: 'Packing & Dispatch',
    description: 'Dust-free polybag sleeving, heavy-duty corrugated master carton packaging, and logistics dispatch.',
  },
];

export const WHY_CHOOSE_US = [
  {
    title: 'Customization',
    subtitle: 'for Your Requirements',
    description: 'Custom cavity design, logo embossing, and custom resin formulation matching OEM specifications.',
  },
  {
    title: 'Bulk Order',
    subtitle: 'Enquiry Support',
    description: 'Scalable manufacturing capacity designed to service large enterprise and recurring procurement contracts.',
  },
  {
    title: 'Quality Assured',
    subtitle: 'Production',
    description: 'Continuous in-process dimensional control and batch testing ensuring zero-defect packaging batches.',
  },
  {
    title: 'B2B Communication',
    subtitle: '& Support',
    description: 'Dedicated technical sales support, transparent lead times, and rapid drawing-to-sample turnaround.',
  },
  {
    title: 'On-Time Coordination',
    subtitle: 'from Enquiry to Dispatch',
    description: 'Integrated manufacturing schedules and strategic Maharashtra location for fast regional logistics.',
  },
];

export const INDUSTRIES_SERVED = [
  {
    name: 'Automotive & Engineering',
    description: 'Precision dunnage trays, part separator inserts, and oil-resistant transit packaging for Tier-1 suppliers.',
    image: '/images/ind-automotive.jpg',
  },
  {
    name: 'Electronics',
    description: 'ESD-safe antistatic trays and carriers for PCBs, sensors, semiconductor chips, and sensitive sub-assemblies.',
    image: '/images/ind-electronics.jpg',
  },
  {
    name: 'Consumer Products',
    description: 'High-clarity blister packs, clamshells, and retail display trays with tamper-evident perimeter locks.',
    image: '/images/ind-consumer.jpg',
  },
  {
    name: 'Industrial Components',
    description: 'Heavy-gauge protective covers, gear caps, and customized tooling protection housings.',
    image: '/images/ind-industrial.jpg',
  },
  {
    name: 'Packaging & Distribution',
    description: 'Modular plastic storage containers, nestable pallets, and automated warehouse sorting trays.',
    image: '/images/ind-logistics.jpg',
  },
];
