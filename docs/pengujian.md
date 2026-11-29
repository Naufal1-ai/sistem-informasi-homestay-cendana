# Dokumen Rencana & Hasil Pengujian (Testing)
## Sistem Informasi Reservasi dan Manajemen Homestay Cendana Kota Sawahlunto

Dokumen ini mencatat skenario uji (*test cases*), hasil eksekusi aktual, dan bukti verifikasi untuk setiap fase pengembangan berdasarkan `docs/plan.md`, `FR-01` s.d. `FR-30`, serta `NFR-01` s.d. `NFR-18`.

---

## Ringkasan Status Pengujian

| Fase | Modul / Fitur | Status | Tanggal Uji |
| :--- | :--- | :---: | :---: |
| **Fase 0** | Inisialisasi Proyek, Skema PostgreSQL & Build | ✅ Lulus | 2026-11-29 |
| **Fase 1** | Autentikasi Admin, Cookie Sesi, Middleware & Rate Limit | ✅ Lulus | 2026-11-29 |
| **Fase 2** | Halaman Publik, Katalog Kamar & Cek Ketersediaan | ✅ Lulus | 2026-11-29 |
| **Fase 3** | Guest Checkout, Room Locking 5 Jam, Upload DP & Lacak | ✅ Lulus | 2026-11-29 |
| **Fase 4** | Dasbor Admin, Kalender Okupansi & Verifikasi DP | ✅ Lulus | 2026-11-29 |
| **Fase 5** | CRUD Kamar (Soft Delete), Reservasi Manual, Blokir & Batal | ✅ Lulus | 2026-11-29 |
| **Fase 6** | Cron Auto-Cancel 5 Jam, WhatsApp Gateway, CMS & Laporan | ✅ Lulus | 2026-11-29 |
| **Fase 7** | Uji Concurrency, Keamanan OWASP & Responsivitas Akhir | ✅ Lulus | 2026-11-29 |

---

## 1. Pengujian Fase 0 — Fondasi & Database

| ID Uji | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-001** | Jalankan `npx prisma validate`, `npx prisma migrate dev --name init`, dan `npm run db:seed` ke PostgreSQL 14. | 14 tabel terbuat tanpa error dan data seed (Admin, Homestay, Fasilitas, 2 Kamar, 2 Wisata) tersimpan. | Migrasi `20261129150705_init` sukses, seed selesai. | ✅ Lulus |
| **TC-002** | Jalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build`. | Tidak ada error ESLint, TypeScript, maupun build produksi Next.js. | Ketiga perintah selesai dengan exit code `0`. | ✅ Lulus |

---

## 2. Pengujian Fase 1 — Autentikasi & Proteksi Rute Admin (`FR-01..03`, `NFR-08..12`)

**Lingkungan Uji**: Server produksi lokal (`next start -p 3099`) terhubung ke PostgreSQL `homestay_cendana`.

| ID Uji | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-101** | Akses `GET /api/admin/me` tanpa cookie sesi (`FR-02`, `NFR-08`). | Mengembalikan HTTP `401 Unauthorized`. | Mengembalikan HTTP `401`. | ✅ Lulus |
| **TC-102** | Akses halaman `/admin` tanpa cookie sesi (`FR-02`). | Middleware mengalihkan (*redirect*) ke `/login?next=/admin`. | Ter-redirect ke `/login`. | ✅ Lulus |
| **TC-103** | Login dengan kredensial valid `admin` / `admin12345` via `POST /api/auth/login` (`FR-01`, `NFR-09`, `NFR-10`). | HTTP `200`, mengembalikan profil admin, dan menyetel cookie `hc_admin_session` (`HttpOnly`, `SameSite=Lax`). | HTTP `200` + cookie `hc_admin_session` aktif. | ✅ Lulus |
| **TC-104** | Akses `GET /api/admin/me` dan `GET /admin` dengan cookie sesi valid (`NFR-11`). | HTTP `200` dengan data admin yang sedang login dan *sliding expiration* 60 menit diperbarui. | HTTP `200` pada kedua endpoint. | ✅ Lulus |
| **TC-105** | Logout via `POST /api/auth/logout` lalu akses ulang `GET /api/admin/me` (`FR-03`). | Logout mengembalikan `200` & menghapus cookie; akses ulang `/api/admin/me` kembali `401`. | Logout `200`, akses ulang `401`. | ✅ Lulus |
| **TC-106** | Uji *rate limiting* login (`NFR-12`): kirim 5x password salah berturut-turut pada username yang sama. | Percobaan 1–4 mengembalikan `401` (*"Username atau kata sandi salah"*); percobaan ke-5 mengembalikan `429 Too Many Requests` (blokir 5 menit). | Percobaan 1–4: `401`; percobaan ke-5: `429`. | ✅ Lulus |

### Bukti Tangkapan Layar Pengujian Fase 1

1. **Halaman Login Admin — Desktop (`1280x800`)**
   ![Login Admin Desktop](test-screenshots/fase1-login-desktop.png)

2. **Pesan Galat Login Gagal (`Username atau kata sandi salah`)**
   ![Login Error](test-screenshots/fase1-login-error.png)

3. **Dasbor Admin Setelah Login Valid**
   ![Admin Dashboard](test-screenshots/fase1-admin-dashboard.png)

4. **Tampilan Responsif Halaman Login — Mobile (`360x740`)**
   ![Login Admin Mobile](test-screenshots/fase1-login-mobile.png)

---

## 3. Pengujian Fase 2 — Katalog & Cek Ketersediaan (`FR-09`, `FR-10`, `NFR-01`, `NFR-02`, `NFR-14`)

| ID Uji | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-201** | Buka beranda & katalog kamar pada layar `360px` (mobile) dan `1280px` (desktop). | Tata letak rapi, tidak ada *horizontal overflow*, halaman tampil lengkap. | `scrollWidth <= clientWidth` (`overflow = False`) di `360px` & rapi di desktop. | ✅ Lulus |
| **TC-202** | Uji endpoint `GET /api/public/rooms/availability` dengan tanggal valid (`2026-12-10` s/d `2026-12-12`) dan tanggal terbalik (`checkOut < checkIn`). | Tanggal valid mengembalikan kamar kosong + jumlah malam; tanggal terbalik ditolak (`400`). | Valid: `200` (`total=2, nights=2`); terbalik: `400`. | ✅ Lulus |
| **TC-203** | Uji query `statusAktif: true` & pengecekan detail kamar (`/api/public/rooms/1`). | Hanya kamar aktif yang dikembalikan; detail kamar menampilkan fasilitas dan status ketersediaan tanggal. | HTTP `200`, `available=True`, `nights=2`. | ✅ Lulus |

### Bukti Tangkapan Layar Pengujian Fase 2

1. **Beranda Publik & Pencarian Ketersediaan — Desktop (`1280x800`)**
   ![Beranda Desktop](test-screenshots/fase2-home-desktop.png)

2. **Beranda Publik — Mobile Responsif (`360x740`)**
   ![Beranda Mobile](test-screenshots/fase2-home-mobile.png)

3. **Halaman Katalog & Filter Ketersediaan Kamar (`/kamar`)**
   ![Katalog Kamar](test-screenshots/fase2-kamar-catalog.png)

4. **Halaman Detail Kamar & Ringkasan Tarif (`/kamar/1`)**
   ![Detail Kamar](test-screenshots/fase2-kamar-detail.png)

---

## 4. Pengujian Fase 3 — Guest Checkout, Room Locking & Upload DP (`FR-11..14`, `FR-27`, `NFR-05`, `NFR-13`)

| ID Uji | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-301** | Submit reservasi tamu baru dengan nomor WA format `081234567890` & uji pemesanan bentrok ulang. | Nomor dinormalisasi ke `6281234567890`, `kode_pesanan` unik terbuat (`MENUNGGU_DP`, +5 jam), bentrok ditolak `409`. | `201` (`HSC-2026-90FEDF`, total `500000`, DP `250000`); bentrok `409`. | ✅ Lulus |
| **TC-302** | Unggah file bukti transfer berformat ilegal (`.txt`) ke `/upload-dp`. | Ditolak server dengan HTTP `400` (`FR-14`, `NFR-13`). | HTTP `400` (*"Format berkas tidak valid..."*). | ✅ Lulus |
| **TC-303** | Unggah bukti transfer valid (`.png` $\le 2$ MB). | File disimpan dengan nama acak UUID, status berubah ke `MENUNGGU_VERIFIKASI`. | HTTP `200`, status `MENUNGGU_VERIFIKASI`, nama file UUID. | ✅ Lulus |
| **TC-304** | Lacak reservasi di `/lacak` & `/api/public/bookings/track` menggunakan `kode_pesanan` + `no_whatsapp`. | Menampilkan status terkini, nominal DP, dan sisa tagihan (`FR-27`). | HTTP `200`, WA terverifikasi `6281234567890`. | ✅ Lulus |

### Bukti Tangkapan Layar Pengujian Fase 3

1. **Formulir Pemesanan Kamar (Guest Checkout — `/reservasi/baru`)**
   ![Form Booking](test-screenshots/fase3-booking-form.png)

2. **Detail Pesanan & Countdown Timer 5 Jam (`/reservasi/[kode]`)**
   ![Countdown DP](test-screenshots/fase3-booking-countdown.png)

3. **Halaman Lacak Status Reservasi Mandiri (`/lacak`)**
   ![Lacak Status](test-screenshots/fase3-track-booking.png)

4. **Status Setelah Unggah Bukti Pembayaran (`MENUNGGU_VERIFIKASI`)**
   ![Upload Sukses](test-screenshots/fase3-upload-success.png)

---

## 5. Pengujian Fase 4 — Dasbor Admin, Kalender & Verifikasi DP (`FR-04..06`, `FR-15..18`)

| ID Uji | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-401** | Buka `/admin` dan `/api/admin/dashboard` setelah login. | Menampilkan metrik bulanan, jadwal check-in/out hari ini, kalender okupansi, dan alert batas DP. | HTTP `200`, `pendingVerificationCount=2`, kalender & alert tampil. | ✅ Lulus |
| **TC-402** | Admin konfirmasi bukti DP valid (`FR-16`). | Status reservasi menjadi `DIKONFIRMASI`, `sisa_tagihan` terhitung benar (`500000 - 250000 = 250000`). | HTTP `200`, status `DIKONFIRMASI`, `sisaTagihan=250000`. | ✅ Lulus |
| **TC-403** | Admin tolak bukti DP tanpa alasan vs dengan alasan wajib (`FR-17`), catat pelunasan (`FR-18`), dan transisi `CHECK_IN -> SELESAI`. | Tolak tanpa alasan `400`; dengan alasan $\rightarrow$ `DP_DITOLAK`. Pelunasan $\rightarrow$ `LUNAS`, `sisaTagihan=0`. | Tolak: `400`/`200`; Pelunasan: `200` (`sisaTagihan=0`); `CHECK_IN -> SELESAI` OK. | ✅ Lulus |

### Bukti Tangkapan Layar Pengujian Fase 4

1. **Dasbor Admin, Alert & Kalender Okupansi (`/admin`)**
   ![Dasbor Admin](test-screenshots/fase4-admin-dashboard.png)

2. **Antrean & Pratinjau Verifikasi Pembayaran DP (`/admin/verifikasi-dp`)**
   ![Verifikasi DP](test-screenshots/fase4-verifikasi-dp.png)

3. **Dasbor Admin Setelah Verifikasi & Pelunasan**
   ![Dasbor Setelah Verifikasi](test-screenshots/fase4-dashboard-after-verify.png)

---

## 6. Pengujian Fase 5 — Operasional Kamar, Manual Booking, Blokir & Pembatalan (`FR-07..08`, `FR-20..24`)

| ID Uji | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-501** | Tambah kamar baru & nonaktifkan (*soft delete* `status_aktif = false`). | Kamar nonaktif disembunyikan dari publik (`404`), data historis tetap aman. | `POST` `201`, *soft delete* `200`, publik `404`. | ✅ Lulus |
| **TC-502** | Input reservasi manual (`WHATSAPP`) & uji input bentrok ulang (`WALK_IN`). | Pesanan manual sukses (`201`), jadwal bentrok ditolak (`409`). | `201` (`HSC-2026-1CC21B`), bentrok `409`. | ✅ Lulus |
| **TC-503** | Buat `BLOKIR_TANGGAL` pada tanggal bentrok vs tanggal kosong. | Tanggal bentrok ditolak (`409`); tanggal kosong sukses (`201`). | Bentrok `409`, kosong `201`. | ✅ Lulus |
| **TC-504** | Tamu ajukan pembatalan (`DIKONFIRMASI`) lalu Admin menyetujui (`APPROVE`). | Status berubah `DIAJUKAN_BATAL` $\rightarrow$ `DIBATALKAN`, kunci kamar dilepas kembali. | `200`, kamar kembali tersedia (`available=True`). | ✅ Lulus |

### Bukti Tangkapan Layar Pengujian Fase 5

1. **Manajemen Data Kamar CRUD & Soft Delete (`/admin/kamar`)**
   ![Manajemen Kamar](test-screenshots/fase5-admin-kamar.png)

2. **Input Reservasi Manual & Blokir Tanggal (`/admin/reservasi-manual`)**
   ![Manual & Blokir](test-screenshots/fase5-manual-blokir.png)

3. **Kelola Pengajuan Pembatalan (`/admin/pembatalan`)**
   ![Kelola Pembatalan](test-screenshots/fase5-pembatalan.png)

---

## 7. Pengujian Fase 6 & 7 — Otomasi, WhatsApp, Laporan & Concurrency (`FR-19`, `FR-25..30`, `NFR-05`, `NFR-18`)

| ID Uji | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status |
| :--- | :--- | :--- | :--- | :---: |
| **TC-601** | Panggil `/api/cron/auto-cancel` untuk reservasi `MENUNGGU_DP` yang melewati 5 jam (`FR-19`). | Tanpa secret ditolak `401`; dengan secret `200` mengubah status ke `DIBATALKAN` dan melepas kamar. | Tanpa secret `401`; dengan secret `200` (`cancelledCount=1`). | ✅ Lulus |
| **TC-602** | Buat reservasi baru tanpa konfigurasi WA Gateway eksternal (`NFR-18`). | Reservasi tetap tersimpan (`201`) dan log notifikasi tamu & admin tercatat asinkron di tabel `notifikasi`. | `201 Created`, 2 baris log tercatat di `notifikasi`. | ✅ Lulus |
| **TC-603** | Ekspor laporan reservasi & pendapatan ke PDF dan Excel (`.xlsx`) (`FR-28`, `FR-29`). | File terunduh valid (`PK` untuk XLSX, `%PDF` untuk PDF) dan tidak menghitung reservasi `DIBATALKAN`. | XLSX (`200`, `PK`) & PDF (`200`, `%PDF`) valid. | ✅ Lulus |
| **TC-701** | Kirim 2 request booking bersamaan (*concurrent*) untuk kamar & tanggal yang sama (`NFR-05`), plus audit keamanan & responsivitas `360px`/`1280px`. | Tepat 1 request berhasil (`201`) dan 1 ditolak (`409 Conflict`); auth `401` & path traversal diblokir; `0` overflow. | Concurrent: `[201, 409]`; Keamanan & Responsivitas OK. | ✅ Lulus |

### Bukti Tangkapan Layar Pengujian Fase 6

1. **Laporan Reservasi, Okupansi & Ekspor PDF/Excel (`/admin/laporan`)**
   ![Laporan Admin](test-screenshots/fase6-admin-laporan.png)

2. **CMS Profil Homestay & Destinasi Wisata Sawahlunto (`/admin/cms`)**
   ![CMS Wisata](test-screenshots/fase6-admin-cms.png)
