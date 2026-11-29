# Sistem Informasi Reservasi dan Manajemen Homestay Cendana Kota Sawahlunto

Aplikasi web berbasis **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, dan **PostgreSQL (Prisma ORM)** untuk mengotomasi pemesanan kamar (*Guest Checkout*), penguncian kamar 5 jam, verifikasi DP, kalender okupansi, manajemen kamar (*soft delete*), pemblokiran tanggal, pembatalan, notifikasi WhatsApp asinkron, CMS wisata, serta laporan PDF/Excel.

---

## Prasyarat Sistem
- **Node.js** v20+ & **npm**
- **PostgreSQL 14+** (dapat dijalankan lokal via Laragon atau Docker)

---

## Panduan Instalasi & Menjalankan Lokal

1. **Instalasi Dependensi**:
   ```bash
   npm install
   ```

2. **Konfigurasi Environment (`.env`)**:
   Salin `.env.example` menjadi `.env` dan sesuaikan koneksi PostgreSQL Anda:
   ```bash
   cp .env.example .env
   ```
   Contoh untuk PostgreSQL Laragon (tanpa password):
   ```env
   DATABASE_URL="postgresql://postgres@localhost:5432/homestay_cendana?schema=public"
   AUTH_SECRET="ganti-dengan-string-acak-minimal-32-karakter"
   CRON_SECRET="ganti-dengan-secret-cron-anda"
   WHATSAPP_API_URL=""
   WHATSAPP_API_TOKEN=""
   NEXT_PUBLIC_APP_URL="http://localhost:3005"
   ```

3. **Migrasi Database & Seed Data Awal**:
   Pastikan database kosong `homestay_cendana` sudah dibuat di PostgreSQL, lalu jalankan:
   ```bash
   npx prisma migrate dev --name init
   npm run db:seed
   ```

4. **Jalankan Server Pengembangan (Port `3005`)**:
   ```bash
   npm run dev
   ```
   Akses aplikasi di `http://localhost:3005`.

---

## Rute Utama Aplikasi

### Halaman Publik (Tamu)
- `/` — Beranda, pencarian ketersediaan cepat & destinasi wisata Sawahlunto
- `/kamar` & `/kamar/[id]` — Katalog, filter tipe (AC/Non-AC), & detail kamar
- `/reservasi/baru` — Formulir *Guest Checkout* (tanpa akun)
- `/reservasi/[kode]` — Rincian pesanan, *countdown timer* 5 jam, unggah bukti DP, & ajukan pembatalan
- `/lacak` — Lacak status reservasi menggunakan `kode_pesanan` + nomor WhatsApp

### Portal Admin
- `/login` — Login Administrator (default seed: `admin` / `admin12345`)
- `/admin` — Dasbor metrik bulanan, alert batas DP, kalender okupansi, & pelunasan
- `/admin/verifikasi-dp` — Antrean verifikasi & penolakan bukti transfer DP
- `/admin/kamar` — CRUD Kamar & *soft delete*
- `/admin/reservasi-manual` — Input reservasi manual (WA/OTA/Walk-in) & blokir tanggal kamar
- `/admin/pembatalan` — Persetujuan/penolakan pengajuan pembatalan tamu
- `/admin/laporan` — Rekapitulasi laporan & ekspor **Excel (`.xlsx`)** / **PDF**
- `/admin/cms` — Pengelolaan profil homestay & destinasi wisata Sawahlunto

---

## Menjalankan Scheduler Auto-Cancel 5 Jam (`FR-19`)
Panggil endpoint cron secara berkala (setiap 5–10 menit) dengan menyertakan `CRON_SECRET`:
```bash
curl -X POST http://localhost:3005/api/cron/auto-cancel \
  -H "Authorization: Bearer <CRON_SECRET>"
```

---

## Verifikasi & Pengujian
```bash
npm run lint
npx tsc --noEmit
npm run build
```
Laporan lengkap hasil pengujian tersedia di [`docs/pengujian.md`](docs/pengujian.md) dan [`docs/pengujian.xlsx`](docs/pengujian.xlsx).
