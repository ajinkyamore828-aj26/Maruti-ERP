import { Router } from 'express';
import { db, runTransaction } from '../db/connection.js';
import { logAudit } from '../middleware/audit.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET all machines
router.get('/', (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = 'SELECT * FROM machines WHERE 1=1';
    const params: any[] = [];

    if (status && status !== 'All Status') {
      sql += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (machine_code LIKE ? OR machine_name LIKE ? OR type LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY machine_code ASC';
    const machines = db.prepare(sql).all(...params);
    return res.json(machines);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST add machine
router.post('/', (req, res) => {
  try {
    const { machine_code, machine_name, type, hourly_capacity } = req.body;
    if (!machine_code || !machine_name || !type) {
      return res.status(400).json({ error: 'Missing mandatory machine parameters' });
    }

    const id = `MCH-${uuidv4().substring(0, 6).toUpperCase()}`;

    runTransaction(() => {
      db.prepare(`
        INSERT INTO machines (id, machine_code, machine_name, type, status, utilization_pct, last_maintenance, next_maintenance, hourly_capacity)
        VALUES (?, ?, ?, ?, 'Idle', 0, 'Today', '30 Days', ?)
      `).run(id, machine_code, machine_name, type, Number(hourly_capacity) || 2000);

      logAudit('Krishnat Patil', 'Created', 'Machine', id, `Added machine ${machine_code} (${machine_name})`);
    });

    return res.status(201).json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH machine status
router.patch('/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status, reason, remarks } = req.body;

    const machine: any = db.prepare('SELECT * FROM machines WHERE id = ?').get(id);
    if (!machine) return res.status(404).json({ error: 'Machine not found' });

    runTransaction(() => {
      let utilization = machine.utilization_pct;
      if (status === 'Breakdown' || status === 'Maintenance' || status === 'Idle') {
        utilization = 0;
      } else if (status === 'Running' && utilization === 0) {
        utilization = 75;
      }

      db.prepare('UPDATE machines SET status = ?, utilization_pct = ? WHERE id = ?').run(status, utilization, id);

      if ((status === 'Breakdown' || status === 'Maintenance') && reason) {
        const dtId = `DT-${uuidv4().substring(0, 6)}`;
        db.prepare(`
          INSERT INTO machine_downtime_logs (id, machine_id, reason, duration_minutes, recorded_date, status, remarks)
          VALUES (?, ?, ?, 60, 'Today', 'Ongoing', ?)
        `).run(dtId, id, reason, remarks || '');
      }

      logAudit('Rohit Deshmukh', 'Updated', 'Machine', id, `Updated machine ${machine.machine_code} status to ${status}`);
    });

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET downtime logs
router.get('/downtime', (req, res) => {
  try {
    const logs = db.prepare(`
      SELECT d.*, m.machine_code, m.machine_name
      FROM machine_downtime_logs d
      JOIN machines m ON d.machine_id = m.id
      ORDER BY d.rowid DESC
      LIMIT 20
    `).all();
    return res.json(logs);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST record downtime
router.post('/downtime', (req, res) => {
  try {
    const { machine_id, reason, duration_minutes, remarks } = req.body;
    if (!machine_id || !reason) {
      return res.status(400).json({ error: 'Missing machine or reason' });
    }

    const id = `DT-${uuidv4().substring(0, 6)}`;
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });

    runTransaction(() => {
      db.prepare(`
        INSERT INTO machine_downtime_logs (id, machine_id, reason, duration_minutes, recorded_date, status, remarks)
        VALUES (?, ?, ?, ?, ?, 'Resolved', ?)
      `).run(id, machine_id, reason, Number(duration_minutes) || 30, today, remarks || '');

      logAudit('Rohit Deshmukh', 'Created', 'Machine', machine_id, `Logged downtime: ${reason} (${duration_minutes}m)`);
    });

    return res.status(201).json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// GET machine utilization chart data
router.get('/utilization-chart', (req, res) => {
  const { status, search } = req.query;

  let chartData = [
    { machine: 'M-01', name: 'Thermoforming Line 1', status: 'Running', running: 78, idle: 12, maintenance: 5, breakdown: 5 },
    { machine: 'M-02', name: 'Thermoforming Line 2', status: 'Running', running: 82, idle: 10, maintenance: 5, breakdown: 3 },
    { machine: 'M-03', name: 'Injection Molding Line 1', status: 'Running', running: 65, idle: 25, maintenance: 10, breakdown: 0 },
    { machine: 'M-04', name: 'Injection Molding Line 2', status: 'Maintenance', running: 0, idle: 15, maintenance: 85, breakdown: 0 },
    { machine: 'M-05', name: 'Cutting Tools M-05', status: 'Idle', running: 0, idle: 90, maintenance: 10, breakdown: 0 },
    { machine: 'M-06', name: 'Printing Line M-06', status: 'Breakdown', running: 0, idle: 10, maintenance: 15, breakdown: 75 }
  ];

  if (status && status !== 'All Status') {
    chartData = chartData.filter(item => item.status === status);
  }

  if (search) {
    const s = String(search).toLowerCase();
    chartData = chartData.filter(item => 
      item.machine.toLowerCase().includes(s) || 
      item.name.toLowerCase().includes(s)
    );
  }

  return res.json(chartData);
});

export default router;
