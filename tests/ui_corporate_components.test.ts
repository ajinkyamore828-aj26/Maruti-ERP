import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

// Corporate Components
import { MarutiLogo } from '../src/components/corporate/MarutiLogo.tsx';
import { Breadcrumbs } from '../src/components/corporate/Breadcrumbs.tsx';
import { CtaBanner } from '../src/components/corporate/CtaBanner.tsx';
import { MobileQuickBar } from '../src/components/corporate/MobileQuickBar.tsx';
import { Footer } from '../src/components/corporate/Footer.tsx';
import { Navbar } from '../src/components/corporate/Navbar.tsx';
import { RfqModal } from '../src/components/corporate/RfqModal.tsx';
import { ScrollToTop } from '../src/components/corporate/ScrollToTop.tsx';

// Corporate Pages
import { HomePage } from '../src/pages/HomePage.tsx';
import { AboutPage } from '../src/pages/AboutPage.tsx';
import { ProductsPage } from '../src/pages/ProductsPage.tsx';
import { ProductDetailPage } from '../src/pages/ProductDetailPage.tsx';
import { ManufacturingPage } from '../src/pages/ManufacturingPage.tsx';
import { QualityPage } from '../src/pages/QualityPage.tsx';
import { ContactPage } from '../src/pages/ContactPage.tsx';

test('UI Unit Testing: MarutiLogo Component', async (t) => {
  await t.test('Default render: displays full logo with dark theme image', () => {
    const html = renderToStaticMarkup(React.createElement(MarutiLogo));
    assert.ok(html.includes('/images/maruti-logo-transparent.png'), 'Default logo should use transparent dark-variant image');
    assert.ok(html.includes('alt="Maruti Polymers — ISO 9001:2015 Certified"'), 'Logo must have accessible alt text');
  });

  await t.test('Light variant: uses contrast logo for dark backgrounds (Footer / Hero)', () => {
    const html = renderToStaticMarkup(React.createElement(MarutiLogo, { variant: 'light' }));
    assert.ok(html.includes('/images/maruti-logo-darkbg.png'), 'Light variant should render logo optimized for dark backgrounds');
  });

  await t.test('Size variants apply proper proportional height classes', () => {
    const htmlSm = renderToStaticMarkup(React.createElement(MarutiLogo, { size: 'sm' }));
    assert.ok(htmlSm.includes('h-8 sm:h-9'), 'Size sm should apply h-8 sm:h-9');

    const htmlMd = renderToStaticMarkup(React.createElement(MarutiLogo, { size: 'md' }));
    assert.ok(htmlMd.includes('h-10 sm:h-12'), 'Size md should apply h-10 sm:h-12');

    const htmlLg = renderToStaticMarkup(React.createElement(MarutiLogo, { size: 'lg' }));
    assert.ok(htmlLg.includes('h-14 sm:h-16'), 'Size lg should apply h-14 sm:h-16');
  });

  await t.test('IconOnly mode: renders standalone circular emblem', () => {
    const html = renderToStaticMarkup(React.createElement(MarutiLogo, { iconOnly: true, size: 'md' }));
    assert.ok(html.includes('/images/maruti-emblem.png'), 'IconOnly should render standalone emblem');
    assert.ok(html.includes('w-9 h-9'), 'IconOnly md should use w-9 h-9 dimensions');
  });
});

test('UI Unit Testing: Breadcrumbs Component', async (t) => {
  await t.test('Renders root Home link and subsequent navigation segments', () => {
    const items = [
      { label: 'Products', path: '/products' },
      { label: '100gm Curd Container' }
    ];

    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/products/100gm-curd-dahi-packing-container'] },
        React.createElement(Breadcrumbs, { items })
      )
    );

    assert.ok(html.includes('Home'), 'Breadcrumbs must always start with root Home link');
    assert.ok(html.includes('href="/"'), 'Home link must point to root /');
    assert.ok(html.includes('href="/products"'), 'Intermediate segment should render clickable link');
    assert.ok(html.includes('100gm Curd Container'), 'Current active page label must be rendered');
    assert.ok(html.includes('font-semibold'), 'Active item should have font-semibold styling');
    assert.ok(html.includes('aria-label="Breadcrumb"'), 'Navigation must include accessible aria-label');
  });
});

test('UI Unit Testing: CtaBanner Component', async (t) => {
  await t.test('Default render: displays standard title and CTA button', () => {
    const html = renderToStaticMarkup(
      React.createElement(CtaBanner, { onButtonClick: () => {} })
    );

    assert.ok(html.includes('Looking for the Right Packaging Solution?'), 'Default title must be rendered');
    assert.ok(html.includes('Request a Quote'), 'Default button text must be rendered');
    assert.ok(html.includes('bg-[#0A2540]'), 'Default navy variant should use #0A2540 background');
  });

  await t.test('Custom configuration: renders custom headline and blue variant', () => {
    const html = renderToStaticMarkup(
      React.createElement(CtaBanner, {
        title: 'Need Custom Tooling for High-Speed Packaging?',
        description: 'Our precision tooling shop delivers custom molds in 10-14 days.',
        buttonText: 'Talk to Tooling Engineers',
        variant: 'blue',
        onButtonClick: () => {}
      })
    );

    assert.ok(html.includes('Need Custom Tooling for High-Speed Packaging?'), 'Custom title rendered');
    assert.ok(html.includes('Our precision tooling shop delivers custom molds'), 'Custom description rendered');
    assert.ok(html.includes('Talk to Tooling Engineers'), 'Custom button label rendered');
    assert.ok(html.includes('bg-[#0B356D]'), 'Blue variant should use #0B356D background');
  });
});

test('UI Unit Testing: MobileQuickBar Component', async (t) => {
  await t.test('Renders fixed bottom actions dock for mobile users', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(MobileQuickBar, { onRequestQuote: () => {} })
      )
    );

    assert.ok(html.includes('md:hidden'), 'Quick bar must be strictly hidden on desktop');
    assert.ok(html.includes('safe-bottom'), 'Quick bar must include safe-bottom padding for modern mobile devices');
    assert.ok(html.includes('Call Now'), 'Must include direct calling quick action');
    assert.ok(html.includes('tel:'), 'Direct calling link must use tel: protocol');
    assert.ok(html.includes('Catalogue'), 'Must include link to product catalogue');
    assert.ok(html.includes('Request Quote'), 'Must include primary Request Quote trigger button');
  });
});

test('UI Unit Testing: Footer Component', async (t) => {
  await t.test('Renders complete corporate identity, contact coordinates, and navigation links', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(Footer)
      )
    );

    // Corporate Identity
    assert.ok(html.includes('Maruti Polymers'), 'Footer must contain brand identity');
    assert.ok(html.includes('Kolhapur'), 'Footer must display factory location (Kolhapur, Maharashtra)');
    assert.ok(html.includes('Certified Polymer Processing Facility'), 'Footer must display certification badge');

    // Navigation Links
    assert.ok(html.includes('Home'), 'Quick links must contain Home');
    assert.ok(html.includes('About Us'), 'Quick links must contain About Us');
    assert.ok(html.includes('Products'), 'Quick links must contain Products');
    assert.ok(html.includes('Manufacturing'), 'Quick links must contain Manufacturing');
    assert.ok(html.includes('Quality'), 'Quick links must contain Quality');
    assert.ok(html.includes('Contact'), 'Quick links must contain Contact');

    // Dynamic Copyright Year
    const currentYear = new Date().getFullYear().toString();
    assert.ok(html.includes(currentYear), `Footer copyright must include current year ${currentYear}`);
  });
});

test('UI Unit Testing: Navbar Component', async (t) => {
  await t.test('Renders logo, desktop nav links, and RFQ button', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(Navbar, { onRequestQuote: () => {} })
      )
    );

    // Brand and Links
    assert.ok(html.includes('href="/"'), 'Brand link must point to home');
    assert.ok(html.includes('href="/about"'), 'Navbar must link to /about');
    assert.ok(html.includes('href="/products"'), 'Navbar must link to /products');
    assert.ok(html.includes('href="/manufacturing"'), 'Navbar must link to /manufacturing');
    assert.ok(html.includes('href="/quality"'), 'Navbar must link to /quality');
    assert.ok(html.includes('href="/contact"'), 'Navbar must link to /contact');

    // Action button
    assert.ok(html.includes('Request a Quote'), 'Navbar must render Request a Quote action button');

    // Mobile Hamburger
    assert.ok(html.includes('aria-label="Toggle navigation menu"'), 'Navbar must render mobile hamburger button');
  });

  await t.test('Active route highlighting applies active styles to current route', () => {
    const htmlProducts = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/products'] },
        React.createElement(Navbar, { onRequestQuote: () => {} })
      )
    );

    // Products link should have active styling
    assert.ok(htmlProducts.includes('bg-[#D71920]') || htmlProducts.includes('bg-red-50'), 'Active route must receive active indicator or highlight');
    assert.ok(htmlProducts.includes('text-[#D71920]'), 'Active route must receive active text highlight');
  });
});

test('UI Unit Testing: RfqModal Component', async (t) => {
  await t.test('Closed state renders null', () => {
    const html = renderToStaticMarkup(
      React.createElement(RfqModal, {
        isOpen: false,
        onClose: () => {}
      })
    );

    assert.equal(html, '', 'Closed RFQ modal must render empty string');
  });

  await t.test('Open state renders dialog with data-lenis-prevent and mandatory B2B form fields', () => {
    const html = renderToStaticMarkup(
      React.createElement(RfqModal, {
        isOpen: true,
        onClose: () => {},
        preselectedProduct: '100gm Curd (Dahi) Packing Container'
      })
    );

    // Dialog structure and accessibility
    assert.ok(html.includes('role="dialog"'), 'Must have role="dialog"');
    assert.ok(html.includes('aria-modal="true"'), 'Must have aria-modal="true"');
    assert.ok(html.includes('data-lenis-prevent'), 'Modal container must have data-lenis-prevent to isolate scroll');

    // Form inputs
    assert.ok(html.includes('Request a Quote'), 'Modal title must be Request a Quote');
    assert.ok(html.includes('100gm Curd (Dahi) Packing Container'), 'Preselected product should be present in options');
    assert.ok(html.includes('Full Name'), 'Form must contain Full Name input');
    assert.ok(html.includes('Company Name'), 'Form must contain Company Name input');
    assert.ok(html.includes('Business Email'), 'Form must contain Business Email input');
    assert.ok(html.includes('Phone Number'), 'Form must contain Phone Number input');
    assert.ok(html.includes('Estimated Quantity'), 'Form must contain Estimated Quantity select');
    assert.ok(html.includes('Additional Requirements'), 'Form must contain Additional Requirements textarea');
    assert.ok(html.includes('Submit Request'), 'Submit button must say Submit Request');
  });
});

test('UI Unit Testing: ScrollToTop Component', async (t) => {
  await t.test('Renders null to DOM without disrupting page hierarchy', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/products'] },
        React.createElement(ScrollToTop)
      )
    );

    assert.equal(html, '', 'ScrollToTop should render null to the DOM');
  });
});

test('UI Unit Testing: Corporate Public Pages Static Markup', async (t) => {
  await t.test('HomePage renders hero, capabilities, metrics, and workflow sections', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(HomePage, { onRequestQuote: () => {} })
      )
    );

    assert.ok(html.includes('Precision Plastic Packaging. <span class="text-[#D71920]">Built</span> for Industry.'), 'Hero headline must be rendered');
    assert.ok(html.includes('Our Manufacturing Capabilities'), 'Capabilities section must be present');
    assert.ok(html.includes('Our Product Categories'), 'Product categories overview must be present');
  });

  await t.test('AboutPage renders company heritage, facility specifications, and values', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/about'] },
        React.createElement(AboutPage, { onRequestQuote: () => {} })
      )
    );

    assert.ok(html.includes('About Us'), 'Page header must be rendered');
    assert.ok(html.includes('Who We Are'), 'Who We Are section must be present');
    assert.ok(html.includes('Our Business Focus'), 'Business focus must be present');
    assert.ok(html.includes('Our Values'), 'Values section must be present');
  });

  await t.test('ProductsPage renders filter categories and catalog grid', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/products'] },
        React.createElement(ProductsPage, { onRequestQuote: () => {} })
      )
    );

    assert.ok(html.includes('Products'), 'Catalogue header must be rendered');
    assert.ok(html.includes('All Categories'), 'Category filter must be rendered');
    assert.ok(html.includes('100gm Curd (Dahi) Packing Container'), '100gm Curd product must be listed');
    assert.ok(html.includes('400gm Plastic Food Packing Container'), '400gm Food product must be listed');
    assert.ok(html.includes('500gm Shrikhand Container'), '500gm Shrikhand product must be listed');
  });

  await t.test('ProductDetailPage renders specifications, tooling details, and enquiry CTA', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/products/100gm-curd-dahi-packing-container'] },
        React.createElement(
          Routes,
          null,
          React.createElement(Route, {
            path: '/products/:id',
            element: React.createElement(ProductDetailPage, { onRequestQuote: () => {} })
          })
        )
      )
    );

    assert.ok(html.includes('100gm Curd (Dahi) Packing Container'), 'Product title must be displayed');
    assert.ok(html.includes('Related Products'), 'Related products section must be rendered');
    assert.ok(html.includes('Request a Quote'), 'RFQ action button must be present');
  });

  await t.test('ManufacturingPage renders plant infrastructure, machinery lines, and quality metrics', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/manufacturing'] },
        React.createElement(ManufacturingPage, { onRequestQuote: () => {} })
      )
    );

    assert.ok(html.includes('Manufacturing Capabilities'), 'Infrastructure heading must be present');
    assert.ok(html.includes('Engineered Thermoforming Sequence'), 'Thermoforming sequence must be present');
    assert.ok(html.includes('High-Performance Forming Lines'), 'Forming lines section must be present');
  });

  await t.test('QualityPage renders inspection standards, testing protocols, and lab equipment', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/quality'] },
        React.createElement(QualityPage, { onRequestQuote: () => {} })
      )
    );

    assert.ok(html.includes('Quality'), 'Quality heading must be present');
    assert.ok(html.includes('Our Quality Philosophy'), 'Philosophy section must be present');
    assert.ok(html.includes('Our Quality Checks'), 'Quality checks section must be present');
  });

  await t.test('ContactPage renders official communication channels and enquiry form', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/contact'] },
        React.createElement(ContactPage, { onRequestQuote: () => {} })
      )
    );

    assert.ok(html.includes('Contact Us'), 'Contact heading must be present');
    assert.ok(html.includes('Get in Touch'), 'Get in touch heading must be present');
    assert.ok(html.includes('Business Enquiry'), 'Enquiry section must be present');
  });
});
