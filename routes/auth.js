const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const db = require('../models/db');
const { generateToken, requireAuth } = require('../middleware/auth');

// ── POST /api/auth/register ──
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Ism kiritilishi shart'),
  body('login').trim().isLength({ min: 3 }).withMessage('Login kamida 3 belgi'),
  body('password').isLength({ min: 6 }).withMessage('Parol kamida 6 belgi'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, login, password, phone } = req.body;

  // Login band emasligini tekshirish
  if (db.findUserByLogin(login)) {
    return res.status(409).json({ error: 'Bu login band. Boshqa login tanlang.' });
  }

  const user = db.createUser({ name, login, password, phone });
  const token = generateToken(user);

  res.status(201).json({
    message: "Ro'yxatdan o'tish muvaffaqiyatli!",
    token,
    user: {
      id: user.id,
      name: user.name,
      login: user.login,
      role: user.role
    }
  });
});

// ── POST /api/auth/login ──
router.post('/login', [
  body('login').trim().notEmpty().withMessage('Login kiritilishi shart'),
  body('password').notEmpty().withMessage('Parol kiritilishi shart'),
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { login, password } = req.body;
  const user = db.findUserByLogin(login);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Login yoki parol noto'g'ri" });
  }

  const token = generateToken(user);

  res.json({
    message: 'Kirish muvaffaqiyatli!',
    token,
    user: {
      id: user.id,
      name: user.name,
      login: user.login,
      role: user.role
    }
  });
});

// ── GET /api/auth/me ── (token tekshirish)
router.get('/me', requireAuth, (req, res) => {
  const user = db.findUserById(req.user.id);
  if (!user) return res.status(404).json({ error: 'Foydalanuvchi topilmadi' });
  res.json({
    id: user.id,
    name: user.name,
    login: user.login,
    role: user.role,
    phone: user.phone,
    createdAt: user.createdAt
  });
});

module.exports = router;
