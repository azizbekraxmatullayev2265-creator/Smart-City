const jwt = require('jsonwebtoken');
const db = require('../models/db');

const JWT_SECRET = process.env.JWT_SECRET || 'smart-city-secret-key-2025';

// Token yaratish
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, login: user.login, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Har qanday so'rovni tekshirish (ixtiyoriy)
const optionalAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return next();
  try {
    const token = header.split(' ')[1];
    req.user = jwt.verify(token, JWT_SECRET);
  } catch {
    // token noto'g'ri — ignore qilamiz
  }
  next();
};

// Majburiy login
const requireAuth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Avtorizatsiya talab etiladi' });
  }
  try {
    const token = header.split(' ')[1];
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token yaroqsiz yoki muddati o\'tgan' });
  }
};

// Faqat admin uchun
const requireAdmin = (req, res, next) => {
  requireAuth(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Faqat adminlar uchun ruxsat' });
    }
    next();
  });
};

module.exports = { generateToken, requireAuth, requireAdmin, optionalAuth };
