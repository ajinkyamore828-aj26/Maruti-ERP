import { Router } from 'express';
import { db, runTransaction } from '../db/connection.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// In-memory rate limiting map (IP -> last timestamp)
const rateLimitMap = new Map<string, number>();

// Comprehensive public products catalogue data
const PUBLIC_CATALOGUE = [
  {
    id: 'prod-shrikhand-100ml',
    slug: '100ml-plastic-shrikhand-container',
    name: '100ml Plastic Shrikhand Container',
    category: 'Dairy Packaging Containers',
    categorySlug: 'dairy-packaging',
    shortDescription: 'Precision-molded 100ml food-grade thermoformed plastic container designed for shrikhand, amrakhand, and dairy sweets.',
    fullDescription: 'Engineered from certified food-grade polypropylene (PP) and high-impact polystyrene (HIPS), our 100ml Plastic Shrikhand Container offers exceptional moisture barrier properties, high rim rigidity, and reliable compatibility with automated rotary filling and heat-sealing machinery. Designed specifically for dairy cooperatives, processing units, and sweet manufacturers across Maharashtra and India.',
    primaryImage: '/images/prod-shrikhand-100ml.jpg',
    galleryImages: [
      '/images/prod-shrikhand-100ml.jpg',
      '/images/prod-shrikhand-500gm.jpg',
      '/images/cat-dairy.jpg',
    ],
    keyBenefits: [
      '100% Virgin Food-Grade certified polymers (BPA-free)',
      'Airtight snap-fit lid and heat-sealable foil rim compatibility',
      'High vertical stacking strength for refrigerated transport crates',
      'Smooth outer surface suitable for dry-offset printing or labels',
    ],
    specs: {
      material: 'Food-Grade PP / HIPS',
      application: 'Dairy & Sweets Packaging',
      availableSizes: '100ml (Standard 70mm top diameter)',
      colorOptions: 'Opaque White / Milky Translucent',
      finish: 'Hygienic Glossy / Matte Rim',
      thicknessRange: '0.35 mm to 0.48 mm',
      tempResistance: '-10°C to +85°C (Chilled Cold Chain Safe)',
      certifications: 'Complies with Food Grade packaging standards (IS 10146 / IS 10148)',
    },
    customizationDetails: [
      'Custom embossed brand logo or dairy emblem on container base',
      'Precision foil-heat seal rim dimensions for automatic FFS lines',
      'Snap-on transparent or opaque white over-caps available',
      'Multi-color dry-offset printing and shrink sleeve labeling',
    ],
    moqInfo: 'Standard minimum order starts from 25,000 pcs. Bulk recurring dairy contract pricing available.',
    leadTime: '7-10 business days for standard dispatch; expedited dispatch for recurring orders.',
    featured: true,
  },
  {
    id: 'prod-curd-100gm',
    slug: '100gm-curd-dahi-packing-container',
    name: '100gm Curd (Dahi) Packing Container',
    category: 'Dairy Packaging Containers',
    categorySlug: 'dairy-packaging',
    shortDescription: 'Single-serve 100gm thermoformed curd (dahi) cup with heat-sealable foil flange, engineered for dairy plants.',
    fullDescription: 'Manufactured with strict optical hygiene and dimensional precision, this 100gm curd container features reinforced structural sidewall ribs for high top-load strength during vertical stacking and transit. Compatible with high-speed automated Form-Fill-Seal (FFS) and rotary cup filling machines.',
    primaryImage: '/images/prod-curd-100gm.jpg',
    galleryImages: [
      '/images/prod-curd-100gm.jpg',
      '/images/prod-curd-150gm.jpg',
      '/images/prod-curd-200gm.jpg',
    ],
    keyBenefits: [
      'Optimized wall thickness preventing collapse during capping',
      'Leak-proof aluminum foil heat-seal flange',
      'Zero taste and odor migration into fresh fermented curd',
      'Nestable design minimizing warehouse storage space',
    ],
    specs: {
      material: 'Food-Grade Virgin Polypropylene (PP) / HIPS',
      application: 'Curd, Dahi, Yogurt & Fermented Milk',
      availableSizes: '100gm capacity (approx 105ml overflow)',
      colorOptions: 'Pure Dairy White / Semi-Translucent',
      finish: 'Hygienic Satin Finish',
      thicknessRange: '0.35 mm to 0.45 mm',
      tempResistance: '0°C to +75°C (Refrigerated Dairy Chain)',
      certifications: 'Food Contact Safe Polymers',
    },
    customizationDetails: [
      'Flat heat-seal foil flange dimensioned for standard dairy dies',
      'Custom wall ribbing patterns for enhanced mechanical stiffness',
      'Offset printing with brand artwork and nutritional facts',
    ],
    moqInfo: '25,000 units for standard white cups.',
    leadTime: '5-7 business days for repeat runs.',
    featured: false,
  },
  {
    id: 'prod-curd-150gm',
    slug: '150gm-curd-dahi-packing-container',
    name: '150gm Curd (Dahi) Packing Container',
    category: 'Dairy Packaging Containers',
    categorySlug: 'dairy-packaging',
    shortDescription: 'Popular 150gm portion curd tub featuring leak-proof sealability and high impact resistance for dairy retail distribution.',
    fullDescription: 'Specifically dimensioned for mid-size retail curd and set-yogurt packaging. Our 150gm container provides clean stackability, zero taste transfer, and reliable heat-seal peelability with printed aluminum foil lids.',
    primaryImage: '/images/prod-curd-150gm.jpg',
    galleryImages: [
      '/images/prod-curd-150gm.jpg',
      '/images/prod-curd-200gm.jpg',
      '/images/cat-dairy.jpg',
    ],
    keyBenefits: [
      'Ideal portion size for modern trade and retail dairy sales',
      'Precision top curl preventing foil tearing during peeling',
      'High rigidity under cold storage refrigeration conditions',
      'Uniform thermoformed wall thickness across base and radius',
    ],
    specs: {
      material: 'Food-Grade PP / HIPS',
      application: 'Fresh Curd & Set Yogurt',
      availableSizes: '150gm portion size',
      colorOptions: 'Opaque White / Natural Translucent',
      finish: 'Smooth Hygienic Finish',
      thicknessRange: '0.40 mm to 0.50 mm',
      tempResistance: '0°C to +80°C',
      certifications: '100% Virgin Food-Safe Material',
    },
    customizationDetails: [
      'Heat-seal foil flange or snap-lid collar',
      'In-mold labeling or high-resolution dry offset printing',
      'Custom bottom cavity embossing with batch code areas',
    ],
    moqInfo: '25,000 pcs for standard orders.',
    leadTime: '5-7 business days.',
    featured: false,
  },
  {
    id: 'prod-curd-200gm',
    slug: '200gm-curd-dahi-packing-container',
    name: '200gm Curd (Dahi) Packing Container',
    category: 'Dairy Packaging Containers',
    categorySlug: 'dairy-packaging',
    shortDescription: 'Standard commercial 200gm curd container widely utilized by regional and national dairy brands for daily retail supply.',
    fullDescription: 'Engineered for high-volume automated dairy filling operations, our 200gm curd container combines high wall-thickness uniformity with a rigid lip profile. Resists deformation under stacking in refrigerated transport crates, ensuring fresh delivery to supermarket shelves and retail counters.',
    primaryImage: '/images/prod-curd-200gm.jpg',
    galleryImages: [
      '/images/prod-curd-200gm.jpg',
      '/images/prod-curd-100gm.jpg',
      '/images/prod-shrikhand-500gm.jpg',
    ],
    keyBenefits: [
      'Most widely used dairy retail size across Maharashtra & Western India',
      'High compression strength withstands multi-tier crate stacking',
      'Standard 80mm / 95mm rim diameter fits all standard dairy sealing lines',
      '100% recyclable food-grade polypropylene',
    ],
    specs: {
      material: 'Food-Grade Polypropylene (PP)',
      application: 'Commercial Dairy & Curd Packaging',
      availableSizes: '200gm (Standard 80mm / 95mm rim)',
      colorOptions: 'Milk White / Semi-Translucent',
      finish: 'Glossy Body with Sealing Lip',
      thicknessRange: '0.40 mm to 0.55 mm',
      tempResistance: '0°C to +85°C',
      certifications: 'Certified Food Grade Virgin Polymer',
    },
    customizationDetails: [
      'Matching clear snap-on plastic lids for re-closing after peel',
      'Custom brand color tinting or corporate white',
      'Dry offset printing up to 6 colors',
    ],
    moqInfo: '20,000 units for standard white runs; contractual volume pricing available.',
    leadTime: '5-7 business days.',
    featured: true,
  },
  {
    id: 'prod-food-400gm',
    slug: '400gm-plastic-food-packing-container',
    name: '400gm Plastic Food Packing Container',
    category: 'Food Packaging Containers',
    categorySlug: 'food-packaging',
    shortDescription: 'Versatile 400gm thermoformed food container suitable for dairy solids, paneer, sweets, gravies, and takeaway food items.',
    fullDescription: 'Molded from durable food-safe polymers with secure snap-fit lid options. Offers excellent clarity or clean white opacity, high mechanical rigidity, and resistance to oils and food acids. Widely utilized for paneer packaging, regional mithai, and cloud-kitchen takeout packaging.',
    primaryImage: '/images/prod-food-400gm.jpg',
    galleryImages: [
      '/images/prod-food-400gm.jpg',
      '/images/prod-white-food-container.jpg',
      '/images/cat-food-containers.jpg',
    ],
    keyBenefits: [
      'Rigid snap-lock rim prevents accidental opening and liquid spillage',
      'Oil, ghee, and moisture barrier properties',
      'Microwave reheat safe and freezer cold-storage stable',
      'Nestable stacking lugs for rapid denesting on packing lines',
    ],
    specs: {
      material: 'Food-Grade PP / PET',
      application: 'Multi-Purpose Food & Dairy Packaging',
      availableSizes: '400gm / 400ml overflow',
      colorOptions: 'Clear Transparent / Opaque White',
      finish: 'High-Clarity Gloss / Smooth Matte',
      thicknessRange: '0.45 mm to 0.65 mm',
      tempResistance: '-10°C to +100°C (Hot-fill and microwave safe)',
      certifications: 'Food Contact Safe',
    },
    customizationDetails: [
      'Divided 2-compartment base options',
      'Airtight snap lid with leak-guard perimeter lip',
      'Embossed company logo on container base or lid',
    ],
    moqInfo: '15,000 pcs for standard production runs.',
    leadTime: '7-10 business days.',
    featured: true,
  },
  {
    id: 'prod-shrikhand-500gm',
    slug: '500gm-shrikhand-container',
    name: '500gm Shrikhand Container',
    category: 'Dairy Packaging Containers',
    categorySlug: 'dairy-packaging',
    shortDescription: 'Large 500gm family-pack thermoformed container with tight-fit lid designed for shrikhand, amrakhand, and bulk dairy desserts.',
    fullDescription: 'Designed for high-viscosity dairy delicacies, this 500gm container features a wide mouth for easy filling and scooping, paired with an airtight snap-on lid that prevents weeping, contamination, and moisture loss in cold storage. A staple packaging solution for festival and daily dairy retail sales.',
    primaryImage: '/images/prod-shrikhand-500gm.jpg',
    galleryImages: [
      '/images/prod-shrikhand-500gm.jpg',
      '/images/prod-shrikhand-100ml.jpg',
      '/images/cat-dairy.jpg',
    ],
    keyBenefits: [
      'Family-pack 500gm size with wide scoop opening',
      'Double-seal airtight snap-fit lid prevents leakages',
      'Heavy-wall structure prevents tub warping under chilled storage',
      'Smooth printable surface for multi-color brand artwork',
    ],
    specs: {
      material: 'Food-Grade PP / HIPS',
      application: 'Shrikhand, Amrakhand & Dairy Sweets',
      availableSizes: '500gm (Standard 118mm diameter)',
      colorOptions: 'Pure White / Light Cream',
      finish: 'High Gloss Dairy Finish',
      thicknessRange: '0.50 mm to 0.70 mm',
      tempResistance: '-15°C to +85°C',
      certifications: 'Food Contact Safe Virgin Polymer',
    },
    customizationDetails: [
      'Tamper-evident tear-tab lid option',
      'Custom brand name embossing on lid surface',
      'High-speed dry offset printing up to 6 colors',
    ],
    moqInfo: '15,000 pcs for standard white tub and lid sets.',
    leadTime: '7-10 business days.',
    featured: true,
  },
  {
    id: 'prod-white-food-container',
    slug: 'white-plastic-food-packing-container',
    name: 'White Plastic Food Packing Container',
    category: 'Food Packaging Containers',
    categorySlug: 'food-packaging',
    shortDescription: 'Heavy-duty opaque white thermoformed plastic container for institutional catering, sweets, namkeen, and bulk food packaging.',
    fullDescription: 'Manufactured using certified virgin white polymers, this container provides maximum UV and light protection for light-sensitive food items while delivering a clean, sterile presentation. Features reinforced corners, structural stacking ridges, and airtight snap-lock lids.',
    primaryImage: '/images/prod-white-food-container.jpg',
    galleryImages: [
      '/images/prod-white-food-container.jpg',
      '/images/prod-food-400gm.jpg',
      '/images/cat-food-containers.jpg',
    ],
    keyBenefits: [
      'Opaque white barrier protects sensitive foods from light degradation',
      'Durable thermoformed structure resistant to impacts and drops',
      'Airtight lid locks in freshness and aroma',
      'Reusable and 100% recyclable polypropylene',
    ],
    specs: {
      material: '100% Virgin White Food-Grade PP',
      application: 'Sweets, Bakery, Catering & Takeaway Foods',
      availableSizes: '250gm, 500gm, 750gm, 1000gm configurations',
      colorOptions: 'Pure Clinical White',
      finish: 'Uniform Satin Matte',
      thicknessRange: '0.50 mm to 0.80 mm',
      tempResistance: '-20°C to +110°C (Hot-fill and freezer safe)',
      certifications: 'Complies with Indian Food Contact Regulations',
    },
    customizationDetails: [
      'Custom depth and cavity dimensions according to customer order',
      'Matching opaque white or transparent snap lids',
      'Prominent brand embossing on lid or sidewalls',
    ],
    moqInfo: '10,000 sets for custom sizes; off-the-shelf standard sizes from 5,000 sets.',
    leadTime: '7-10 business days.',
    featured: true,
  },
  {
    id: 'prod-lassi-container',
    slug: 'lassi-packing-container',
    name: 'Lassi Packing Container',
    category: 'Dairy Packaging Containers',
    categorySlug: 'dairy-packaging',
    shortDescription: 'Conical thermoformed plastic lassi cup/glass designed for automated dairy filling, liquid dispensing, and heat-seal foil capping.',
    fullDescription: 'Engineered with high vertical crush resistance and a precise top curl rim, this lassi container ensures leak-proof foil sealing on high-speed rotary packaging lines. Ideal for traditional sweet lassi, spiced buttermilk (chaas), and flavored milk drinks sold through retail dairy channels.',
    primaryImage: '/images/prod-lassi-container.jpg',
    galleryImages: [
      '/images/prod-lassi-container.jpg',
      '/images/prod-curd-200gm.jpg',
      '/images/cat-dairy.jpg',
    ],
    keyBenefits: [
      'Fluted grip ribs prevent slipping in chilled condensation environments',
      'Flat continuous heat-seal flange prevents liquid weeping and leaks',
      'Tapered stackable design maximizes transport container payload',
      'Hygienic virgin polymer ensures zero off-flavor or smell in milk drinks',
    ],
    specs: {
      material: 'Food-Grade PP / HIPS',
      application: 'Lassi, Chaas, Buttermilk & Dairy Beverages',
      availableSizes: '200ml / 250ml / 300ml glasses',
      colorOptions: 'Milky Translucent / Opaque White',
      finish: 'Smooth Glossy Inner, Ribbed Exterior',
      thicknessRange: '0.35 mm to 0.48 mm',
      tempResistance: '0°C to +80°C',
      certifications: 'Food Contact Safe',
    },
    customizationDetails: [
      'Top rim diameter matched to standard automatic foil sealing dies',
      'Multi-color rotary offset printing with custom dairy branding',
      'Optional thermoformed dome lids with straw-hole punch',
    ],
    moqInfo: '25,000 units for standard production batches.',
    leadTime: '5-7 business days.',
    featured: false,
  },
  {
    id: 'prod-clear-food-tray',
    slug: 'clear-plastic-food-packing-tray',
    name: 'Clear Plastic Food Packing Tray',
    category: 'Food Packaging Trays',
    categorySlug: 'food-trays',
    shortDescription: 'High-transparency rectangular thermoformed plastic tray providing 360-degree product visibility for fresh food, sweets, and snacks.',
    fullDescription: 'Formed from ultra-clear food-grade APET / PET polymers, our clear food packaging tray delivers optical clarity comparable to glass with superior shatter resistance. Designed with perimeter rigidity to withstand shrink-wrapping and modified atmosphere packaging (MAP).',
    primaryImage: '/images/prod-clear-food-tray.jpg',
    galleryImages: [
      '/images/prod-clear-food-tray.jpg',
      '/images/prod-biscuit-tray.jpg',
      '/images/cat-food-trays.jpg',
    ],
    keyBenefits: [
      'Crystal-clear transparency maximizes product shelf visibility and sales',
      'Rigid perimeter flange resists bending during heat-sealing and wrap',
      'Anti-fog and moisture resistant formulation',
      'Certified 100% recyclable PET polymer',
    ],
    specs: {
      material: 'Virgin Food-Grade APET / PET',
      application: 'Fresh Cut Produce, Mithai, Dry Fruits & Confectionery',
      availableSizes: 'Multiple rectangular footprints (150x100mm to 250x180mm)',
      colorOptions: 'Crystal Clear Transparent',
      finish: 'High-Gloss Anti-Fog',
      thicknessRange: '0.30 mm to 0.60 mm',
      tempResistance: '-20°C to +60°C',
      certifications: 'Food Contact Approved APET',
    },
    customizationDetails: [
      'Internal cavity dividers for multi-item assortments (2 to 4 compartments)',
      'Heat-sealable top flange for peelable barrier film lidding',
      'Embossed recycling marks and brand identification',
    ],
    moqInfo: '15,000 pcs for custom thermoformed runs.',
    leadTime: '7-10 business days.',
    featured: true,
  },
  {
    id: 'prod-biscuit-tray',
    slug: 'biscuit-packing-tray',
    name: 'Biscuit Packing Tray',
    category: 'Bakery & Confectionery Trays',
    categorySlug: 'bakery-trays',
    shortDescription: 'Multi-cavity thermoformed plastic insert tray designed to cradle biscuits, cookies, and rusks, preventing transit breakage in flow-wrap packs.',
    fullDescription: 'Engineered specifically for automated biscuit manufacturing and flow-wrap packing lines. Features corrugated sidewalls, precision pocket separation, and high de-nesting efficiency to prevent line jamming during high-speed packing.',
    primaryImage: '/images/prod-biscuit-tray.jpg',
    galleryImages: [
      '/images/prod-biscuit-tray.jpg',
      '/images/prod-cake-cupcake-tray.jpg',
      '/images/cat-bakery.jpg',
    ],
    keyBenefits: [
      'Prevents biscuit cracking, edge chipping, and transit breakage',
      'Precision de-nesting lugs ensure smooth high-speed automated feeding',
      'Corrugated cavity ribs add structural strength with minimal plastic weight',
      'Compliant with automated horizontal flow-wrapping machinery',
    ],
    specs: {
      material: 'Food-Grade PVC / HIPS / PET',
      application: 'Biscuits, Cookies, Rusks, Wafers & Crackers',
      availableSizes: 'Single-row, 2-row, 3-row, and family pack geometries',
      colorOptions: 'Transparent Clear / Milky White / Golden Brown',
      finish: 'Anti-Static Satin Finish',
      thicknessRange: '0.20 mm to 0.40 mm',
      tempResistance: '0°C to +65°C',
      certifications: 'Certified Food Grade Material',
    },
    customizationDetails: [
      'Cavity contour tailored precisely to biscuit profile (round, square, oval)',
      'Stacker de-nesting lugs calibrated for automated drop chutes',
      'Bespoke row length and partition dividers',
    ],
    moqInfo: '30,000 pcs for high-volume automated lines.',
    leadTime: '7-12 business days.',
    featured: false,
  },
  {
    id: 'prod-cake-cupcake-tray',
    slug: 'cake-cupcake-tray',
    name: 'Cake & Cupcake Tray',
    category: 'Bakery & Confectionery Trays',
    categorySlug: 'bakery-trays',
    shortDescription: 'Precision cavity thermoformed tray and dome base engineered to securely position cupcakes, muffins, and portioned pastries during transit.',
    fullDescription: 'Designed with individual contoured fluted cavities that hold cupcakes and muffins firmly in place without disturbing delicate frosting, sprinkles, or toppings. Available in 2-cavity, 4-cavity, 6-cavity, and 12-cavity formats for retail bakery distribution.',
    primaryImage: '/images/prod-cake-cupcake-tray.jpg',
    galleryImages: [
      '/images/prod-cake-cupcake-tray.jpg',
      '/images/prod-clear-food-tray.jpg',
      '/images/cat-bakery.jpg',
    ],
    keyBenefits: [
      'Individual cupcake cups keep delicate frosting and icing intact',
      'Finger-recess cutouts allow easy, smudge-free pastry removal by customer',
      'High-clarity dome showcases artisanal bakery decoration',
      'Secure perimeter snap closures prevent opening in transit',
    ],
    specs: {
      material: 'High-Clarity Food-Grade PET',
      application: 'Cupcakes, Muffins, Brownies, Cream Rolls & Mini Cakes',
      availableSizes: '2-cavity, 4-cavity, 6-cavity, 12-cavity configurations',
      colorOptions: 'Crystal Clear Transparent / Gloss Black Base',
      finish: 'Ultra-Gloss Optical Finish',
      thicknessRange: '0.35 mm to 0.55 mm',
      tempResistance: '-15°C to +60°C',
      certifications: 'Food Contact Safe',
    },
    customizationDetails: [
      'Integrated hinged dome lid or separate two-piece container',
      'Custom cup diameter matching customer baking cups (50mm to 70mm)',
      'Custom embossed bakery logo on top dome',
    ],
    moqInfo: '15,000 pcs for standard cavity configurations.',
    leadTime: '7-10 business days.',
    featured: false,
  },
  {
    id: 'prod-industrial-packing-tray',
    slug: 'industrial-packing-tray',
    name: 'Industrial Packing Tray',
    category: 'Industrial Packaging Trays',
    categorySlug: 'industrial-trays',
    shortDescription: 'Heavy-duty partitioned thermoformed dunnage tray for precision engineering components, gears, bearings, and hardware assembly.',
    fullDescription: 'Custom-thermoformed from thick-gauge high impact polymers (HIPS, HDPE, ABS). Engineered to fit inside standard industrial totes or corrugated cartons, preventing part-to-part contact, metal scratching, and transit damage across industrial supply chains.',
    primaryImage: '/images/prod-industrial-packing-tray.jpg',
    galleryImages: [
      '/images/prod-industrial-packing-tray.jpg',
      '/images/cat-industrial-trays.jpg',
      '/images/ind-automotive.jpg',
    ],
    keyBenefits: [
      'Prevents metal-to-metal collision, denting, and surface scratching',
      'Oil, lubricant, and industrial solvent resistant polymer formulation',
      'Stackable and nestable design for returnable multi-trip logistics',
      'Custom pockets engineered directly from customer 3D CAD step files',
    ],
    specs: {
      material: 'HIPS / Heavy-Duty HDPE / Conductive ABS',
      application: 'Automotive Parts, Machined Gears, Bearings & Hardware',
      availableSizes: 'Standard 400x300mm, 600x400mm & Bespoke crate dimensions',
      colorOptions: 'Industrial Black / Charcoal Grey / Blue',
      finish: 'Textured Scratch-Resistant / Anti-Static',
      thicknessRange: '1.0 mm to 3.5 mm (Thick Gauge)',
      tempResistance: '-25°C to +85°C',
      certifications: 'Industrial Grade Heavy Polymer',
    },
    customizationDetails: [
      '3D CAD-engineered pocket cavities designed for robotic pick-and-place',
      'Perimeter interlock lugs for stable multi-layer crate stacking',
      'Drainage holes for residual washing fluids and anti-rust oils',
    ],
    moqInfo: '1,000 to 5,000 pcs per tooling project.',
    leadTime: 'Tooling: 10-14 days; Batch production: 7 business days.',
    featured: true,
  },
];

// GET /api/public/products - Filtered product catalogue
router.get('/products', (req, res) => {
  try {
    const { search, category, material, application } = req.query;
    let results = [...PUBLIC_CATALOGUE];

    if (search && typeof search === 'string' && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      results = results.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.specs.material.toLowerCase().includes(q)
      );
    }

    if (category && category !== 'All Categories' && category !== 'all') {
      const cat = String(category).toLowerCase();
      results = results.filter(p =>
        p.category.toLowerCase() === cat ||
        p.categorySlug.toLowerCase() === cat ||
        p.category.toLowerCase().includes(cat)
      );
    }

    if (material && material !== 'All Materials' && material !== 'all') {
      const mat = String(material).toLowerCase();
      results = results.filter(p =>
        p.specs.material.toLowerCase().includes(mat)
      );
    }

    if (application && application !== 'All Applications' && application !== 'all') {
      const app = String(application).toLowerCase();
      results = results.filter(p =>
        p.specs.application.toLowerCase().includes(app)
      );
    }

    return res.json({
      total: results.length,
      products: results,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve product catalogue: ' + err.message });
  }
});

// GET /api/public/products/:identifier - Retrieve product by slug or ID
router.get('/products/:identifier', (req, res) => {
  try {
    const { identifier } = req.params;
    const product = PUBLIC_CATALOGUE.find(
      p => p.id === identifier || p.slug.toLowerCase() === identifier.toLowerCase()
    );

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Related products in same category or adjacent
    const related = PUBLIC_CATALOGUE
      .filter(p => p.id !== product.id && (p.categorySlug === product.categorySlug || p.featured))
      .slice(0, 3)
      .map(p => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        primaryImage: p.primaryImage,
      }));

    return res.json({
      product,
      relatedProducts: related,
    });
  } catch (err: any) {
    return res.status(500).json({ error: 'Failed to retrieve product: ' + err.message });
  }
});

// POST /api/public/enquiry - General Contact Form Submission
router.post('/enquiry', (req, res) => {
  try {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const lastRequest = rateLimitMap.get(ip) || 0;

    // 2-second rate limit to prevent spam bot flooding
    if (now - lastRequest < 2000) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment before resubmitting.' });
    }
    rateLimitMap.set(ip, now);

    const { full_name, company_name, email, phone, message } = req.body;

    // Strict validation
    if (!full_name || typeof full_name !== 'string' || full_name.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your valid full name.' });
    }
    if (!company_name || typeof company_name !== 'string' || company_name.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your company or organization name.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please provide a valid business email address.' });
    }
    if (!phone || typeof phone !== 'string' || phone.replace(/\D/g, '').length < 8) {
      return res.status(400).json({ error: 'Please enter a valid telephone or mobile number.' });
    }
    if (!message || typeof message !== 'string' || message.trim().length < 5) {
      return res.status(400).json({ error: 'Please provide a brief message describing your enquiry.' });
    }

    const countRow: any = db.prepare('SELECT COUNT(*) as cnt FROM public_enquiries').get();
    const enquiry_number = `ENQ-2026-${String(countRow.cnt + 101).padStart(3, '0')}`;
    const id = `ENQ-${uuidv4().substring(0, 8).toUpperCase()}`;

    runTransaction(() => {
      db.prepare(`
        INSERT INTO public_enquiries (
          id, enquiry_type, full_name, company_name, email, phone, product_name, message, ip_address, status
        ) VALUES (?, 'General Enquiry', ?, ?, ?, ?, 'General Inquiry', ?, ?, 'New')
      `).run(
        id,
        full_name.trim(),
        company_name.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        message.trim(),
        ip
      );
    });

    console.log(`[Sales Alert] New Corporate Enquiry recorded: ${enquiry_number} from ${full_name} (${company_name}) - Email: ${email}`);

    return res.status(201).json({
      success: true,
      enquiry_id: id,
      reference_number: enquiry_number,
      message: 'Thank you for reaching out to Maruti Polymers. Our commercial team in Kolhapur has received your enquiry and will respond within 24 business hours.',
    });
  } catch (err: any) {
    console.error('Error handling enquiry:', err);
    return res.status(500).json({ error: 'Internal server error while saving enquiry. Please contact us directly at info@marutipolymers.in' });
  }
});

// POST /api/public/rfq - Request for Quotation (RFQ) Submission
router.post('/rfq', (req, res) => {
  try {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const lastRequest = rateLimitMap.get(ip) || 0;

    if (now - lastRequest < 2000) {
      return res.status(429).json({ error: 'Too many requests. Please wait a moment before resubmitting.' });
    }
    rateLimitMap.set(ip, now);

    const {
      full_name,
      company_name,
      email,
      phone,
      product_name,
      estimated_quantity,
      additional_requirements,
      attachment_name,
    } = req.body;

    if (!full_name || typeof full_name !== 'string' || full_name.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' });
    }
    if (!company_name || typeof company_name !== 'string' || company_name.trim().length < 2) {
      return res.status(400).json({ error: 'Please enter your company name.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Please provide a valid business email address.' });
    }
    if (!phone || typeof phone !== 'string' || phone.replace(/\D/g, '').length < 8) {
      return res.status(400).json({ error: 'Please enter a valid telephone number.' });
    }
    if (!estimated_quantity || typeof estimated_quantity !== 'string' || estimated_quantity === '') {
      return res.status(400).json({ error: 'Please select an estimated quantity range.' });
    }

    const countRow: any = db.prepare('SELECT COUNT(*) as cnt FROM public_enquiries').get();
    const rfq_number = `RFQ-2026-${String(countRow.cnt + 501).padStart(3, '0')}`;
    const id = `RFQ-${uuidv4().substring(0, 8).toUpperCase()}`;

    runTransaction(() => {
      db.prepare(`
        INSERT INTO public_enquiries (
          id, enquiry_type, full_name, company_name, email, phone, product_name, estimated_quantity, message, attachment_name, ip_address, status
        ) VALUES (?, 'Quotation Request', ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New')
      `).run(
        id,
        full_name.trim(),
        company_name.trim(),
        email.trim().toLowerCase(),
        phone.trim(),
        (product_name || 'Custom Packaging Requirement').trim(),
        estimated_quantity.trim(),
        (additional_requirements || '').trim(),
        (attachment_name || null),
        ip
      );
    });

    console.log(`[Sales Alert] New RFQ Received: ${rfq_number} for [${product_name || 'Custom Packaging'}] - Qty: ${estimated_quantity} - Client: ${company_name} (${full_name})`);

    return res.status(201).json({
      success: true,
      rfq_id: id,
      reference_number: rfq_number,
      message: 'Your Request for Quotation has been registered. A technical estimation engineer will review your specifications and contact you shortly with commercial terms.',
    });
  } catch (err: any) {
    console.error('Error handling RFQ submission:', err);
    return res.status(500).json({ error: 'Internal server error while processing quotation request.' });
  }
});

// GET /api/public/enquiries - List enquiries (for administrative verification)
router.get('/enquiries', (req, res) => {
  try {
    const list = db.prepare('SELECT * FROM public_enquiries ORDER BY created_at DESC LIMIT 50').all();
    return res.json(list);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
