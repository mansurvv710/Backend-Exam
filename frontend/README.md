# Kutubxona — Frontend

`Backend-Exam` loyihasi uchun React + Vite + Tailwind CSS frontend.

## Talab

Backend `http://localhost:3001` da ishlab turishi kerak (asosiy papkada `npm run dev`).

## Ishga tushirish

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- API manzili: `.env.development` dagi `VITE_API_URL` (default `http://localhost:3001`)
- Production (Vercel) uchun `VITE_API_URL` muhit o'zgaruvchisini deploy qilingan backend manziliga o'rnating

## Kirish

- Admin: `.env` dagi `ADMIN_EMAIL` / `ADMIN_PASSWORD` (login sahifasidagi demo hisob bilan bir xil)
- Yoki ro'yxatdan o'ting — yangi foydalanuvchi `librarian` roli bilan yaratiladi

## Sahifalar

| Yo'l | Sahifa |
|------|--------|
| `/login`, `/register` | Kirish va ro'yxatdan o'tish |
| `/` | Dashboard — statistika va oxirgi kitoblar |
| `/books` | Kitoblar ro'yxati + qo'shish/tahrirlash/o'chirish |
| `/books/:id` | Kitob tafsiloti |
| `/authors` | Mualliflar ro'yxati + qo'shish/tahrirlash/o'chirish |
| `/authors/:id` | Muallif tafsiloti va uning kitoblari |
| `/users` | Foydalanuvchilar (faqat admin) |

## Build

```bash
npm run build
```
