# Dokumentasi & Rencana Proyek: Kelar.in

> **Platform Marketplace Freelance Mahasiswa Lintas Jurusan dengan Sistem Rekening Bersama (Escrow)**

---

## 1. Ringkasan Proyek

**Kelar.in** adalah platform berbasis web yang mempertemukan mahasiswa yang membutuhkan bantuan pengerjaan proyek/tugas (**Client**) dengan mahasiswa atau talenta yang memiliki keahlian di bidang tertentu (**Freelancer**), dengan **Admin (Kelar.in)** bertindak sebagai perantara terpercaya yang mengelola keamanan transaksi (sistem *escrow* / rekening bersama).

### Masalah yang Diselesaikan
- **Bagi Client (Pemesan):** Sulit mencari freelancer terpercaya yang paham konteks jurusan kuliah dan takut tertipu (sudah transfer, tapi hasil tidak sesuai atau freelancer kabur).
- **Bagi Freelancer (Pengerja):** Sulit mendapat klien secara konsisten dan takut tidak dibayar setelah pekerjaan selesai dikerjakan (*hit and run*).
- **Solusi Kelar.in:** Menyediakan wadah lintas kategori dengan sistem pembayaran satu pintu melalui Admin, sehingga kedua belah pihak terlindungi.

### Kategori Layanan (Lintas Jurusan)
- **IT & Komputer:** Web/Mobile Dev, UI/UX, Debugging, Data Science, Machine Learning, Jaringan.
- **Teknik Sipil & Arsitektur:** AutoCAD, SketchUp, RAB, Struktur Bangunan, Pemodelan 3D/Rendering.
- **Desain & Multimedia:** Desain Grafis, Video Editing, Presentasi (PPT), Ilustrasi, Fotografi.
- **Ekonomi, Bisnis & Sosial:** Olah Data Statistik (SPSS/R/Python), Analisis Keuangan, Pemasaran, Transkripsi.
- **Umum & Akademik:** Proofreading, Penerjemahan, Formatting Dokumen/Layout, Pembuatan CV/Portofolio.

---

## 2. Peran Pengguna (User Roles)

| Peran | Deskripsi | Hak Akses Utama |
| :--- | :--- | :--- |
| **Client** (Pemilik Tugas) | Mahasiswa yang membutuhkan jasa pengerjaan proyek/tugas. | Membuat pesanan/posting tugas, memilih freelancer, membayar ke rekening Admin, memantau progres, meminta revisi, menyetujui hasil akhir, memberi rating. |
| **Freelancer** (Pengerja) | Mahasiswa/talenta yang mengerjakan tugas sesuai keahliannya. | Membuat profil & portofolio, mengambil/melamar tugas (atau menawarkan paket jasa), mengunggah hasil pekerjaan, mengajukan pencairan dana (*payout*) setelah selesai. |
| **Admin** (Perantara / Owner) | Pemilik platform Kelar.in yang mengelola sistem dan alur dana. | Memverifikasi pembayaran masuk dari Client, memantau transaksi, menjadi penengah jika terjadi sengketa (*dispute*), memotong komisi platform, dan mentransfer dana ke Freelancer. |

---

## 3. Logika Sistem Pembayaran (Escrow / Rekening Bersama)

Inti dari sistem ini adalah **uang tidak pernah langsung berpindah dari Client ke Freelancer**. Semua uang ditahan sementara (*hold*) oleh Admin sampai pekerjaan benar-benar selesai dan disetujui.

### ⚠️ Catatan Penting: Urutan Bayar vs Kerjakan
Ada dua pendekatan alur:
1. **Freelancer kerja dulu, baru Client bayar ke Admin (Berisiko Tinggi):**
   - *Risiko:* Jika Freelancer sudah selesai bekerja lalu Client menghilang/membatalkan sepihak, Freelancer rugi waktu dan tenaga.
2. **Client bayar/deposit dulu ke Admin (Escrow), baru Freelancer kerja (Direkomendasikan — Standar Industri):**
   - *Alur:* Client & Freelancer sepakat harga → Client transfer ke Admin → Admin konfirmasi uang sudah aman di rekening Admin → Freelancer mulai bekerja dengan tenang → Hasil diunggah & disetujui Client → Admin mencairkan uang ke Freelancer (dipotong biaya admin).
   - *Keamanan Ganda:* Jika Freelancer tidak menyelesaikan pekerjaan, Admin tinggal mengembalikan uang (*refund*) ke Client.

### Diagram Alur Transaksi (Hybrid Model → Escrow Flow)

Baik pesanan lewat **Posting Tugas (Bidding)** maupun **Katalog Jasa (Direct Order)** akan bermuara pada **1 sistem Order & Escrow yang sama**:

```mermaid
sequenceDiagram
    actor C as Client (Pemesan)
    participant S as Sistem Kelar.in
    actor A as Admin (Escrow)
    actor F as Freelancer

    alt Jalur A: Posting Tugas (Bidding / Butuh Cepat)
        C->>S: 1a. Posting Tugas (Budget & Deadline)
        F->>S: 2a. Ajukan Penawaran (Bid) + Link Portofolio
        C->>S: 3a. Pilih Freelancer & Sepakati Harga
    else Jalur B: Katalog Jasa (Direct Order)
        F->>S: 1b. Pasang Katalog Jasa & Portofolio
        C->>S: 2b. Pilih Paket Jasa & Klik "Pesan"
        F->>S: 3b. Konfirmasi Terima Pesanan
    end

    Note over C,F: Kedua jalur menghasilkan 1 Order yang sama
    C->>A: 4. Transfer Pembayaran ke Rekening Admin
    A->>S: 5. Verifikasi Pembayaran (Status: Dana Ditahan / Escrow)
    S-->>F: 6. Notifikasi: Pembayaran Aman, Silakan Mulai Kerja
    F->>S: 7. Kerjakan & Upload Hasil Pekerjaan (Deliverable)
    S-->>C: 8. Review Hasil Pekerjaan
    alt Perlu Revisi
        C->>S: Minta Revisi (Sesuai batas revisi)
        S-->>F: Perbaiki & Upload Ulang
    else Hasil Disetujui
        C->>S: 9. Klik "Pesanan Selesai"
        S-->>A: 10. Notifikasi: Siap Dicairkan ke Freelancer
        A->>F: 11. Transfer Dana (Total - Biaya Admin/Komisi)
        A->>S: 12. Upload Bukti Transfer Payout (Status: Selesai)
    end
```

### Siklus Status Pesanan (Order State Machine)

```mermaid
stateDiagram-v2
    [*] --> OPEN : Client posting tugas
    OPEN --> WAITING_PAYMENT : Client pilih Freelancer
    WAITING_PAYMENT --> PAID_ESCROW : Admin verifikasi transfer Client
    WAITING_PAYMENT --> CANCELLED : Client tidak bayar melewati batas waktu
    PAID_ESCROW --> IN_PROGRESS : Freelancer mulai mengerjakan
    IN_PROGRESS --> IN_REVIEW : Freelancer upload hasil kerja
    IN_REVIEW --> REVISION : Client minta revisi
    REVISION --> IN_REVIEW : Freelancer upload hasil revisi
    IN_REVIEW --> COMPLETED : Client setujui hasil / Auto-complete (misal 3x24 jam)
    IN_REVIEW --> DISPUTED : Ada komplain tidak sepakat
    DISPUTED --> COMPLETED : Admin putuskan bayar ke Freelancer
    DISPUTED --> REFUNDED : Admin putuskan refund ke Client
    COMPLETED --> PAID_OUT : Admin transfer uang ke Freelancer
    PAID_OUT --> [*]
```

### Skema Pembagian Dana (Contoh Perhitungan)
Misalkan harga proyek yang disepakati adalah **Rp 100.000** dengan komisi platform **10%**:
- **Client membayar ke Admin:** Rp 100.000 (atau ditambah kode unik / biaya transfer jika manual).
- **Pendapatan Platform (Admin Fee 10%):** Rp 10.000.
- **Pencairan (Payout) ke Freelancer:** Rp 90.000.

> **Tips untuk MVP (Tahap Awal):** Gunakan **Transfer Bank / QRIS Manual + Upload Bukti Transfer** yang diverifikasi Admin. Setelah transaksi ramai, baru integrasikan Payment Gateway otomatis (seperti Midtrans / Xendit / Tripay) untuk pembayaran masuk, dan Disbursement API untuk transfer otomatis ke Freelancer.

---

## 4. Fitur Utama (MVP vs Pengembangan Lanjut)

### Fase 1: MVP (Minimum Viable Product)
Fokus agar kedua model order (**Hybrid**) dan sistem **Escrow** bisa berjalan aman dari awal sampai akhir.

1. **Autentikasi & Profil Freelancer (Trust Builder)**
   - Register / Login dengan pilihan role (Client atau Freelancer).
   - Profil Freelancer lengkap: Jurusan/Kampus, Keahlian, **Galeri Portofolio** (gambar/file contoh karya sebelumnya), Info Rekening Bank / E-Wallet (untuk menerima *payout*), serta Rating rata-rata.
2. **Model Order A — Posting Tugas / Bidding (Untuk Client yang Butuh Cepat)**
   - Client membuat posting tugas (Judul, Kategori, Deskripsi, Deadline, Budget, Lampiran).
   - Freelancer mencari tugas berdasarkan kategori dan mengajukan penawaran (harga, estimasi waktu, dan catatan singkat).
   - Client bisa langsung mengklik profil & portofolio Freelancer pelamar sebelum memilih 1 Freelancer.
3. **Model Order B — Katalog Jasa (Untuk Memilih Freelancer Berdasar Portofolio)**
   - Freelancer memajang daftar jasa siap pesan (Judul Jasa, Kategori, Deskripsi, Harga Mulai/Tetap, Estimasi Pengerjaan, dan Sampel Hasil Kerja).
   - Client bisa menelusuri katalog jasa berdasarkan kategori jurusan, melihat portofolio & ulasan, lalu langsung klik **"Pesan Jasa"** dengan mengisi brief tugasnya.
4. **Pembayaran Escrow Manual (Satu Sistem untuk Keduanya)**
   - Halaman instruksi transfer ke rekening Admin (BCA/BRI/Mandiri/QRIS).
   - Form upload bukti transfer oleh Client.
   - Panel Admin untuk tombol **Approve Pembayaran** atau **Tolak**.
5. **Ruang Kerja Sederhana (Order Workspace)**
   - Kolom diskusi/komentar per pesanan antara Client & Freelancer.
   - Fitur upload file hasil kerja (Deliverable) dan tombol **Minta Revisi** / **Terima & Selesaikan**.
6. **Pencairan Dana (Payout) & Dashboard Admin**
   - Daftar pesanan yang sudah `COMPLETED` dan menunggu dibayar ke Freelancer.
   - Informasi nominal bersih (sudah dipotong komisi) dan nomor rekening Freelancer.
   - Admin upload bukti transfer pencairan → status berubah menjadi `PAID_OUT`.
   - Ringkasan keuangan: Total Uang Ditahan (Escrow), Total Sudah Dicairkan, Total Pendapatan Komisi.
7. **Rating & Ulasan**
   - Client memberi bintang (1–5) dan ulasan ke Freelancer setelah transaksi selesai.

### Fase 2: Pengembangan Menengah
- **Paket Bertingkat di Katalog Jasa:** Tiap jasa bisa punya paket *Basic / Standard / Premium* (seperti Fiverr).
- **Integrasi Payment Gateway (Midtrans / Xendit / Tripay):** Verifikasi pembayaran masuk otomatis tanpa cek mutasi manual.
- **Auto-Complete Timer:** Jika Client tidak merespons hasil kerja dalam 3x24 jam, pesanan otomatis selesai agar uang Freelancer tidak tertahan selamanya.
- **Sistem Dispute / Komplain:** Form laporan resmi yang masuk ke Admin jika terjadi masalah.

### Fase 3: Scaling
- **Verifikasi Mahasiswa:** Badge "Mahasiswa Terverifikasi" menggunakan email `.ac.id` atau upload KTM.
- **Sistem Saldo / Wallet Internal:** Freelancer mengumpulkan saldo di akun dan bisa tarik dana (*withdraw*) kapan saja.
- **Notifikasi WhatsApp / Email:** Pengingat otomatis saat ada pembayaran, revisi, atau pencairan dana.

---

## 5. Rancangan Database (Gambaran Awal)

Entitas/tabel utama yang dibutuhkan:

1. `users`: `id`, `name`, `email`, `password`, `role` (`client` | `freelancer` | `admin`), `university`, `major`, `bio`, `bank_name`, `bank_account_number`, `bank_account_name`, `created_at`
2. `categories`: `id`, `name`, `slug`, `description` (IT, Sipil, Desain, Ekonomi, dll.)
3. `portfolios` *(Karya Freelancer untuk membangun kepercayaan)*: `id`, `freelancer_id`, `category_id`, `title`, `description`, `image_url`, `project_link`, `created_at`
4. `services` *(Katalog Jasa Freelancer — Jalur B)*: `id`, `freelancer_id`, `category_id`, `title`, `description`, `price`, `estimated_days`, `thumbnail_url`, `is_active`, `created_at`
5. `projects` *(Posting Tugas Client — Jalur A)*: `id`, `client_id`, `category_id`, `title`, `description`, `budget_min`, `budget_max`, `deadline`, `status`, `created_at`
6. `proposals` *(Lamaran/Bid Freelancer pada `projects`)*: `id`, `project_id`, `freelancer_id`, `bid_amount`, `cover_letter`, `estimated_days`, `status` (`pending` | `accepted` | `rejected`)
7. `orders` *(Muara tunggal dari `projects` maupun `services`)*: `id`, `order_type` (`project` | `service`), `project_id` *(nullable)*, `service_id` *(nullable)*, `client_id`, `freelancer_id`, `brief_notes`, `agreed_price`, `admin_fee`, `freelancer_net_amount`, `status`, `revision_count`, `completed_at`
8. `payments` *(Uang masuk dari Client ke Admin)*: `id`, `order_id`, `amount`, `proof_image_url`, `status` (`pending` | `verified` | `rejected`), `verified_by`, `verified_at`
9. `payouts` *(Uang keluar dari Admin ke Freelancer)*: `id`, `order_id`, `freelancer_id`, `amount`, `bank_details_snapshot`, `proof_image_url`, `status` (`pending` | `transferred`), `transferred_at`
10. `order_messages`: `id`, `order_id`, `sender_id`, `message`, `attachment_url`, `created_at`
11. `reviews`: `id`, `order_id`, `reviewer_id`, `reviewee_id`, `rating`, `comment`, `created_at`

---

## 6. Tech Stack & Arsitektur Deployment (Dipilih)

### Stack Aplikasi
- **Framework:** Next.js (App Router) + TypeScript
- **Styling & UI:** Tailwind CSS + shadcn/ui
- **Database & ORM:** PostgreSQL + Prisma ORM (mendukung transaksi ACID untuk keamanan Escrow)
- **Autentikasi:** Auth.js / NextAuth (multi-role: `client`, `freelancer`, `admin`)
- **Object Storage:** Cloudflare R2 / S3-compatible (terpisah dari server aplikasi untuk portofolio, bukti transfer, dan file hasil kerja)

### Strategi Deployment
- **Fase MVP (Cepat & Hemat):** Vercel (aplikasi) + Neon/Supabase (PostgreSQL) + Cloudflare R2 (storage).
- **Fase Produksi Stabil (Jangka Panjang):** VPS (DigitalOcean/Hetzner/VPS Lokal) menggunakan Docker + Coolify, diproteksi Cloudflare (SSL & DDoS), dengan backup harian otomatis ke object storage dan monitoring (Sentry + UptimeRobot).

---

## 7. Roadmap Pengerjaan

1. **Tahap 1 — Finalisasi Konsep & Desain (Minggu 1)**
   - Finalisasi alur Hybrid (Posting Tugas + Katalog Jasa & Portofolio), tech stack, dan skema komisi (misal: 5% atau 10%).
   - Buat wireframe halaman utama, katalog jasa, posting tugas, detail order, dan dashboard admin.
2. **Tahap 2 — Setup Proyek & Database (Minggu 2)**
   - Inisialisasi repository, setup autentikasi multi-role (`client`, `freelancer`, `admin`), profil + portofolio, dan migrasi database.
3. **Tahap 3 — Fitur Inti Order Hybrid & Escrow (Minggu 3–4)**
   - CRUD Posting Tugas & Bidding, CRUD Katalog Jasa & Direct Order, pembuatan Order tunggal, upload bukti bayar, dan verifikasi Admin.
4. **Tahap 4 — Workspace, Payout & Review (Minggu 5)**
   - Upload hasil kerja, alur revisi, persetujuan selesai, panel payout Admin, dan sistem rating.
5. **Tahap 5 — Pengujian & Peluncuran Beta (Minggu 6)**
   - Simulasi transaksi end-to-end (Client → Admin → Freelancer), perbaikan bug, dan rilis versi Beta ke lingkungan kampus terlebih dahulu.
