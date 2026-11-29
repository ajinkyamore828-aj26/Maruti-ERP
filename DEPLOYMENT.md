# PolymerOS ERP — Deployment, Backup & Recovery Guide

## 1. Environment Configuration

Create a `.env` file in the project root:

```env
PORT=5000
JWT_SECRET=maruti-polymers-production-jwt-key-change-in-prod
NODE_ENV=production
VITE_API_URL=http://localhost:5000
```

## 2. Production Service Deployment

### Building Frontend Artifacts
```bash
npm run build
```
Static assets are generated into `dist/`.

### Running Server with Process Manager (PM2 / Systemd)
```bash
npm install -g pm2
pm2 start "npx tsx server/index.ts" --name "maruti-erp-api"
```

## 3. Database Backup & Disaster Recovery

### Live Hot Backup (WAL Mode)
Because PolymerOS ERP uses SQLite in Write-Ahead Logging (`WAL`) mode, hot snapshots can be created safely without stopping the application:

```bash
# Windows PowerShell Backup
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
Copy-Item polymeros.db -Destination "backups/polymeros_backup_$timestamp.db"
```

### Checkpointing WAL
```bash
# Force a WAL checkpoint before cold backup
sqlite3 polymeros.db "PRAGMA wal_checkpoint(FULL);"
```

### PostgreSQL Migration Path
The SQL schema in `server/db/schema.sql` is strictly standard SQL-92 compliant (standard types, foreign keys, CHECK constraints, indexed timestamps). To migrate to a managed PostgreSQL cluster (e.g. AWS RDS or GCP Cloud SQL), update `server/db/connection.ts` with `pg` / `knex` / Prisma pooling and point `DATABASE_URL` to the Postgres host.

---

## 4. User Acceptance Testing (UAT) Checklist

- [x] **Dashboard Overview**: 5 metric cards, production output chart, machine status donut gauge, inventory alerts, and order pipeline render authentic data.
- [x] **Inventory & Stock Movements**: Raw material low-stock status triggers reorder alerts; issues transactionally reduce on-hand balances.
- [x] **Production & BOM**: Work orders track planned start/end, progress percentage, and version-controlled BOMs.
- [x] **Machines & OEE**: Operating machines (Running, Idle, Maintenance, Breakdown) reflect in utilization charts and downtime logs.
- [x] **CRM & Quotations**: Customer directory with GSTINs; quotations can be approved and converted into confirmed sales orders.
- [x] **Batch Traceability**: Bidirectional lookup for batches (`B-0017` / `B-0015`) traces upstream raw materials and downstream shipments.
- [x] **GST Invoicing**: Accurate CGST (9%) + SGST (9%) / IGST (18%) calculations, tax summaries, payment recording, and invoice preview.
- [x] **Procurement**: Purchase orders, inward goods receipts with lot number assignment, and supplier invoices.
- [x] **Admin & Audit**: User accounts, role-based permission templates, system settings, and audit logs.
- [x] **Automated Tests**: 100% test pass rate for critical manufacturing workflows (`npm test`).
