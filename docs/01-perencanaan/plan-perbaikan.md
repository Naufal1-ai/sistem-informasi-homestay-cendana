# Rencana Perbaikan & Penambahan Fitur (Improvement Plan)
## Sistem Informasi Reservasi & Manajemen Homestay Cendana Kota Sawahlunto

Dokumen ini merupakan kelanjutan dari `docs/plan.md` (Fase 0–7) untuk mencatat dan mengeksekusi perbaikan (*bug fix*), peningkatan UI/UX, dan penambahan fitur secara bertahap. Setiap fase dirancang mandiri, terukur, dan bebas dari asumsi/halusinasi.

**Tech Stack & Versi Terkunci (`package.json`)**:
- Next.js `16.4.6` (App Router) + React `19.3.1` + TypeScript `5.9.3`
- Tailwind CSS `4.3.5` (*mobile-first responsive*, `360px` s.d. `1920px`)
- PostgreSQL 14.5 + Prisma ORM `6.19.3`
- Validasi: Zod `4.6.7`

**Aturan Wajib Eksekusi Perbaikan**:
1. **Prinsip UI (Non-Destructive)**: Menambahkan elemen UI yang kurang **tanpa mengubah alur UI yang sudah berjalan**, merujuk `DESIGN.md`, `PRODUCT.md`, dan `docs/wireframe/WF01..WF12`.
2. **Sumber Dokumentasi Resmi**: Sebelum menulis atau mengubah kode yang melibatkan API framework/library, wajib verifikasi dokumentasi resmi melalui skill **`context7-mcp`** (`resolve-library-id` → `query-docs`) sesuai versi di `package.json`.
3. **Audit Visual**: Gunakan skill **`impeccable`** untuk menjaga konsistensi tipografi, warna, spasi, dan responsivitas.
4. **Tanpa Halusinasi**: Hanya rujuk path file, model Prisma, dan endpoint API yang benar-benar ada di repositori.

---

## Fase P1: Validasi Tanggal WIB, CMS Media & Google Maps, Hero Landing Page, dan Konfirmasi 2 Langkah + Refund DP
**Tujuan**: Menutup temuan operasional & UX awal (pemesanan tanggal lampau, CMS tanpa foto & peta, hero landing page, serta konfirmasi 2 langkah + pencatatan refund DP).

### Checklist Pekerjaan:
- [x] **Validasi Tanggal Check-In WIB (`Asia/Jakarta`)**:
  - Perbarui helper tanggal WIB pada `src/services/availability.ts` (`getTodayWibDateStr`, `getTodayWibDate`).
  - Tolak `checkInDate < hari ini (WIB)` pada `src/services/booking.ts` (`createReservationWithLock`) dan `src/app/api/public/rooms/availability/route.ts`.
  - Terapkan batas `min={today}` WIB pada `src/components/public/AvailabilitySearchBar.tsx` dan `src/components/public/BookingFormClient.tsx`.
- [x] **CMS Foto & Tautan Google Maps**:
  - Tambah kolom `maps_url` pada model `Homestay` dan `DestinasiWisata` via migrasi `prisma/migrations/20261206124310_add_maps_and_refund_fields`.
  - Tambah `saveImageFile` pada `src/lib/upload.ts`, serta endpoint `POST /api/admin/cms/photos` (`src/app/api/admin/cms/photos/route.ts`) dan `DELETE /api/admin/cms/photos/[id]` (`src/app/api/admin/cms/photos/[id]/route.ts`).
  - Perbarui `src/services/cms.ts`, `src/app/api/admin/cms/profile/route.ts`, `src/app/api/admin/cms/destinations/route.ts`, `src/app/admin/cms/page.tsx`, dan `src/components/admin/AdminCmsClient.tsx`.
- [x] **Penyempurnaan Hero & Peta Landing Page**:
  - Perbarui `src/app/page.tsx` dengan hero 2 kolom (*above-the-fold* informatif + foto CMS), galeri foto homestay, kartu destinasi wisata dengan foto & tautan Google Maps, serta bagian lokasi dengan embed Google Maps.
- [x] **Konfirmasi 2 Langkah & Pencatatan Refund DP**:
  - Tambah kolom `rekening_refund`, `nominal_refund`, dan `status_refund` pada model `Pembatalan` (`prisma/schema.prisma`).
  - Perbarui `src/services/cancellation.ts`, `src/app/api/public/bookings/[kode]/cancel/route.ts`, dan `src/app/api/admin/cancellations/[id]/decide/route.ts`.
  - Tambah input rekening refund & konfirmasi 2 langkah di `src/components/public/BookingDetailClient.tsx`, serta modal konfirmasi 2 langkah di `src/components/admin/VerifyDpClient.tsx` dan `src/components/admin/AdminCancellationsClient.tsx`.

### Verifikasi & Git Milestone:
- `npx tsc --noEmit`, `npm run lint`, dan `npm run build` lulus (`exit code 0`).
- Teruji di Google Chrome (`9/9` skenario lulus, `0` console error, `0` server error).
- **Commit Tercatat**: `cf768bb`, `16c5d01` pada branch `main`.

---

## Fase P2: Notifikasi Multi-Channel (WhatsApp Gateway Fonnte & Email SMTP `NFR-18`)
**Tujuan**: Memastikan notifikasi transaksi berjalan asinkron (*non-blocking*) ke WhatsApp (Fonnte) dan Email (SMTP), serta mencatat seluruh riwayat pengiriman pada tabel `notifikasi`.

### Checklist Pekerjaan:
- [x] Tambah kolom `channel` (`WHATSAPP` / `EMAIL`) dan perluas `penerima` (`VarChar(120)`) pada model `Notifikasi` via migrasi `prisma/migrations/20261130195436_add_email_notification_channel`.
- [x] Buat layanan pengiriman email asinkron tanpa dependensi eksternal (`node:net` / `node:tls`) di `src/services/email.ts`.
- [x] Integrasikan `triggerAsyncEmailNotification` pada `src/app/api/public/bookings/route.ts`, `src/app/api/admin/payments/[id]/verify/route.ts`, dan `src/services/cron.ts`.
- [x] Verifikasi pengiriman WhatsApp nyata via **Fonnte** (`WHATSAPP_API_URL`, `WHATSAPP_API_TOKEN` di `.env`) dengan status `SENT` di tabel `notifikasi`.
- [x] Jadikan kolom `email` wajib diisi pada form reservasi tamu (`src/components/public/BookingFormClient.tsx` & `src/app/api/public/bookings/route.ts`) agar setiap tamu selalu menerima **Email + WhatsApp**.
- [ ] *(Menunggu Setup `.env`)* Isi kredensial SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`) di `.env` agar pengiriman email berjalan nyata (`SENT`).
- [ ] *(Fase P4)* Pastikan trigger ganda (**Email + WhatsApp**) aktif pada `src/app/api/public/bookings/[kode]/upload-dp/route.ts`, `cancel/route.ts`, dan `decide/route.ts`.

### Verifikasi & Git Milestone:
- Uji `POST /api/public/bookings` mencatat log `WHATSAPP` (`SENT` via Fonnte) dan `EMAIL` (`SIMULATED` / `SENT`) di tabel `notifikasi`.
- `npx tsc --noEmit`, `npm run lint`, dan `npm run build` lulus.
- **Branch**: `feat/p2-notifikasi-multichannel`

---

## Fase P3: Media Kamar, Rekening/QRIS Dinamis di CMS & Perapian Header Admin
**Tujuan**: Melengkapi pengelolaan foto kamar, membuat rekening bank & QRIS statis dinamis dari CMS (`FR-13`), dan merapikan navigasi header Admin (`AdminNav.tsx`) tanpa mengubah alur UI yang sudah ada.

### Checklist Pekerjaan:
- [x] **Upload & Hapus Foto Kamar (`/admin/kamar`)**:
  - Perluas `POST /api/admin/cms/photos` (`src/app/api/admin/cms/photos/route.ts`) untuk mendukung `target: "kamar"` (`Foto.idKamar`) dan `target: "qris"`.
  - Tambah UI galeri foto kamar (unggah & hapus `.jpg/.jpeg/.png` maks 2 MB) di `src/components/admin/AdminRoomsClient.tsx` dan `src/services/room.ts` agar langsung tampil di `/kamar` dan `/kamar/[id]`.
- [x] **Rekening Bank & QRIS Statis Dinamis (`FR-13`)**:
  - Tambah kolom `nama_bank`, `no_rekening`, `atas_nama_rekening`, dan `qris_url` pada `Homestay` (`prisma/migrations/20261223013802_add_homestay_payment_settings`).
  - Tambah input rekening bank & unggah gambar QRIS statis di `src/components/admin/AdminCmsClient.tsx` dan `src/services/cms.ts`.
  - Tampilkan rekening & gambar QRIS statis dari database pada `src/services/booking.ts` dan `src/components/public/BookingDetailClient.tsx`.
- [x] **Perapian Navigasi Admin (`src/components/admin/AdminNav.tsx` & `src/app/admin/layout.tsx`)**:
  - Ubah header navigasi Admin menjadi **Sidebar di kiri untuk desktop (`lg`) + drawer menu di mobile** (tanpa mengubah alur halaman yang sudah ada), sesuai `DESIGN.md` dan `WF13`.

### Verifikasi & Git Milestone:
- Cek API Next.js/Prisma/Tailwind terkait via `context7-mcp`.
- `npx tsc --noEmit`, `npm run lint`, dan `npm run build` lulus, serta `0` horizontal overflow pada `360px` dan `1280px`.
- **Branch**: `feat/p3-media-qris-admin-nav`
- **Saran Commit**: `feat(cms,admin): add room photos, dynamic bank/QRIS settings, and tidy admin header`

---

## Fase P4: Pembatalan Terstruktur, Bukti Foto Refund & Notifikasi Pembatalan
**Tujuan**: Melengkapi data rekening pengembalian dana tamu (nama pemilik, bank, no rekening), mewajibkan/menyediakan bukti foto transfer refund saat Admin melepas kamar *(menunggu hasil diskusi)*, serta melengkapi notifikasi WA & Email pada alur pembatalan.

### Checklist Pekerjaan:
- [x] **Form Pembatalan Tamu Terstruktur**:
  - Pecah/perjelas field pengembalian dana saat tamu mengajukan batal (`BookingDetailClient.tsx`, `cancel/route.ts`, `cancellation.ts`): **Nama Pemilik Rekening**, **Nama Bank / E-Wallet**, dan **Nomor Rekening** (wajib jika `totalDibayar > 0`).
- [x] **Bukti Foto Pengembalian Dana (*Refund*) saat Lepas Kamar *(Opsional)* **:
  - Tambah kolom `bukti_refund` (`VarChar(255)`) pada model `Pembatalan` (`prisma/migrations/20261223014253_add_cancellation_refund_proof`).
  - Tambah endpoint `POST /api/admin/cancellations/[id]/refund-proof` dan input unggah foto bukti transfer refund **opsional** (`.jpg/.jpeg/.png/.pdf` maks 2 MB) pada `src/components/admin/AdminCancellationsClient.tsx` sebelum konfirmasi 2 langkah `Setujui & Lepas Kamar`.
- [x] **Notifikasi WA & Email Alur Pembatalan & Upload DP (`FR-25`, `FR-26`)**:
  - Panggil `triggerAsyncNotification` & `triggerAsyncEmailNotification` pada `src/app/api/public/bookings/[kode]/cancel/route.ts` (notif ke Admin), `src/app/api/admin/cancellations/[id]/decide/route.ts` (notif keputusan & info refund ke Tamu), dan `src/app/api/public/bookings/[kode]/upload-dp/route.ts`.

### Verifikasi & Git Milestone:
- Uji alur pengajuan batal dengan data bank lengkap, upload bukti refund oleh Admin, konfirmasi 2 langkah, dan pencatatan log notifikasi WA + Email.
- `npx tsc --noEmit`, `npm run lint`, dan `npm run build` lulus.
- **Branch**: `feat/p4-refund-proof-notifications`
- **Saran Commit**: `feat(cancellation): add structured refund details, refund proof upload, and notifications`

---

## Fase P5: Monitoring Log Notifikasi, Otomasi Cron 5 Jam & Keamanan Upload
**Tujuan**: Menyediakan halaman pantau log notifikasi untuk Admin, menjadwalkan cron auto-cancel 5 jam secara otomatis (`FR-19`), dan memisahkan akses file publik CMS dengan bukti transfer sensitif.

### Checklist Pekerjaan:
- [x] **Halaman/Tab Log Notifikasi Admin (`WF15`)**:
  - Tambah endpoint `GET /api/admin/notifications` (`src/app/api/admin/notifications/route.ts`) serta halaman `/admin/notifikasi` (`src/app/admin/notifikasi/page.tsx`, `src/components/admin/AdminNotificationsClient.tsx`) dan tautan di `src/components/admin/AdminNav.tsx`.
- [x] **Penjadwalan Otomatis Cron Auto-Cancel 5 Jam (`FR-19`)**:
  - Tambah konfigurasi `vercel.json` (`*/5 * * * *`) dan skrip scheduler lokal `scripts/cron-auto-cancel.ps1` yang memanggil `/api/cron/auto-cancel` dengan `CRON_SECRET` setiap 5 menit.
- [x] **Pemisahan Akses File Publik vs Bukti Transfer Privat**:
  - Perbarui `src/app/api/uploads/[filename]/route.ts`: foto publik (CMS/kamar/QRIS) tetap dapat diakses publik, sedangkan bukti transfer DP (`Pembayaran.buktiBayar`) dan bukti refund (`Pembatalan.buktiRefund`) hanya dapat diakses oleh Admin terautentikasi atau tamu pemilik pesanan (`?kode=...`).

### Verifikasi & Git Milestone:
- Uji akses bukti transfer oleh pihak tidak berwenang ditolak (`401`/`403`), cron auto-cancel berjalan terjadwal, dan log notifikasi tampil di Admin.
- `npx tsc --noEmit`, `npm run lint`, dan `npm run build` lulus.
- **Branch**: `feat/p5-notif-logs-cron-upload-security`
- **Saran Commit**: `feat(admin,security): add notification logs UI, cron schedule, and private proof access control`
