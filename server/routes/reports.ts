import { Router } from 'express';
import { db } from '../db/connection.js';

const router = Router();

// GET all reports analytics
router.get('/analytics', (req, res) => {
  try {
    const { plant, status, range, dateFilter } = req.query;
    const activeRange = (range as string) || (dateFilter as string) || 'Last 7 Days';

    // 1. Base Sales by Customer
    let salesByCustomer = [
      { customer: 'Shree Dairy', sales: 185000 },
      { customer: 'Sahyadri Foods', sales: 138500 },
      { customer: 'Kapurthala Dairy', sales: 245000 },
      { customer: 'Global Packaging', sales: 142000 },
      { customer: 'Om Sai Foods', sales: 135750 },
      { customer: 'Others', sales: 90000 }
    ];

    // 2. Base Production Output line chart (Planned vs Actual)
    let productionOutput = [
      { date: '15 Apr', planned: 24000, actual: 23200 },
      { date: '16 Apr', planned: 28000, actual: 27500 },
      { date: '17 Apr', planned: 26000, actual: 25800 },
      { date: '18 Apr', planned: 30000, actual: 28900 },
      { date: '19 Apr', planned: 22000, actual: 21500 },
      { date: '20 Apr', planned: 32000, actual: 31000 },
      { date: '21 Apr', planned: 25000, actual: 24200 }
    ];

    if (activeRange === 'This Month') {
      salesByCustomer = salesByCustomer.map(c => ({ ...c, sales: Math.round(c.sales * 2.4) }));
      productionOutput = [
        { date: 'W1 (1-7 Apr)', planned: 175000, actual: 171200 },
        { date: 'W2 (8-14 Apr)', planned: 182000, actual: 179800 },
        { date: 'W3 (15-21 Apr)', planned: 187000, actual: 176300 },
        { date: 'W4 (Est.)', planned: 180000, actual: 178000 }
      ];
    } else if (activeRange === 'Last 30 Days') {
      salesByCustomer = salesByCustomer.map(c => ({ ...c, sales: Math.round(c.sales * 3.6) }));
      productionOutput = [
        { date: '22-26 Mar', planned: 120000, actual: 118500 },
        { date: '27-31 Mar', planned: 125000, actual: 122400 },
        { date: '01-05 Apr', planned: 130000, actual: 129100 },
        { date: '06-10 Apr', planned: 128000, actual: 126700 },
        { date: '11-15 Apr', planned: 132000, actual: 130800 },
        { date: '16-21 Apr', planned: 135000, actual: 131600 }
      ];
    } else if (activeRange === 'This Financial Year') {
      salesByCustomer = salesByCustomer.map(c => ({ ...c, sales: Math.round(c.sales * 14.2) }));
      productionOutput = [
        { date: 'Q1 (Apr-Jun)', planned: 2150000, actual: 2080000 },
        { date: 'Q2 (Jul-Sep)', planned: 2300000, actual: 2240000 },
        { date: 'Q3 (Oct-Dec)', planned: 2520000, actual: 2490000 },
        { date: 'Q4 (Jan-Mar)', planned: 2600000, actual: 2545000 }
      ];
    }

    // 3. Base Top Products
    let topProducts = [
      { name: '200ml Cup', share: 38, units: '45,000 pcs' },
      { name: 'Tray (Medium)', share: 26, units: '18,000 pcs' },
      { name: '100ml Cup', share: 24, units: '32,000 pcs' },
      { name: '250ml Cup', share: 12, units: '22,000 pcs' }
    ];

    // 4. Base Stock Valuation
    let stockValuation = {
      rawMaterials: 1275000,
      finishedGoods: 845000,
      total: 2120000
    };

    // 5. Base ABC Analysis
    let abcAnalysis = [
      { category: 'A-Items', share: 20, description: 'High value polymer resins & masterbatch' },
      { category: 'B-Items', share: 30, description: 'Intermediate packaging rolls & additives' },
      { category: 'C-Items', share: 50, description: 'Corrugated cartons, tapes, liners' }
    ];

    // 6. Apply Plant Filter
    if (plant === 'Plant 1 - Thermoforming') {
      salesByCustomer = [
        { customer: 'Shree Dairy', sales: 185000 },
        { customer: 'Sahyadri Foods', sales: 138500 },
        { customer: 'Om Sai Foods', sales: 135750 },
        { customer: 'Global Packaging', sales: 58000 },
        { customer: 'Others', sales: 42000 }
      ];
      productionOutput = [
        { date: '15 Apr', planned: 16000, actual: 15400 },
        { date: '16 Apr', planned: 18500, actual: 18200 },
        { date: '17 Apr', planned: 17000, actual: 16900 },
        { date: '18 Apr', planned: 20000, actual: 19300 },
        { date: '19 Apr', planned: 15000, actual: 14600 },
        { date: '20 Apr', planned: 21000, actual: 20500 },
        { date: '21 Apr', planned: 16500, actual: 16100 }
      ];
      topProducts = [
        { name: '200ml Dahi Cup', share: 58, units: '45,000 pcs' },
        { name: 'Tray (Medium)', share: 32, units: '18,000 pcs' },
        { name: '100ml Curd Cup', share: 10, units: '8,000 pcs' }
      ];
      stockValuation = {
        rawMaterials: 840000,
        finishedGoods: 560000,
        total: 1400000
      };
      abcAnalysis = [
        { category: 'A-Items', share: 65, description: 'Virgin PP granules (Reliance H030SG) for food cup molds' },
        { category: 'B-Items', share: 25, description: 'Titanium dioxide white masterbatch & slip additives' },
        { category: 'C-Items', share: 10, description: 'Printed top seal films & carton liners' }
      ];
    } else if (plant === 'Plant 2 - Injection Molding') {
      salesByCustomer = [
        { customer: 'Kapurthala Dairy', sales: 245000 },
        { customer: 'Global Packaging', sales: 84000 },
        { customer: 'Sahyadri Foods', sales: 48000 },
        { customer: 'Others', sales: 48000 }
      ];
      productionOutput = [
        { date: '15 Apr', planned: 8000, actual: 7800 },
        { date: '16 Apr', planned: 9500, actual: 9300 },
        { date: '17 Apr', planned: 9000, actual: 8900 },
        { date: '18 Apr', planned: 10000, actual: 9600 },
        { date: '19 Apr', planned: 7000, actual: 6900 },
        { date: '20 Apr', planned: 11000, actual: 10500 },
        { date: '21 Apr', planned: 8500, actual: 8100 }
      ];
      topProducts = [
        { name: '250ml Rigid Cup', share: 52, units: '22,000 pcs' },
        { name: '100ml Cup', share: 34, units: '24,000 pcs' },
        { name: 'Heavy Duty Tray', share: 14, units: '10,000 pcs' }
      ];
      stockValuation = {
        rawMaterials: 435000,
        finishedGoods: 285000,
        total: 720000
      };
      abcAnalysis = [
        { category: 'A-Items', share: 55, description: 'High MFI injection molding copolymer resins' },
        { category: 'B-Items', share: 30, description: 'Pigment batches and silicone mold release sprays' },
        { category: 'C-Items', share: 15, description: 'Secondary packing cartons and strapping band' }
      ];
    }

    // 7. Apply Status Filter
    if (status === 'Released & Dispatched') {
      salesByCustomer = salesByCustomer.map(c => ({
        ...c,
        sales: Math.round(c.sales * 0.88)
      }));
      productionOutput = productionOutput.map(p => ({
        ...p,
        actual: Math.round(p.actual * 0.95),
        planned: p.planned
      }));
    } else if (status === 'In Execution') {
      salesByCustomer = salesByCustomer.map(c => ({
        ...c,
        sales: Math.round(c.sales * 0.35)
      }));
      productionOutput = productionOutput.map(p => ({
        ...p,
        actual: Math.round(p.actual * 0.45),
        planned: p.planned
      }));
    }

    return res.json({
      plant: plant || 'All Plants (Kolhapur MIDC)',
      status: status || 'All Status',
      salesByCustomer,
      productionOutput,
      topProducts,
      stockValuation,
      abcAnalysis
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET CSV export for sales / inventory / production
router.get('/export/:type', (req, res) => {
  const { type } = req.params;
  
  if (type === 'sales') {
    const orders = db.prepare(`
      SELECT so.order_number, c.customer_name, p.name as product, so.quantity, so.rate, so.total_amount, so.status, so.order_date
      FROM sales_orders so
      JOIN customers c ON so.customer_id = c.id
      JOIN products p ON so.product_id = p.id
    `).all();

    let csv = 'Order No,Customer,Product,Quantity,Rate,Total Amount,Status,Date\n';
    orders.forEach((o: any) => {
      csv += `"${o.order_number}","${o.customer_name}","${o.product}",${o.quantity},${o.rate},${o.total_amount},"${o.status}","${o.order_date}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="maruti_sales_report.csv"');
    return res.send(csv);
  }

  if (type === 'inventory') {
    const materials = db.prepare('SELECT material_code, material_name, type, current_stock, unit, status FROM raw_materials').all();
    let csv = 'Code,Name,Type,Stock,Unit,Status\n';
    materials.forEach((m: any) => {
      csv += `"${m.material_code}","${m.material_name}","${m.type}",${m.current_stock},"${m.unit}","${m.status}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="maruti_inventory_report.csv"');
    return res.send(csv);
  }

  return res.status(400).json({ error: 'Unknown export report type' });
});

export default router;
