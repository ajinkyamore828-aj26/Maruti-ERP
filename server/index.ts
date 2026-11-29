import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { initDatabase } from './db/connection.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import inventoryRoutes from './routes/inventory.js';
import productionRoutes from './routes/production.js';
import machinesRoutes from './routes/machines.js';
import crmRoutes from './routes/crm.js';
import fulfillmentRoutes from './routes/fulfillment.js';
import traceabilityRoutes from './routes/traceability.js';
import invoicingRoutes from './routes/invoicing.js';
import reportsRoutes from './routes/reports.js';
import procurementRoutes from './routes/procurement.js';
import adminRoutes from './routes/admin.js';
import qualityRoutes from './routes/quality.js';
import publicRoutes from './routes/public.js';
import searchRoutes from './routes/search.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(cors());
app.use(express.json());

// Initialize SQLite database schema
initDatabase();

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/machines', machinesRoutes);
app.use('/api/crm', crmRoutes);
app.use('/api/fulfillment', fulfillmentRoutes);
app.use('/api/traceability', traceabilityRoutes);
app.use('/api/invoicing', invoicingRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/procurement', procurementRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/quality', qualityRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/search', searchRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    app: 'Maruti Polymers Corporate & ERP Server',
    version: '1.2.0',
    location: 'Kolhapur, Maharashtra',
    timestamp: new Date().toISOString()
  });
});

// Serve frontend static build so http://localhost:5050 directly renders the corporate website and ERP
const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.use((req, res, next) => {
    if ((req.method === 'GET' || req.method === 'HEAD') && !req.path.startsWith('/api')) {
      return res.sendFile('index.html', { root: distPath });
    }
    next();
  });
} else {
  app.get('/', (req, res) => {
    res.redirect('http://localhost:3000');
  });
}

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Maruti Polymers Server] Running on http://localhost:${PORT}`);
});

// Keep process event loop alive on Windows background daemon
setInterval(() => {}, 1000 * 60 * 60);
