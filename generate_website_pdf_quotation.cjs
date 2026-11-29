const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const logoPath = path.resolve(__dirname, 'public/images/maruti-logo.png');
let logoBase64 = '';
if (fs.existsSync(logoPath)) {
  logoBase64 = `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`;
}

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Commercial Quotation - Maruti Polymers Website</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');

    @page {
      size: A4 portrait;
      margin: 10mm 12mm 10mm 12mm;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #1e293b;
      background: #ffffff;
      font-size: 10.5px;
      line-height: 1.4;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .container {
      max-width: 100%;
      margin: 0 auto;
    }

    /* Header styling */
    .header-table {
      width: 100%;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 10px;
      margin-bottom: 10px;
    }

    .logo-img {
      max-height: 44px;
      object-fit: contain;
    }

    .quote-title {
      font-size: 19px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.02em;
      text-transform: uppercase;
      text-align: right;
    }

    .quote-subtitle {
      font-size: 9.5px;
      color: #64748b;
      font-weight: 600;
      text-align: right;
      margin-top: 1px;
    }

    .quote-meta-badges {
      margin-top: 4px;
      text-align: right;
    }

    .badge {
      display: inline-block;
      padding: 2.5px 7px;
      font-size: 8.5px;
      font-weight: 700;
      border-radius: 4px;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }

    .badge-primary {
      background: #f1f5f9;
      color: #0f172a;
      border: 1px solid #cbd5e1;
      font-family: 'JetBrains Mono', monospace;
    }

    .badge-success {
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
    }

    /* Two Column Parties Section */
    .parties-grid {
      display: table;
      width: 100%;
      margin-bottom: 10px;
      border-collapse: separate;
      border-spacing: 10px 0;
    }

    .party-col {
      display: table-cell;
      width: 50%;
      vertical-align: top;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 8px 10px;
    }

    .party-header {
      font-size: 9px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #475569;
      margin-bottom: 3px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 3px;
    }

    .party-name {
      font-size: 12.5px;
      font-weight: 800;
      color: #0f172a;
      margin-bottom: 1px;
    }

    .party-role {
      font-size: 9.5px;
      font-weight: 600;
      color: #2563eb;
      margin-bottom: 3px;
    }

    .party-detail {
      font-size: 9px;
      color: #475569;
      line-height: 1.35;
    }

    .party-detail strong {
      color: #1e293b;
    }

    /* Section titles */
    .section-title {
      font-size: 10.5px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: #0f172a;
      margin-top: 10px;
      margin-bottom: 5px;
      display: flex;
      align-items: center;
      gap: 5px;
    }

    .section-title::before {
      content: '';
      display: inline-block;
      width: 4px;
      height: 11px;
      background: #2563eb;
      border-radius: 2px;
    }

    /* Tables */
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 8px;
      font-size: 9px;
    }

    table.data-table th {
      background: #f1f5f9;
      color: #0f172a;
      font-weight: 700;
      text-transform: uppercase;
      font-size: 8px;
      letter-spacing: 0.04em;
      padding: 5px 7px;
      border: 1px solid #cbd5e1;
      text-align: left;
    }

    table.data-table td {
      padding: 4.5px 7px;
      border: 1px solid #e2e8f0;
      vertical-align: top;
      line-height: 1.3;
    }

    table.data-table tr:nth-child(even) td {
      background: #fafafa;
    }

    .text-right {
      text-align: right;
    }

    .text-center {
      text-align: center;
    }

    .font-mono {
      font-family: 'JetBrains Mono', monospace;
    }

    .total-row td {
      background: #f8fafc !important;
      font-weight: 800;
      font-size: 10.5px;
      color: #0f172a;
      border-top: 2px solid #0f172a !important;
      border-bottom: 2px solid #0f172a !important;
      padding: 6px 7px;
    }

    .amount-highlight {
      font-size: 13px;
      font-weight: 800;
      color: #0f172a;
      font-family: 'JetBrains Mono', monospace;
    }

    /* Key features list */
    .module-badge {
      display: inline-block;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 1px;
    }

    /* Terms & payment grid */
    .two-grid {
      display: table;
      width: 100%;
      border-collapse: separate;
      border-spacing: 10px 0;
      margin-bottom: 8px;
    }

    .grid-cell {
      display: table-cell;
      width: 50%;
      vertical-align: top;
    }

    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 6px 8px;
    }

    .terms-list {
      list-style-type: none;
      padding: 0;
      font-size: 8.5px;
      color: #475569;
    }

    .terms-list li {
      margin-bottom: 3px;
      position: relative;
      padding-left: 9px;
    }

    .terms-list li::before {
      content: '•';
      position: absolute;
      left: 0;
      color: #2563eb;
      font-weight: bold;
    }

    /* Signatures */
    .sig-table {
      width: 100%;
      margin-top: 10px;
      border-collapse: separate;
      border-spacing: 14px 0;
      page-break-inside: avoid;
    }

    .sig-box {
      width: 50%;
      border: 1px dashed #cbd5e1;
      background: #f8fafc;
      border-radius: 6px;
      padding: 8px 12px;
    }

    .sig-title {
      font-size: 8.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #64748b;
      margin-bottom: 22px;
    }

    .sig-name {
      font-size: 10.5px;
      font-weight: 800;
      color: #0f172a;
    }

    .sig-meta {
      font-size: 8.5px;
      color: #64748b;
    }

    .footer-note {
      margin-top: 10px;
      font-size: 8px;
      color: #94a3b8;
      text-align: center;
      border-top: 1px solid #f1f5f9;
      padding-top: 5px;
    }
  </style>
</head>
<body>

  <div class="container">
    <!-- Header -->
    <table class="header-table">
      <tr>
        <td style="width: 55%; vertical-align: middle;">
          ${logoBase64 ? `<img src="${logoBase64}" alt="Maruti Polymers Logo" class="logo-img">` : '<h2 style="font-size: 18px; font-weight: 800;">MARUTI POLYMERS</h2>'}
          <div style="font-size: 9.5px; color: #64748b; margin-top: 4px; font-weight: 500;">
            Rigid Packaging & Custom Thermoformed Solutions
          </div>
        </td>
        <td style="width: 45%; vertical-align: middle;">
          <div class="quote-title">COMMERCIAL QUOTATION</div>
          <div class="quote-subtitle">PROJECT: B2B CORPORATE WEBSITE & DIGITAL RFQ</div>
          <div class="quote-meta-badges">
            <span class="badge badge-primary">REF: QT-2026-MP-WEB-025</span>
            <span class="badge badge-primary">DATE: 22 OCT 2026</span>
            <span class="badge badge-success">VALID: 30 DAYS</span>
          </div>
        </td>
      </tr>
    </table>

    <!-- Parties (Strictly Team Axiogen as Provider, Maruti Polymers without M/s) -->
    <div class="parties-grid">
      <div class="party-col">
        <div class="party-header">Service Provider & Developers</div>
        <div class="party-name">Team Axiogen</div>
        <div class="party-role">Software Engineering & Enterprise Solutions</div>
        <div class="party-detail">
          <strong>Enterprise Platform:</strong> Axiogen Cloud Systems (api.axiogen.in)<br>
          <strong>Mobile / Direct:</strong> +91 7507857024<br>
          <strong>Email / Support:</strong> contact@axiogen.in / admin@axiogen.in
        </div>
      </div>
      <div class="party-col">
        <div class="party-header">Client Organization</div>
        <div class="party-name">Maruti Polymers</div>
        <div class="party-role">Rigid Polymer Packaging & Thermoforming</div>
        <div class="party-detail">
          <strong>Works / Plant:</strong> Plot No. E-24, Five Star MIDC, Kagal, Kolhapur - 416236<br>
          <strong>Target Industry:</strong> Dahi Cups, Sweet Boxes, Ice Cream Tubs, Trays<br>
          <strong>Attention:</strong> Management / Board of Directors
        </div>
      </div>
    </div>

    <!-- Commercial Summary Table -->
    <div class="section-title">1. Commercial Investment Breakdown (Fixed Scope)</div>
    <table class="data-table">
      <thead>
        <tr>
          <th style="width: 6%; text-align: center;">Item</th>
          <th style="width: 44%;">Deliverable Component</th>
          <th style="width: 35%;">Scope & Included Features</th>
          <th style="width: 15%; text-align: right;">Amount (INR)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="text-center font-mono">01</td>
          <td>
            <div class="module-badge">UI/UX Architecture & Widescreen System</div>
            <div style="color: #64748b; font-size: 8.5px;">Edge-to-edge widescreen layout & fluid design system</div>
          </td>
          <td>
            Full-width layout (w-full px-4 sm:px-8 lg:px-12 xl:px-16) eliminating side margins; official Maruti Polymers logo & ISO 9001:2015 badge integration; mobile drawer & quick-contact action bar.
          </td>
          <td class="text-right font-mono" style="font-weight: 600;">₹6,000.00</td>
        </tr>
        <tr>
          <td class="text-center font-mono">02</td>
          <td>
            <div class="module-badge">Interactive 12-Product Catalogue & Filters</div>
            <div style="color: #64748b; font-size: 8.5px;">Product catalog digitization with dynamic size selectors</div>
          </td>
          <td>
            All 12 products (Shrikhand containers, Curd cups 100/150/200g, Food containers, Lassi cup, Clear food tray, Biscuit tray, Cake tray, Industrial tray) with multi-parameter category filters & search.
          </td>
          <td class="text-right font-mono" style="font-weight: 600;">₹8,000.00</td>
        </tr>
        <tr>
          <td class="text-center font-mono">03</td>
          <td>
            <div class="module-badge">Corporate Content & Pages Engineering</div>
            <div style="color: #64748b; font-size: 8.5px;">Industrial corporate storytelling & manufacturing credibility</div>
          </td>
          <td>
            Home (balanced 2-column hero with live forming line visual), About Us, Manufacturing capabilities (forming lines, CNC tooling), Quality & Hygiene testing (MFI, drop tests), and Contact page.
          </td>
          <td class="text-right font-mono" style="font-weight: 600;">₹5,000.00</td>
        </tr>
        <tr>
          <td class="text-center font-mono">04</td>
          <td>
            <div class="module-badge">B2B Digital RFQ Lead Pipeline</div>
            <div style="color: #64748b; font-size: 8.5px;">In-page modal quote form & buyer lead persistence</div>
          </td>
          <td>
            Interactive quote modal capturing product selection, order volume/lot size, delivery timeline, and direct database storage (public_enquiries table) with validation & admin alerts.
          </td>
          <td class="text-right font-mono" style="font-weight: 600;">₹3,500.00</td>
        </tr>
        <tr>
          <td class="text-center font-mono">05</td>
          <td>
            <div class="module-badge">SEO, Speed Optimization & Production Deployment</div>
            <div style="color: #64748b; font-size: 8.5px;">Sub-second load times & Google Search indexing</div>
          </td>
          <td>
            Vite + React 19 static build, multi-stage synchronous scroll-to-top engine, Google Open Graph meta tags, XML sitemap, and production server setup on port 3000.
          </td>
          <td class="text-right font-mono" style="font-weight: 600;">₹2,500.00</td>
        </tr>
        <tr class="total-row">
          <td colspan="3" style="text-align: right; text-transform: uppercase;">Total Project Value (Fixed Turnkey Price):</td>
          <td class="text-right amount-highlight">₹25,000.00</td>
        </tr>
      </tbody>
    </table>

    <div style="background: #f1f5f9; padding: 6px 10px; border-radius: 4px; font-size: 9px; margin-bottom: 12px; border-left: 3px solid #2563eb;">
      <strong>Amount in Words:</strong> Indian Rupees Twenty-Five Thousand Only (₹25,000 INR). Completely flat and all-inclusive turnkey implementation.
    </div>

    <!-- Milestone & Terms -->
    <div class="two-grid">
      <div class="grid-cell">
        <div class="section-title">2. Milestone & Payment Schedule</div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Milestone Stage</th>
              <th style="width: 15%; text-align: center;">%</th>
              <th style="width: 25%; text-align: right;">Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>M1: Advance Kickoff</strong><br><span style="font-size: 8px; color: #64748b;">Contract sign-off & architecture setup</span></td>
              <td class="text-center font-mono">40%</td>
              <td class="text-right font-mono">₹10,000.00</td>
            </tr>
            <tr>
              <td><strong>M2: Full Feature Delivery</strong><br><span style="font-size: 8px; color: #64748b;">All 12 products, filters, all 7 pages & RFQ form live walkthrough</span></td>
              <td class="text-center font-mono">40%</td>
              <td class="text-right font-mono">₹10,000.00</td>
            </tr>
            <tr>
              <td><strong>M3: Go-Live & Handover</strong><br><span style="font-size: 8px; color: #64748b;">Live server deployment, domain binding & final UAT sign-off</span></td>
              <td class="text-center font-mono">20%</td>
              <td class="text-right font-mono">₹5,000.00</td>
            </tr>
            <tr class="total-row">
              <td><strong>Total Payable</strong></td>
              <td class="text-center font-mono">100%</td>
              <td class="text-right font-mono">₹25,000.00</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="grid-cell">
        <div class="section-title">3. Key Terms & Support Guarantee</div>
        <div class="card">
          <ul class="terms-list">
            <li><strong>Delivery Timeline:</strong> 10 to 14 Business Days from kickoff milestone.</li>
            <li><strong>Complimentary Support:</strong> 90 Days (3 months) free bug fixes, operational guidance, and patch support included post go-live.</li>
            <li><strong>Full Data Sovereignty:</strong> Database hosted 100% within your factory or private server. Zero monthly cloud recurring fees.</li>
            <li><strong>Perpetual IP Ownership:</strong> Complete source code and operational rights transferred to Maruti Polymers upon final settlement.</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Signatures -->
    <table class="sig-table">
      <tr>
        <td class="sig-box">
          <div class="sig-title">Submitted By / Developers</div>
          <div class="sig-name">Team Axiogen</div>
          <div class="sig-meta">Software Engineering & Enterprise Solutions</div>
          <div class="sig-meta">Contact: contact@axiogen.in | +91 7507857024</div>
          <div class="sig-meta" style="margin-top: 4px;">Date: 22 October 2026</div>
        </td>
        <td class="sig-box">
          <div class="sig-title">Accepted & Confirmed / Client</div>
          <div class="sig-name">For Maruti Polymers</div>
          <div class="sig-meta">Authorized Signatory / Management</div>
          <div class="sig-meta">Plant: Five Star MIDC, Kagal, Kolhapur</div>
          <div class="sig-meta" style="margin-top: 4px;">Date: ________________________</div>
        </td>
      </tr>
    </table>

    <div class="footer-note">
      This proposal is issued exclusively for Maruti Polymers. Generated on 22 October 2026. Ref: QT-2026-MP-WEB-025.
    </div>
  </div>

</body>
</html>`;

const htmlFilePath = path.resolve(__dirname, 'quotation_maruti_polymers_website.html');
const pdfFilePath = path.resolve(__dirname, 'Maruti_Polymers_Website_Quotation_25k.pdf');

fs.writeFileSync(htmlFilePath, htmlContent, 'utf8');
console.log('HTML written to:', htmlFilePath);

// Try Chrome first, then Edge
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const browserExe = fs.existsSync(chromePath) ? chromePath : edgePath;
console.log('Using browser for PDF generation:', browserExe);

const cmd = `"${browserExe}" --headless --disable-gpu --no-pdf-header-footer --print-to-pdf="${pdfFilePath}" "file://${htmlFilePath.replace(/\\/g, '/')}"`;
console.log('Executing:', cmd);

execSync(cmd, { stdio: 'inherit' });

if (fs.existsSync(pdfFilePath)) {
  const stats = fs.statSync(pdfFilePath);
  console.log(`PDF successfully generated: ${pdfFilePath} (${stats.size} bytes)`);

  // Copy to public folder for browser access
  const publicPdf = path.resolve(__dirname, 'public/Maruti_Polymers_Website_Quotation_25k.pdf');
  fs.copyFileSync(pdfFilePath, publicPdf);
  console.log('Copied to public folder:', publicPdf);

  // Copy to OneDrive Desktop
  const oneDriveDesktop = 'C:\\Users\\eZee\\OneDrive\\Desktop';
  if (fs.existsSync(oneDriveDesktop)) {
    fs.copyFileSync(pdfFilePath, path.join(oneDriveDesktop, 'Maruti_Polymers_Website_Quotation_25k.pdf'));
    console.log('Copied to OneDrive Desktop');
  }

  // Also copy to standard Desktop
  const stdDesktop = 'C:\\Users\\eZee\\Desktop';
  if (fs.existsSync(stdDesktop)) {
    fs.copyFileSync(pdfFilePath, path.join(stdDesktop, 'Maruti_Polymers_Website_Quotation_25k.pdf'));
    console.log('Copied to Standard Desktop');
  }

  // Also copy to artifact directory
  const artifactDir = 'C:\\\\Users\\\\eZee\\\\.gemini\\\\antigravity\\\\brain\\\\d95123e1-5d02-4d43-b41c-5d0441ffd863';
  if (fs.existsSync(artifactDir)) {
    const artifactPdfPath = path.join(artifactDir, 'Maruti_Polymers_Website_Quotation_25k.pdf');
    fs.copyFileSync(pdfFilePath, artifactPdfPath);
    console.log(`Copied PDF to artifacts: ${artifactPdfPath}`);
  }
} else {
  console.error('PDF generation failed.');
  process.exit(1);
}
