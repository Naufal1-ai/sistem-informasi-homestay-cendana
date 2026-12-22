# AGENTS.md — Panduan Kerja AI Agent Proyek Homestay Cendana

Dokumen ini adalah aturan wajib bagi setiap AI Agent yang mengerjakan implementasi **Sistem Informasi Reservasi dan Manajemen Homestay Cendana Kota Sawahlunto**.

---

## 1. Dokumen Acuan Utama
Sebelum mengubah atau membuat kode, selalu rujuk dokumen spesifikasi di repositori ini (indeks lengkap di `docs/README.md`):
- **SRS Utama**: `Software_Requirements_Specification_-_Homestay_Cendana_Rapi.docx`
- **Kebutuhan Fungsional & Non-Fungsional (`FR-01..30`, `NFR-01..18`)**: `docs/02-kebutuhan/kebutuhan-fungsional-dan-non-fungsional.md`
- **Rencana Eksekusi Bertahap**: `docs/01-perencanaan/plan.md` & `docs/01-perencanaan/plan-perbaikan.md`
- **Desain & Produk**: `DESIGN.md` & `PRODUCT.md`
- **Skema Basis Data (3NF / PDM)**: `docs/03-desain-sistem/tabel-relasi.md` & `docs/03-desain-sistem/rancangan-erd.md`
- **Model Bisnis & UML**: `docs/03-desain-sistem/usecase-homestay-cendana.md`, `docs/03-desain-sistem/class-diagram.md`, `docs/03-desain-sistem/activity-diagram/`, `docs/03-desain-sistem/sequence-diagram/`
- **Referensi UI**: `docs/03-desain-sistem/wireframe/WF01-*.png` s.d. `WF12-*.png`

---

## 2. Tech Stack Terkunci
Jangan mengganti stack di bawah ini tanpa persetujuan user:
- **Framework**: Next.js (App Router) + TypeScript
- **Styling**: Tailwind CSS (*mobile-first responsive*, resolusi 360px s.d. 1920px)
- **Database**: PostgreSQL (dengan Prisma ORM + *raw SQL* `SELECT ... FOR UPDATE` untuk operasi penguncian kamar)
- **Notifikasi Eksternal**: WhatsApp Gateway REST API (berjalan asinkron / *non-blocking*)

---

## 3. Aturan Bisnis & Teknis Wajib (Non-Negotiable)

### A. Anti Double-Booking & Integritas Transaksi (`NFR-05`, `FR-10`, `FR-24`)
1. Setiap pengecekan ketersediaan kamar dan pembuatan reservasi (baik online maupun manual admin) maupun pembuatan `BLOKIR_TANGGAL` **wajib** dibungkus dalam transaksi atomik PostgreSQL (`ACID`) dengan *row-locking* (`SELECT ... FOR UPDATE`).
2. Kamar dinyatakan **tidak tersedia** jika pada rentang `[tanggal_check_in, tanggal_check_out)` terdapat:
   - Reservasi dengan status aktif: `MENUNGGU_DP`, `MENUNGGU_VERIFIKASI`, `DIKONFIRMASI`, `CHECK_IN`, `DIAJUKAN_BATAL`
   - Atau `BLOKIR_TANGGAL` yang bertabrakan.

### B. Mekanisme Room Locking 5 Jam & Auto-Cancel (`FR-12`, `FR-19`, `BR-01..BR-04`)
1. Reservasi baru oleh tamu langsung berstatus `MENUNGGU_DP` dengan `batas_bayar_dp = waktu_dibuat + 5 jam`.
2. Jika `batas_bayar_dp` terlewati tanpa unggahan bukti bayar, proses terjadwal (*scheduler/cron*) otomatis mengubah status menjadi `DIBATALKAN`, melepaskan kunci kamar, dan memicu notifikasi WhatsApp pembatalan.

### C. Konsistensi Enum Status
Gunakan penamaan status yang seragam di database, API, dan UI:
- **`status_reservasi`**: `MENUNGGU_DP`, `MENUNGGU_VERIFIKASI`, `DIKONFIRMASI`, `CHECK_IN`, `SELESAI`, `DIBATALKAN`, `DP_DITOLAK`, `DIAJUKAN_BATAL`
- **`status_pembayaran`**: `MENUNGGU_VERIFIKASI`, `DITERIMA`, `DITOLAK`, `LUNAS`

### D. Soft Delete (`FR-08`, `NFR-06`)
- **Dilarang keras** melakukan *hard delete* pada data `KAMAR`, `TAMU`, `RESERVASI`, atau `PEMBAYARAN` yang memiliki riwayat transaksi. Gunakan `status_aktif = false` untuk menonaktifkan kamar.

### E. Keamanan & Validasi (`FR-01..03`, `NFR-07..13`)
- Password admin wajib di-hash dengan `bcrypt` atau `argon2` (*salt rounds* $\ge 10$).
- Cookie sesi admin wajib `HttpOnly`, `SameSite=Lax`, `Secure` (di production), dengan masa kedaluwarsa 60 menit inaktivitas.
- Seluruh route `/admin/*` dan `/api/admin/*` wajib terproteksi autentikasi (HTTP `401 Unauthorized` untuk API, redirect `/login` untuk halaman).
- Terapkan *rate limiting* login: 5 kali gagal berturut-turut $\rightarrow$ blokir sementara 5 menit.
- Normalisasi nomor WhatsApp ke format internasional `628xxxxxxxxxx`.
- Validasi file upload bukti transfer: hanya `.jpg`, `.jpeg`, `.png`, `.pdf` dengan ukuran maksimal **2 MB**, dan simpan menggunakan nama acak (UUID/hash) di direktori non-eksekusi.

### F. Notifikasi WhatsApp Asinkron (`NFR-18`)
- Kegagalan koneksi atau error dari WhatsApp Gateway API **tidak boleh** menggagalkan transaksi database utama (reservasi/verifikasi/pembatalan harus tetap tersimpan). Catat status pengiriman di tabel `NOTIFIKASI`.

---

## 4. Arsitektur & Alur Kerja Git
- Pisahkan kode secara modular (`NFR-17`): UI/komponen (`src/app`, `src/components`), logika bisnis/service (`src/services`), akses data (`src/lib/prisma`, `prisma/schema.prisma`), dan integrasi eksternal (`src/services/whatsapp.ts`).
- Kerjakan proyek **berurutan sesuai fase di `docs/plan.md`** menggunakan **branch khusus per fase** (`git checkout -b <nama-branch-fase>`).
- Sebelum menyatakan satu fase selesai:
  1. Pastikan seluruh checklist FR/NFR pada fase tersebut terpenuhi.
  2. Jalankan verifikasi (`npm run lint`, `npx tsc --noEmit`, `npm run build`, atau test terkait).
  3. Setelah verifikasi **berhasil**, langsung *commit* dan *push* branch fitur ke GitHub, lalu *merge* ke `main` agar progres tiap fitur terlihat dan `main` selalu dalam kondisi stabil.
