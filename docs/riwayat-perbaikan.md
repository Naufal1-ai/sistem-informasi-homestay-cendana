# Riwayat Perbaikan & Peningkatan Proyek — Homestay Cendana Sawahlunto

Dokumen ini mencatat seluruh riwayat temuan, perbaikan (*bug fix*), dan peningkatan (*enhancement*) di luar baseline awal agar progres pengembangan dan kualitas sistem terdokumentasi dengan jelas.

---

## Ringkasan Status

| ID | Tanggal | Kategori | Ringkasan | Status |
| :--- | :--- | :--- | :--- | :--- |
| **REV-00A** | 2026-11-29 | UI/UX & Kode | Audit & polish UI (`PRODUCT.md`, `DESIGN.md`, `StatusBadge`) serta perbaikan import `usePathname` di `AdminNav.tsx` | Selesai |
| **REV-00B** | 2026-12-01 | Fitur Baru | Implementasi notifikasi Email asinkron (`src/services/email.ts`, kolom `Notifikasi.channel`) | Selesai (Branch `feat/email-notifications`) |
| **REV-01** | 2026-12-06 | Validasi Bisnis | Pemblokiran pemesanan kamar untuk tanggal check-in sebelum hari ini (WIB) | Selesai |
| **REV-02** | 2026-12-06 | CMS & Media | Pengelolaan gambar/foto Homestay & Destinasi Wisata pada `/admin/cms` | Selesai |
| **REV-03** | 2026-12-06 | Integrasi Peta | Penambahan lokasi & petunjuk arah langsung ke Google Maps (CMS & Publik) | Selesai |
| **REV-04** | 2026-12-06 | UI/UX Publik | Redesain bagian atas (*above-the-fold*) Landing Page agar lebih informatif | Selesai |
| **REV-05** | 2026-12-06 | Alur Admin & Refund | Konfirmasi 2 langkah pada Verifikasi DP & Pembatalan + pencatatan pengembalian DP (*refund*) | Selesai |
| **REV-06** | 2026-12-06 | Notifikasi WA | Integrasi WhatsApp Gateway menggunakan **Fonnte** untuk WA pemilik & pengunjung | Siap Konfigurasi (`.env`) |

---

## Detail Temuan & Rencana Perbaikan (2026-12-06)

### REV-01 — Validasi Tanggal Check-In Sebelum Hari Ini
- **Temuan**: Sistem masih mengizinkan pemesanan kamar pada tanggal sebelum hari ini (misalnya kemarin).
- **Akar Masalah**: Fungsi `createReservationWithLock` di `src/services/booking.ts` baru memvalidasi `checkOut > checkIn` (`nights <= 0`), belum membandingkan `checkInDate` terhadap tanggal hari ini.
- **Rencana Perbaikan**:
  - Tambahkan validasi `checkInDate < todayWIB` di backend (`src/services/booking.ts` & endpoint ketersediaan).
  - Tambahkan batas minimum tanggal (`min={today}`) pada komponen input tanggal pemesanan publik.

---

### REV-02 — Upload & Kelola Gambar di CMS (`/admin/cms`)
- **Temuan**: Halaman `/admin/cms` belum memiliki fitur pengelolaan gambar untuk profil homestay maupun destinasi wisata.
- **Akar Masalah**: Model `Foto` di `prisma/schema.prisma` sudah memiliki relasi `idHomestay` dan `idDestinasi`, namun UI dan endpoint upload CMS belum tersedia.
- **Rencana Perbaikan**:
  - Tambahkan endpoint & komponen upload/hapus foto pada `/admin/cms` untuk galeri homestay dan gambar tiap destinasi wisata.
  - Tampilkan foto hasil CMS pada halaman publik (`/` dan daftar wisata).

---

### REV-03 — Integrasi Lokasi & Petunjuk Arah Google Maps
- **Temuan**: Informasi lokasi pada CMS dan halaman publik belum terhubung langsung ke Google Maps untuk melihat jarak, rute, dan detail lokasi.
- **Rencana Perbaikan**:
  - Tambahkan kolom/input URL Google Maps (atau koordinat) untuk profil Homestay Cendana dan masing-masing Destinasi Wisata di `/admin/cms`.
  - Tampilkan tombol **"Petunjuk Arah (Google Maps)"** serta embed peta lokasi di landing page/footer.

---

### REV-04 — Penyempurnaan Tampilan Awal Landing Page *(Menunggu Finalisasi Diskusi)*
- **Temuan**: Bagian atas landing page langsung mengarah ke form cek kamar sehingga terasa kurang informatif sebagai halaman depan penginapan.
- **Usulan Struktur Baru**:
  1. *Hero Section*: foto utama Homestay Cendana, headline Sawahlunto, ringkasan fasilitas unggulan, dan CTA.
  2. *Compact Search Bar*: bilah cek ketersediaan kamar yang ringkas di bawah hero.
  3. *Tentang Homestay & Galeri* → *Katalog Kamar* → *Wisata Terdekat + Google Maps* → *Footer*.

---

### REV-05 — Konfirmasi 2 Langkah & Pengembalian DP saat Pembatalan *(Menunggu Finalisasi Diskusi)*
- **Temuan**:
  - Aksi verifikasi pembayaran dan persetujuan pembatalan langsung selesai dengan 1 kali klik tanpa dialog konfirmasi 2 langkah.
  - Alur pembatalan reservasi yang sudah membayar DP belum memiliki pencatatan pengembalian dana (*refund*).
- **Rencana Perbaikan**:
  - Tambahkan modal **konfirmasi 2 langkah** pada verifikasi DP (Terima/Tolak) dan keputusan pembatalan.
  - Tambahkan informasi rekening tujuan refund (saat tamu mengajukan pembatalan) serta pencatatan status/nominal pengembalian DP oleh Admin di `/admin/pembatalan`.

---

### REV-06 — Integrasi WhatsApp Gateway (Fonnte)
- **Temuan**: Notifikasi ke WhatsApp pemilik dan pengunjung belum terkirim secara nyata karena kredensial gateway di `.env` masih kosong (`SIMULATED`).
- **Analisis & Rekomendasi**:
  - Payload `src/services/whatsapp.ts` (`POST` JSON `{ target, message }` dengan header `Authorization`) sudah kompatibel dengan API **Fonnte** (`https://api.fonnte.com/send`).
  - Tinggal mengisi `WHATSAPP_API_URL` dan `WHATSAPP_API_TOKEN` di `.env` menggunakan nomor WA khusus operasional homestay.

---

## Riwayat Perbaikan Sebelumnya

### REV-00B — Penambahan Notifikasi Email Asinkron (2026-12-01)
- **Perubahan**:
  - Menambahkan kolom `channel` (`WHATSAPP` / `EMAIL`) dan memperbesar `penerima` menjadi `VarChar(120)` pada model `Notifikasi` (`prisma/migrations/20261130195436_add_email_notification_channel`).
  - Membuat `src/services/email.ts` (SMTP bawaan Node.js `node:net`/`node:tls`, *non-blocking* sesuai `NFR-18`) dan mengintegrasikannya pada event reservasi baru, unggah bukti DP, verifikasi/penolakan DP, serta cron auto-cancel 5 jam.
  - Terverifikasi lolos `npx tsc --noEmit`, `npm run lint`, dan `npm run build`.

### REV-00A — Polish UI & Perbaikan AdminNav (2026-11-29)
- **Perubahan**:
  - Menambahkan `PRODUCT.md`, `DESIGN.md`, komponen `StatusBadge`, serta penyempurnaan responsivitas 360px–1280px.
  - Memperbaiki impor `usePathname` pada `src/components/admin/AdminNav.tsx` dari `next/link` menjadi `next/navigation`.
  - Seluruh 16 test case E2E browser Chrome lulus dan didokumentasikan di `docs/pengujian.xlsx`.
