import { Router } from 'express';
import { db, runTransaction } from '../db/connection.js';
import { logAudit } from '../middleware/audit.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// GET all inspections
router.get('/inspections', (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = 'SELECT * FROM quality_inspections WHERE 1=1';
    const params: any[] = [];

    if (status && status !== 'All' && status !== 'All Inspection Results') {
      sql += ' AND result = ?';
      params.push(status);
    }

    if (search) {
      sql += ' AND (reference_id LIKE ? OR inspector_name LIKE ? OR inspection_type LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY rowid DESC';
    const inspections = db.prepare(sql).all(...params);
    return res.json(inspections);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST new inspection
router.post('/inspections', (req, res) => {
  try {
    const { inspection_type, reference_id, inspector_name, sample_size, wall_thickness_mm, weight_g, visual_defect_rate_pct, drop_test_result, result, hold_reason, corrective_action } = req.body;
    
    if (!inspection_type || !reference_id || !result) {
      return res.status(400).json({ error: 'Missing mandatory inspection details' });
    }

    const id = `QI-${uuidv4().substring(0, 6).toUpperCase()}`;
    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    runTransaction(() => {
      db.prepare(`
        INSERT INTO quality_inspections (id, inspection_type, reference_id, inspector_name, inspection_date, sample_size, wall_thickness_mm, weight_g, visual_defect_rate_pct, drop_test_result, seal_strength_pass, result, hold_reason, corrective_action, resolved_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        inspection_type,
        reference_id,
        inspector_name || 'Priya Sharma',
        today,
        Number(sample_size) || 10,
        wall_thickness_mm ? Number(wall_thickness_mm) : null,
        weight_g ? Number(weight_g) : null,
        visual_defect_rate_pct ? Number(visual_defect_rate_pct) : 0,
        drop_test_result || 'Passed',
        result === 'Pass' ? 1 : 0,
        result,
        hold_reason || null,
        corrective_action || null,
        result === 'Pass' ? today : null
      );

      // If finished goods batch inspection, update batch status
      if (inspection_type === 'Finished Goods Batch') {
        const batchNum = reference_id.replace('Batch ', '').trim();
        const batchStatus = result === 'Pass' ? 'Released' : (result === 'Hold' ? 'Quarantined' : 'Rejected');
        db.prepare('UPDATE production_batches SET status = ? WHERE batch_number = ?').run(batchStatus, batchNum);
      }

      logAudit(inspector_name || 'Priya Sharma', 'Quality Check', 'Quality Control', id, `Logged inspection for ${reference_id}: Result=${result}`);
    });

    return res.status(201).json({ success: true, id });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH release quality hold on a batch
router.patch('/release-hold/:batchNo', (req, res) => {
  try {
    const { batchNo } = req.params;
    const { corrective_notes, released_by } = req.body;

    const batch: any = db.prepare('SELECT * FROM production_batches WHERE batch_number = ?').get(batchNo);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });

    const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

    runTransaction(() => {
      // 1. Release batch
      db.prepare(`
        UPDATE production_batches 
        SET status = 'Released', release_date = ?, released_by = ?
        WHERE id = ?
      `).run(today, released_by || 'Priya Sharma', batch.id);

      // 2. Update inspection record
      db.prepare(`
        UPDATE quality_inspections
        SET result = 'Pass', resolved_date = ?, corrective_action = ?
        WHERE reference_id = ? OR reference_id = ?
      `).run(today, corrective_notes || 'Re-inspected and approved for release', batchNo, `Batch ${batchNo}`);

      logAudit(released_by || 'Priya Sharma', 'Released', 'Quality Control', batch.id, `Released Quality Hold on Batch ${batchNo}`);
    });

    return res.json({ success: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
