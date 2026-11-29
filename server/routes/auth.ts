import { Router } from 'express';
import { db, runTransaction } from '../db/connection.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { logAudit } from '../middleware/audit.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'maruti-polymers-secure-jwt-key-2025';

// Login route
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user: any = db.prepare('SELECT * FROM users WHERE (username = ? OR email = ?) AND is_active = 1').get(username.trim().toLowerCase(), username.trim().toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or user account is inactive' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    const nowFormatted = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
    db.prepare('UPDATE users SET last_login = ? WHERE id = ?').run(nowFormatted, user.id);

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, fullName: user.full_name },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    logAudit(user.full_name, 'Created', 'Authentication', user.id, `User logged in: ${user.username}`, user.id);

    return res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
        department: user.department || 'Operations',
        phone: user.phone,
        avatarColor: user.avatar_color || '#10243A',
        avatarUrl: user.avatar_url || null,
        isActive: user.is_active === 1,
        lastLogin: nowFormatted
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Current user profile
router.get('/me', (req, res) => {
  const authHeader = req.headers.authorization;
  let targetUserId = 'USR-01';

  if (authHeader) {
    try {
      const token = authHeader.replace('Bearer ', '');
      const decoded: any = jwt.verify(token, JWT_SECRET);
      if (decoded?.id) targetUserId = decoded.id;
    } catch (e) {
      // Fallback to primary admin USR-01
    }
  }

  const user: any = db.prepare(`
    SELECT 
      id, 
      username, 
      email, 
      full_name as fullName, 
      role, 
      COALESCE(department, 'IT') as department, 
      phone, 
      COALESCE(avatar_color, '#10243A') as avatarColor,
      avatar_url as avatarUrl,
      is_active as isActive,
      COALESCE(last_login, '15 Oct 2025, 10:24 AM') as lastLogin
    FROM users 
    WHERE id = ?
  `).get(targetUserId);

  if (!user) {
    // If not found, return first active admin
    const firstAdmin: any = db.prepare('SELECT id, username, email, full_name as fullName, role, department, phone, avatar_color as avatarColor, is_active as isActive, last_login as lastLogin FROM users LIMIT 1').get();
    return res.json({ user: firstAdmin });
  }

  return res.json({ user });
});

// PUT update personal profile
router.put('/profile', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    let userId = 'USR-01';
    if (authHeader) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const decoded: any = jwt.verify(token, JWT_SECRET);
        if (decoded?.id) userId = decoded.id;
      } catch (e) {}
    }

    const { fullName, email, phone } = req.body;
    if (!fullName || !email) {
      return res.status(400).json({ error: 'Full name and email are required.' });
    }

    // Check email uniqueness
    const conflict = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(email.trim().toLowerCase(), userId);
    if (conflict) {
      return res.status(400).json({ error: `Email '${email}' is already in use by another account.` });
    }

    runTransaction(() => {
      db.prepare(`
        UPDATE users SET
          full_name = ?,
          email = ?,
          phone = ?,
          updated_at = datetime('now')
        WHERE id = ?
      `).run(fullName.trim(), email.trim().toLowerCase(), phone || '', userId);

      logAudit(fullName, 'Updated', 'Profile', userId, `Updated personal profile information`);
    });

    const updatedUser: any = db.prepare(`
      SELECT 
        id, 
        username, 
        email, 
        full_name as fullName, 
        role, 
        COALESCE(department, 'IT') as department, 
        phone, 
        COALESCE(avatar_color, '#10243A') as avatarColor,
        avatar_url as avatarUrl,
        is_active as isActive,
        COALESCE(last_login, '15 Oct 2025, 10:24 AM') as lastLogin
      FROM users WHERE id = ?
    `).get(userId);

    return res.json({ success: true, message: 'Profile updated successfully', user: updatedUser });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// POST change password
router.post('/change-password', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    let userId = 'USR-01';
    if (authHeader) {
      try {
        const token = authHeader.replace('Bearer ', '');
        const decoded: any = jwt.verify(token, JWT_SECRET);
        if (decoded?.id) userId = decoded.id;
      } catch (e) {}
    }

    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required.' });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: 'New password and confirm password do not match.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
    }

    const user: any = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isMatch = bcrypt.compareSync(currentPassword, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password does not match records.' });
    }

    const newHash = bcrypt.hashSync(newPassword, 10);

    runTransaction(() => {
      db.prepare("UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?").run(newHash, userId);
      logAudit(user.full_name, 'Updated', 'Authentication', userId, 'Changed account password successfully');
    });

    return res.json({ success: true, message: 'Password changed successfully.' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// All Users
router.get('/users', (req, res) => {
  const users = db.prepare('SELECT id, username, email, full_name as fullName, role, department, phone, is_active as isActive, created_at as createdAt FROM users ORDER BY full_name ASC').all();
  return res.json(users);
});

export default router;
