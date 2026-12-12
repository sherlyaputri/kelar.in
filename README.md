# Kelar.in

Marketplace freelance mahasiswa lintas jurusan dengan sistem rekening bersama (escrow). Lihat [PROJECT_PLAN.md](PROJECT_PLAN.md).

## Setup

1. Isi `.env`:
   - `DATABASE_URL` — PostgreSQL ≥ 15 (mis. Supabase)
   - `SESSION_SECRET` — string acak ≥ 32 karakter untuk menandatangani cookie login
   - `PAYMENT_BANK_NAME`, `PAYMENT_ACCOUNT_NUMBER`, `PAYMENT_ACCOUNT_NAME` — rekening tujuan transfer client
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD` — akun admin yang dibuat saat seed
   - `DATABASE_POOL_MAX` (opsional) — batas koneksi pool, mis. `1` di belakang transaction pooler
2. `npm install`
3. `npm run db:init` — buat tabel dari `src/prisma/contract.prisma`
4. `npm run db:seed` — isi kategori layanan + akun admin
5. `npm run dev` → http://localhost:3000

## Fitur

| Halaman | Fungsi |
| --- | --- |
| `/register`, `/login` | Daftar (pilih Client/Freelancer) & masuk; sesi cookie HMAC, password scrypt |
| `/dashboard` | Ringkasan pesanan per peran, proyek (client), jasa & penawaran (freelancer) |
| `/dashboard/profil` | Profil, rekening pencairan, portofolio |
| `/jasa`, `/jasa/[id]`, `/jasa/baru` | Katalog jasa (cari & filter), detail + pesan, pasang jasa |
| `/proyek`, `/proyek/[id]`, `/proyek/baru` | Posting proyek, bidding, pilih penawaran → pesanan |
| `/pesanan/[id]` | Ruang kerja: bukti bayar, kerja, kirim hasil, revisi (maks 3), selesai, sengketa, diskusi, ulasan |
| `/admin` | Verifikasi pembayaran, putuskan sengketa, payout, ringkasan dana |

Unggah file belum memakai object storage: bukti transfer & hasil kerja dikirim sebagai link (Google Drive, dll).

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
