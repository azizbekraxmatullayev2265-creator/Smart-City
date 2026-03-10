const router = require('express').Router();
const db = require('../models/db');
const { requireAdmin } = require('../middleware/auth');

const VALID_STATUSES = ['Yangi', "Ko'rib chiqilmoqda", 'Hal qilindi', 'Rad etildi'];

// ── GET /api/admin/complaints ── (barcha murojaatlar, filter bilan)
router.get('/complaints', requireAdmin, (req, res) => {
  const { status, category, search } = req.query;
  const filters = {};
  if (status) filters.status = status;
  if (category) filters.category = category;
  if (search) filters.search = search;

  const list = db.getComplaints(filters).map(c => ({
    ...c, voters: undefined
  }));

  res.json({ total: list.length, data: list });
});

// ── PATCH /api/admin/complaints/:id/status ── (status o'zgartirish)
router.patch('/complaints/:id/status', requireAdmin, (req, res) => {
  const { status } = req.body;

  if (!status || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      error: 'Noto\'g\'ri status',
      valid: VALID_STATUSES
    });
  }

  const c = db.updateComplaintStatus(req.params.id, status);
  if (!c) return res.status(404).json({ error: 'Murojaat topilmadi' });

  res.json({
    message: `Status "${status}" ga o'zgartirildi`,
    complaint: { ...c, voters: undefined }
  });
});

// ── GET /api/admin/stats ──
router.get('/stats', requireAdmin, (req, res) => {
  const stats = db.getStats();
  const users = db.users.length;
  res.json({ ...stats, users });
});

// ── GET /api/admin/users ──
router.get('/users', requireAdmin, (req, res) => {
  const users = db.users.map(u => ({
    id: u.id, name: u.name, login: u.login,
    role: u.role, phone: u.phone, createdAt: u.createdAt
  }));
  res.json({ total: users.length, data: users });
});

// ── DELETE /api/admin/complaints/:id ──
router.delete('/complaints/:id', requireAdmin, (req, res) => {
  const idx = db.complaints.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Murojaat topilmadi' });
  db.complaints.splice(idx, 1);
  res.json({ message: 'Murojaat o\'chirildi' });
});

module.exports = router;
