const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const db = require('../models/db');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { notifyNewComplaint } = require('../services/telegram');

// ── MULTER (rasm yuklash) ──
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `img_${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Faqat rasm formatlari qabul qilinadi (jpg, png, webp)'));
  }
});

// ── GET /api/complaints ── (barcha murojaatlar)
router.get('/', optionalAuth, (req, res) => {
  const { status, category, search, page = 1, limit = 20 } = req.query;
  const filters = {};
  if (status) filters.status = status;
  if (category) filters.category = category;
  if (search) filters.search = search;

  let list = db.getComplaints(filters);

  // Pagination
  const total = list.length;
  const start = (parseInt(page) - 1) * parseInt(limit);
  list = list.slice(start, start + parseInt(limit));

  // Foydalanuvchi ovoz bergan yoki bermaganini ko'rsatish
  const userId = req.user?.id;
  list = list.map(c => ({
    ...c,
    voters: undefined, // ichki ma'lumotni yashirish
    hasVoted: userId ? c.voters.includes(userId) : false
  }));

  res.json({ total, page: parseInt(page), data: list });
});

// ── GET /api/complaints/stats ──
router.get('/stats', (req, res) => {
  res.json(db.getStats());
});

// ── GET /api/complaints/:id ──
router.get('/:id', optionalAuth, (req, res) => {
  const c = db.findComplaintById(req.params.id);
  if (!c) return res.status(404).json({ error: 'Murojaat topilmadi' });
  const userId = req.user?.id;
  res.json({
    ...c,
    voters: undefined,
    hasVoted: userId ? c.voters.includes(userId) : false
  });
});

// ── POST /api/complaints ── (yangi murojaat — loginsiz)
router.post('/', upload.single('image'), [
  body('name').trim().notEmpty().withMessage('Ism kiritilishi shart'),
  body('title').trim().notEmpty().withMessage('Sarlavha kiritilishi shart'),
  body('category').notEmpty().withMessage('Toifa tanlanishi shart'),
  body('location').trim().notEmpty().withMessage('Joylashuv kiritilishi shart'),
  body('description').trim().isLength({ min: 10 }).withMessage("Tavsif kamida 10 belgi bo'lsin"),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, title, category, location, description } = req.body;
  const imageUrl = req.file
    ? `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`
    : null;

  const complaint = db.createComplaint({
    userId: null,
    name, title, category, location, description,
    image: imageUrl
  });

  // Telegram ga xabar yuborish
  notifyNewComplaint(complaint).catch(err => {
    console.error('Telegram xabar yuborishda xato:', err.message);
  });

  res.status(201).json({
    message: 'Murojaat muvaffaqiyatli yuborildi!',
    complaint: { ...complaint, voters: undefined, hasVoted: false }
  });
});

// ── POST /api/complaints/:id/upvote ──
router.post('/:id/upvote', requireAuth, (req, res) => {
  const c = db.toggleUpvote(req.params.id, req.user.id);
  if (!c) return res.status(404).json({ error: 'Murojaat topilmadi' });
  res.json({
    upvotes: c.upvotes,
    hasVoted: c.voters.includes(req.user.id)
  });
});

module.exports = router;
