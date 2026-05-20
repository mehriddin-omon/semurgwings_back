# GENERAL.md — SemurgWings Overview

> **Loyihaning umumiy qismini tushunish uchun.** Barcha dokumentlar uchun markaziy kirish nuqtasi.

---

## 📌 SemurgWings nima?

**SemurgWings** — o'zbek tilida gapiruvchilar uchun ingliz tilini hissiyotli hikoyalar orqali o'rgatuvchi platforma.

- **Maqsad:** Dramatik, immersiv tajriba orqali ingliz tilini o'rgatish
- **Yondashuv:** O'zbek xalq ertaklari + sen qahramonsan (protagonist)
- **Gamifikatsiya:** XP, ranklar, yutuqlar, kunlik streak
- **O'lchash:** So'z boyligi, progress, mini-o'yinlar

---

## 📂 Dokumentlar xaritasi

| Fayl | Nima uchun o'qiladi |
|------|---------------------|
| `CLAUDE.md` | Tez navigatsiya, loyihaga kirish |
| `FRONTEND.md` | UI qurish: komponentlar, hooklar, sahifalar, animatsiyalar |
| `BACKEND.md` | Server logika: tRPC, DB schema, servislar, import CLI |
| `ARCHITECTURE.md` | Integratsiya: sistem diagrammasi, data flow, deployment |
| `DESIGN_SYSTEM.md` | Vizual: ranglar, tipografiya, komponent stillari |
| `uploads/semurgwings-v1-mvp.md` | Original vision: fazalar, scope, dizayn spek |

---

## 🏗️ Texnologiyalar

```
Frontend:          Next.js 15 + React 19 + TypeScript
Stil:              Tailwind CSS + CSS Variables
Server state:      TanStack Query
Client state:      Jotai
Animatsiya:        Framer Motion
Formalar:          React Hook Form + Zod
API:               tRPC (end-to-end type safety)
i18n:              next-intl (uz + en)

Backend:           Next.js Server Actions + tRPC
Ma'lumotlar bazasi: Supabase PostgreSQL
ORM:               Drizzle ORM
Autentifikatsiya:  Supabase Auth (Google OAuth)
Saqlash:           Supabase Storage
Audio TTS:         ElevenLabs API
Monitoring:        Sentry + PostHog
```

---

## 🔄 Ma'lumotlar oqimi (High level)

```
1. Foydalanuvchi sahifani ochadi
2. Frontend → tRPC → Backend → Drizzle → Supabase PostgreSQL
3. Backend sahna ma'lumotlarini qaytaradi
4. Frontend: rasm, dialoglar, audio, tanlovlar render qilinadi
5. Foydalanuvchi tanlov beradi
6. Backend: progress saqlanadi, XP va yutuqlar hisoblanadi
7. Frontend: optimistik yangilanish + toast
```

---

## 🔐 Autentifikatsiya

```
Login (Google OAuth) → Supabase session (httpOnly cookie)
  → Middleware himoyasi (/app/*, /tale/*, /admin/*)
  → Birinchi kirish: /onboarding (ism + daraja)
  → Qaytuvchi: /dashboard
```

---

## 💡 Qaysi hujjatni o'qish kerak?

| Vazifa | Hujjat |
|--------|--------|
| Yangi sahifa yoki komponent | `FRONTEND.md` |
| tRPC router yoki DB query | `BACKEND.md` |
| Servis (XP, achievement, audio) | `BACKEND.md` |
| Dizayn tokenlar, ranglar, stil | `DESIGN_SYSTEM.md` |
| Sistem diagrammasi, deployment | `ARCHITECTURE.md` |
| Loyihaning umumiy vision | `uploads/semurgwings-v1-mvp.md` |
