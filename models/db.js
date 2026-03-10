const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// ── IN-MEMORY DATABASE (JSON) ──
// Production uchun MongoDB yoki PostgreSQL bilan almashtiring

const db = {
  users: [
    {
      id: 'admin-001',
      name: 'Admin Adminov',
      login: 'admin',
      password: bcrypt.hashSync('admin123', 10),
      role: 'admin',      // 'admin' | 'user'
      phone: '+998901234567',
      createdAt: new Date('2025-01-01').toISOString()
    }
  ],

  complaints: [
    {
      id: uuidv4(),
      userId: 'admin-001',
      name: 'Bobur Karimov',
      title: "Yo'l buzilgan",
      category: "Yo'l muammosi",
      location: "Samarqand ko'chasi, 12",
      description: "Ko'chada katta chuqurlik bor, mashinalar shikastlanmoqda.",
      status: "Ko'rib chiqilmoqda",
      image: null,
      upvotes: 14,
      voters: [],
      createdAt: new Date('2025-06-01').toISOString(),
      updatedAt: new Date('2025-06-01').toISOString()
    },
    {
      id: uuidv4(),
      userId: null,
      name: 'Malika Yusupova',
      title: 'Chiroq ishlamayapti',
      category: 'Chiroq',
      location: "Navruz ko'chasi, 7-uy",
      description: "3 kundan beri ko'cha chirog'i yonmayapti, xavfli.",
      status: 'Yangi',
      image: null,
      upvotes: 8,
      voters: [],
      createdAt: new Date('2025-06-03').toISOString(),
      updatedAt: new Date('2025-06-03').toISOString()
    }
  ]
};

// ── HELPER METHODS ──

// USERS
db.findUserByLogin = (login) => db.users.find(u => u.login === login);
db.findUserById = (id) => db.users.find(u => u.id === id);
db.createUser = ({ name, login, password, phone }) => {
  const user = {
    id: uuidv4(),
    name, login,
    password: bcrypt.hashSync(password, 10),
    role: 'user',
    phone: phone || null,
    createdAt: new Date().toISOString()
  };
  db.users.push(user);
  return user;
};

// COMPLAINTS
db.getComplaints = (filters = {}) => {
  let list = [...db.complaints];
  if (filters.status) list = list.filter(c => c.status === filters.status);
  if (filters.category) list = list.filter(c => c.category.includes(filters.category));
  if (filters.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(c =>
      c.title.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q)
    );
  }
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

db.findComplaintById = (id) => db.complaints.find(c => c.id === id);

db.createComplaint = (data) => {
  const complaint = {
    id: uuidv4(),
    ...data,
    status: 'Yangi',
    upvotes: 0,
    voters: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.complaints.push(complaint);
  return complaint;
};

db.updateComplaintStatus = (id, status) => {
  const c = db.findComplaintById(id);
  if (!c) return null;
  c.status = status;
  c.updatedAt = new Date().toISOString();
  return c;
};

db.toggleUpvote = (id, userId) => {
  const c = db.findComplaintById(id);
  if (!c) return null;
  const idx = c.voters.indexOf(userId);
  if (idx === -1) { c.voters.push(userId); c.upvotes++; }
  else { c.voters.splice(idx, 1); c.upvotes--; }
  return c;
};

db.getStats = () => ({
  total: db.complaints.length,
  yangi: db.complaints.filter(c => c.status === 'Yangi').length,
  jarayonda: db.complaints.filter(c => c.status === "Ko'rib chiqilmoqda").length,
  hal: db.complaints.filter(c => c.status === 'Hal qilindi').length,
  rad: db.complaints.filter(c => c.status === 'Rad etildi').length
});

module.exports = db;
