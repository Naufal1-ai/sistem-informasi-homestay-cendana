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
- [ ] *(Opsional / Menunggu Kebutuhan)* Isi kredensial SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`) di `.env` apabila pengiriman email nyata diaktifkan.
- [ ] *(Opsional / Menunggu Kebutuhan)* Tambah pemicu notifikasi email pada `src/app/api/public/bookings/[kode]/upload-dp/route.ts` apabila admin juga ingin menerima email saat bukti DP diunggah (setelah memastikan tidak mengganggu alur unggah bukti DP).

### Verifikasi & Git Milestone:
- Uji `POST /api/public/bookings` mencatat log `WHATSAPP` (`SENT` via Fonnte) dan `EMAIL` (`SIMULATED` / `SENT`) di tabel `notifikasi`.
- `npx tsc --noEmit`, `npm run lint`, dan `npm run build` lulus.
- **Branch**: `feat/p2-notifikasi-multichannel`

---

## Fase P3: Penambahan Elemen UI yang Masih Kurang *(Menunggu Daftar Final dari User)*
**Tujuan**: Menambahkan elemen atau informasi UI yang masih kurang pada halaman publik maupun admin **tanpa mengubah alur UI yang sudah berjalan**.

### Checklist Pekerjaan:
- [ ] **Halaman Publik** (`/`, `/kamar`, `/kamar/[id]`, `/reservasi/baru`, `/reservasi/[kode]`, `/lacak`):
  - *(Menunggu daftar penambahan UI dari hasil peninjauan user)*
- [ ] **Halaman Admin** (`/admin`, `/admin/kamar`, `/admin/verifikasi-dp`, `/admin/reservasi-manual`, `/admin/pembatalan`, `/admin/laporan`, `/admin/cms`):
  - *(Menunggu daftar penambahan UI dari hasil peninjauan user)*
- [ ] **Audit Konsistensi & Dokumentasi Library**:
  - Cek API library terkait via `context7-mcp`.
  - Jalankan `impeccable` check dan pastikan `0` horizontal overflow pada `360px` dan `1280px`.

### Verifikasi & Git Milestone:
- `npx tsc --noEmit`, `npm run lint`, dan `npm run build` lulus.
- Pengujian live browser Google Chrome untuk seluruh skenario baru tanpa regresi pada alur lama.
- **Branch**: `feat/p3-ui-additions`
- **Saran Commit**: `feat(ui): add missing UI components while preserving existing flows`
