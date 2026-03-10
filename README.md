# 🏙️ Smart City — Backend API

Node.js + Express + JWT asosidagi murojaat platformasi backend.

---

## 📁 Loyiha tuzilmasi

```
smart-city/
├── server.js              # Asosiy server
├── vercel.json            # Vercel deploy konfiguratsiyasi
├── .env.example           # Environment o'zgaruvchilar namunasi
├── models/
│   └── db.js              # JSON ma'lumotlar bazasi
├── middleware/
│   └── auth.js            # JWT middleware
├── routes/
│   ├── auth.js            # Login / Register
│   ├── complaints.js      # Murojaatlar CRUD
│   └── admin.js           # Admin panel API
└── uploads/               # Yuklangan rasmlar
```

---

## ⚡ Lokal ishga tushirish

```bash
# 1. O'rnatish
npm install

# 2. .env fayl yaratish
cp .env.example .env
# .env faylni oching va JWT_SECRET ni o'zgartiring

# 3. Ishga tushirish
npm run dev        # development (nodemon bilan)
npm start          # production
```

Server: `http://localhost:5000`

---

## 🌐 API Endpointlar

### Auth
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| POST | `/api/auth/register` | Ro'yxatdan o'tish |
| POST | `/api/auth/login` | Kirish (token olish) |
| GET | `/api/auth/me` | Joriy foydalanuvchi |

### Murojaatlar
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | `/api/complaints` | Barcha murojaatlar |
| GET | `/api/complaints/stats` | Statistika |
| GET | `/api/complaints/:id` | Bitta murojaat |
| POST | `/api/complaints` | Yangi murojaat (login kerak) |
| POST | `/api/complaints/:id/upvote` | Ovoz berish (login kerak) |

**Query parametrlar (GET /api/complaints):**
- `?status=Yangi` — statusga qarab filter
- `?category=Chiroq` — toifaga qarab
- `?search=yo'l` — qidiruv
- `?page=1&limit=20` — pagination

### Admin (faqat admin token bilan)
| Method | Endpoint | Tavsif |
|--------|----------|--------|
| GET | `/api/admin/complaints` | Barcha murojaatlar |
| PATCH | `/api/admin/complaints/:id/status` | Status o'zgartirish |
| DELETE | `/api/admin/complaints/:id` | O'chirish |
| GET | `/api/admin/stats` | To'liq statistika |
| GET | `/api/admin/users` | Foydalanuvchilar |

---

## 🔐 JWT Token ishlatish

Login yoki register qilganda `token` qaytariladi.
Keyingi so'rovlarda header'ga qo'shing:

```
Authorization: Bearer <token>
```

---

## 📤 Murojaat yuborish (misol)

```bash
# 1. Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"admin","password":"admin123"}'

# 2. Murojaat yuborish (tokenni almashtirib)
curl -X POST http://localhost:5000/api/complaints \
  -H "Authorization: Bearer TOKEN_BU_YERGA" \
  -F "title=Yo'l buzilgan" \
  -F "category=Yo'l muammosi" \
  -F "location=Navruz ko'chasi" \
  -F "description=Katta chuqurlik bor, tezda ta'mirlash kerak" \
  -F "image=@/path/to/photo.jpg"

# 3. Status o'zgartirish (admin)
curl -X PATCH http://localhost:5000/api/admin/complaints/ID \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"Hal qilindi"}'
```

---

## 🚀 Vercel'ga Deploy

```bash
# 1. Vercel CLI o'rnatish
npm install -g vercel

# 2. GitHub'ga push qiling
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/USERNAME/smart-city-backend.git
git push -u origin main

# 3. Vercel'ga ulash
vercel

# 4. Environment variables qo'shish (Vercel dashboard):
#    JWT_SECRET = (kuchli maxfiy kalit)
#    FRONTEND_URL = https://sizning-frontend.vercel.app
```

---

## ⚠️ Muhim eslatmalar

1. **JSON database** — hozir server xotirasida saqlanadi. Server qayta ishga tushsa ma'lumotlar o'chadi. Production uchun **MongoDB Atlas** (bepul) yoki **Supabase** (PostgreSQL) ga o'ting.

2. **Rasm saqlash** — hozir serverda saqlanadi. Vercel'da `/uploads` ishlaMASLIGI mumkin. Production uchun **Cloudinary** yoki **AWS S3** ishlatish tavsiya etiladi.

3. **JWT_SECRET** — `.env` da o'zgartiring, GitHubga yuklamang!

---

## 🔜 Keyingi qadamlar

- [ ] MongoDB Atlas ulash (bepul 512MB)
- [ ] Cloudinary rasm saqlash
- [ ] Email bildirishnoma (nodemailer)
- [ ] SMS (Eskiz.uz yoki Playmobile)
- [ ] Frontend bilan ulash

---

Default admin: `login: admin` | `parol: admin123`
