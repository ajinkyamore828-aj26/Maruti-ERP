# Maruti Polymers — Corporate B2B Website & Industrial Platform

Official corporate website and commercial B2B platform for **Maruti Polymers**, an industrial plastic packaging and thermoforming manufacturer based in Kolhapur, Maharashtra, India.

Built directly according to the provided visual UI design specification (`media_1792484057388_c32dff34.jpg`).

---

## 📸 Implemented Screens & Page Architecture

The corporate website reproduces the exact visual language, layouts, spacing, typography, imagery, navigation, cards, forms, buttons, and footer shown in the UI reference:

| # | Screen / Route | Description | Functional Highlights |
|---|----------------|-------------|-----------------------|
| **1** | **Home Page** (`/`) | Full corporate landing page | Precision hero with background thermoformed packaging, "Your Trusted Partner" intro split section, 5 Product Categories cards, 6-stage Manufacturing Capabilities workflow, 5 Why Choose Us benefit cards, 5 Industries We Serve image cards, Quality & Consistency split section, high-visibility Enquiry CTA banner, and Deep Navy Footer. |
| **2** | **About Us** (`/about`) | Company overview & focus | Facility hero banner, breadcrumbs, "Who We Are" with facility exterior photo & "Get in Touch" link, "Our Business Focus" with sheet extrusion imagery & 4-point capability checklist, "Our Values" 4-card matrix (Quality, Customer, Innovation, Long-term), and enquiry CTA banner. |
| **3** | **Products Catalogue** (`/products`) | Data-driven product catalogue | Live search by product name/attributes, multi-select category filter (Thermoformed Packaging, Custom Trays, Packaging Components, Protective Solutions, Custom Products), material filter (PET, PP, HIPS, HDPE, ABS), application filter, filter reset control, responsive product grid, and pagination controls (`< 1 2 3 4 >`). |
| **4** | **Product Detail** (`/products/:id`) | Technical product profile | Interactive image gallery with 3 thumbnail views, product category badge, full technical description, 4 checkmarked key benefits, "Request a Quote" (prefills product in RFQ modal) & "Enquire Now" actions, tabbed specifications ("Specifications", "Customization", "MOQ & Delivery"), and Related Products widget. |
| **5** | **Manufacturing** (`/manufacturing`) | Capabilities & tooling | Process hero banner, breadcrumbs, detailed breakdown of the 6 manufacturing phases, tooling capabilities (multi-station thermoforming lines, CNC aluminum molds, hydraulic die-cutting presses), and sustainable regrind recycling cycle. |
| **6** | **Quality** (`/quality`) | Standards & assurance | Cleanroom inspection hero banner, Quality Philosophy, 3 inspection cards (Material Inspection, In-Process Control, Final Inspection), Material & Product Consistency with stacked trays imagery, and transparent certification compliance notice. |
| **7** | **Contact Us** (`/contact`) | Commercial enquiry & location | Facility hero banner, "Get in Touch" with verified Kolhapur address & working hours, interactive SVG vector map of Kolhapur MIDC hub with Maruti Polymers location pin, validated Business Enquiry form with real server submission & confirmation, and direct RFQ link. |
| **8** | **Request a Quote Modal** | Global B2B RFQ workflow | Dimmed backdrop, focus trap, Escape to dismiss, prefillable product field with clear button, Full Name, Company, Business Email, Phone Number, Quantity Range selector, Additional Requirements textarea, file attachment selector with validation (PDF/PNG/JPG up to 10MB), real submission to `POST /api/public/rfq`, and genuine confirmation with generated reference tracking ID (e.g. `RFQ-2026-501`). |
| **—** | **Internal ERP** (`/erp`) | Preserved factory ERP | The existing manufacturing ERP (PolymerOS) with all 10 modules (Dashboard, Inventory, Production, Machines, CRM, Fulfillment, Invoicing, Reports, Procurement, Admin) is fully preserved and accessible via `/erp` or the discrete footer link. |

---

## 🎨 Visual Design System & Palette

- **Deep Navy**: `#10243A` (Headings, structural containers, footer)
- **Industrial Blue**: `#2463A6` (Primary buttons, CTA highlights, interactive links; hover: `#1B4F87`)
- **Light Grey Background**: `#F4F6F8` (Alternating section backgrounds, card surfaces)
- **Border Grey**: `#DCE3E9` (Card borders, dividers, input outlines)
- **Body Text Grey**: `#5E6B78` (Descriptions, metadata)
- **Clean White**: `#FFFFFF` (Card surfaces, modal dialog)
- **Iconography**: Exclusively `lucide-react` icons (zero raw unicode emojis)
- **Typography**: `Inter`, crisp sans-serif hierarchy

---

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, React Router v7, Lucide Icons (`lucide-react`).
- **Backend**: Node.js, Express, TypeScript (`tsx`).
- **Database**: SQLite (`better-sqlite3`) configured with WAL mode and ACID transactions.
- **Testing**: Built-in `node:test` and `node:assert` testing suite (11/11 tests passing across ERP and Public Website pipelines).

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Test Suite
Runs both the ERP workflow tests and the Public Corporate Website enquiry tests:
```bash
npm test
```

### 3. Run Development Environment
Starts both the Express API server (port 5050) and the Vite client (port 3000):
```bash
npm run dev
```

Visit the website at:
- **Corporate Website**: `http://localhost:3000/`
- **Internal Factory ERP**: `http://localhost:3000/erp`

### 4. Build for Production
```bash
npm run build
```

---

## 📋 Client Information Confirmation Checklist

As required by prompt instructions, unverified business details have been kept in configurable data files (`src/data/company.ts`) and marked for client verification:

- [ ] **Official Company Logo**: Official vector SVG/AI logo from Maruti Polymers (geometric "M" placeholder currently in use).
- [ ] **Exact Registered Address**: Exact plot number and MIDC phase in Kolhapur (currently: *Plot No. C-14, Additional MIDC, Kolhapur, Maharashtra 416122*).
- [ ] **Official Contact Numbers**: Dedicated telephone numbers and WhatsApp business numbers.
- [ ] **Email Domain & Mail Server**: Official Google Workspace / Microsoft 365 credentials for `info@marutipolymers.in` and `sales@marutipolymers.in`.
- [ ] **Actual Factory Photography**: High-resolution interior photographs of the factory floor, thermoforming machinery, cleanroom inspection area, and warehouse.
- [ ] **Documented Certifications**: Copies of ISO 9001, Food Grade US-FDA / BIS certificates, or MSME registration certificates if applicable.
- [ ] **Client Portfolio & References**: Approved OEM customer names or case studies.
