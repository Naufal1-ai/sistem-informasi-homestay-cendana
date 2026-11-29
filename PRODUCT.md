# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

1. **Pengunjung / Calon Tamu**: Wisatawan, pelancong keluarga, maupun tamu instansi yang mencari penginapan di Kota Sawahlunto melalui smartphone (`360px`) atau desktop tanpa ingin direpotkan membuat akun/password (*Guest Checkout*).
2. **Admin / Pemilik Homestay**: Pengelola operasional harian Homestay Cendana dengan literasi teknologi menengah yang membutuhkan dasbor ringkas, kalender okupansi bebas bentrok, verifikasi bukti transfer DP, dan rekap laporan keuangan.
3. **Penjadwal Sistem (Background Scheduler)**: Layanan otomatis yang membatalkan reservasi kedaluwarsa (melewati batas waktu DP 5 jam) dan melepaskan kunci kamar kembali ke publik.

## Product Purpose

Mengotomasi dan memusatkan seluruh proses reservasi serta manajemen operasional **Homestay Cendana Kota Sawahlunto** yang sebelumnya dilakukan secara manual di buku agenda dan chat WhatsApp pribadi — menghilangkan risiko *double-booking*, bukti transfer yang tertimbun, dan status kamar yang menggantung tanpa kepastian.

## Positioning

Pemesanan homestay lokal berbasis web dengan **Guest Checkout tanpa akun**, pengecekan ketersediaan *real-time* menggunakan **row-locking PostgreSQL (`SELECT ... FOR UPDATE`)**, **penguncian kamar otomatis 5 jam** untuk pembayaran DP, dan pelacakan status mandiri cukup dengan **Kode Pesanan unik + Nomor WhatsApp**.

## Operating Context

- **Akses Publik**: Pengunjung melihat katalog kamar AC/Non-AC & info wisata Sawahlunto, mengecek ketersediaan tanggal, mengisi form pemesanan, melihat instruksi transfer bank/QRIS beserta *countdown timer* 5 jam, mengunggah bukti transfer (JPG/PNG/PDF maks. 2 MB), dan melacak status pesanan (`/lacak`) atau mengajukan pembatalan sebelum *check-in*.
- **Operasional Admin**: Admin login ke `/admin`, memantau metrik & kalender okupansi, memverifikasi bukti transfer DP (terima atau tolak dengan alasan wajib), mencatat pelunasan saat *check-in/out*, menginput pesanan manual (WhatsApp, OTA Traveloka/Tiket.com, Walk-in), memblokir tanggal *maintenance*, mengelola pengajuan pembatalan, mengelola CMS wisata/profil, dan mengekspor laporan PDF/Excel.
- **Notifikasi Eksternal**: Integrasi WhatsApp Gateway REST API berjalan asinkron agar kegagalan jaringan eksternal tidak menggagalkan transaksi database utama.

## Capabilities and Constraints

- **Kebutuhan Fungsional & Non-Fungsional**: 30 FR (`FR-01` s.d. `FR-30`), 18 NFR (`NFR-01` s.d. `NFR-18`), dan 13 Aturan Bisnis (`BR-01` s.d. `BR-13`) sesuai `Software_Requirements_Specification_-_Homestay_Cendana_Rapi.docx`.
- **Anti Double-Booking**: Transaksi atomik ACID dengan `SELECT ... FOR UPDATE`; status aktif meliputi `MENUNGGU_DP`, `MENUNGGU_VERIFIKASI`, `DIKONFIRMASI`, `CHECK_IN`, `DIAJUKAN_BATAL`, serta `BLOKIR_TANGGAL`.
- **Soft Delete**: Kamar dan data transaksi historis tidak boleh di-*hard delete* (`status_aktif = false`).
- **Keamanan**: Password admin `bcrypt` ($\ge 10$ rounds), cookie sesi `HttpOnly` + `SameSite=Lax` (inaktivitas 60 menit), *rate limiting* 5x gagal login = blokir 5 menit, normalisasi WA `628xxxxxxxxxx`, dan validasi upload berkas maks. 2 MB dengan nama acak UUID.

## Brand Commitments

- **Nama Resmi**: Homestay Cendana — Kota Sawahlunto, Sumatera Barat (Kawasan Kota Tambang Warisan Dunia UNESCO).
- **Bahasa Antarmuka**: Bahasa Indonesia baku yang jelas, ramah wisatawan, dan langsung pada intinya.
- **Jam Operasional Standar**: Check-in `14:00 WIB` dan Check-out `12:00 WIB`.

## Evidence on Hand

- **Spesifikasi & Model Analisis**: `Software_Requirements_Specification_-_Homestay_Cendana_Rapi.docx`, `docs/kebutuhan-fungsional-dan-non-fungsional.md`, `docs/tabel-relasi.md`, `docs/usecase-homestay-cendana.md`, `docs/class-diagram.md`.
- **Wireframe Referensi (`WF01`–`WF12`)**: `docs/wireframe/WF01-*.png` s.d. `WF12-*.png`.
- **Laporan & Bukti Uji**: `docs/pengujian.md`, `docs/pengujian.xlsx`, `docs/test-screenshots/`.
- **Belum Tersedia (Perlu Aset Asli Pemilik)**: Foto asli kamar & destinasi wisata Sawahlunto serta logo resmi Homestay Cendana (saat ini menggunakan ikon placeholder yang bersih).

## Product Principles

1. **Zero Friction untuk Tamu**: Pemesanan selesai dalam hitungan menit tanpa wajib membuat akun atau mengingat kata sandi.
2. **Satu Sumber Kebenaran Jadwal**: Tidak ada reservasi atau blokir tanggal yang boleh bertabrakan; penguncian kamar 5 jam bersifat tegas dan otomatis.
3. **Transparansi Status Real-Time**: Tamu selalu tahu status pesanannya, sisa waktu DP, dan sisa tagihan lewat Kode Pesanan unik.
4. **Presisi Operasional Admin**: Dasbor, verifikasi DP, dan kalender mengutamakan keterbacaan cepat dan pencegahan salah klik (alasan wajib saat menolak DP atau membatalkan).
