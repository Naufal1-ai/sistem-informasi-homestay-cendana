# Rencana Implementasi Proyek (Implementation Plan)
## Sistem Informasi Reservasi & Manajemen Homestay Cendana Kota Sawahlunto

Rencana kerja ini disusun **per fase** berdasarkan `Software_Requirements_Specification_-_Homestay_Cendana_Rapi.docx` dan seluruh dokumen di `docs/`. Setiap fase dirancang mandiri, terukur, dan diakhiri verifikasi sehingga rapi untuk setiap *commit & push* ke GitHub.

**Tech Stack Terkunci**: Next.js (App Router) + TypeScript + Tailwind CSS + PostgreSQL (Prisma ORM)

---

## Fase 0: Inisialisasi Proyek, Struktur Modular & Skema Database
**Tujuan**: Menyiapkan kerangka aplikasi Next.js, konfigurasi Tailwind CSS, skema PostgreSQL lengkap sesuai `docs/tabel-relasi.md`, dan data awal (*seed*).

### Checklist Pekerjaan:
- [x] Inisialisasi Next.js (App Router, TypeScript, Tailwind CSS, ESLint) tanpa menghapus folder `docs/`, `diagram_images/`, `scripts/`, dan file SRS yang sudah ada.
- [x] Susun struktur direktori modular (`NFR-17`):
  - `src/app/` (halaman publik & admin + API Route Handlers)
  - `src/components/` (komponen UI terpisah publik & admin)
  - `src/services/` (logika bisnis: `availability`, `booking`, `payment`, `whatsapp`, `report`)
  - `src/lib/` (koneksi Prisma, auth session, validasi Zod, normalisasi WA)
- [x] Buat `.env.example` (`DATABASE_URL`, `AUTH_SECRET`, `WHATSAPP_API_URL`, `WHATSAPP_API_TOKEN`, `CRON_SECRET`).
- [x] Definisikan `prisma/schema.prisma` mengacu penuh pada `docs/tabel-relasi.md`:
  - Tabel: `Homestay`, `Admin`, `Kamar`, `Fasilitas`, `KamarFasilitas`, `Foto`, `Tamu`, `Reservasi`, `Pembayaran`, `Pembatalan`, `BlokirTanggal`, `Notifikasi`, `DestinasiWisata`
  - Tambahkan indeks pencarian (`NFR-04`): `kode_pesanan`, `tanggal_check_in`, `tanggal_check_out`, `id_kamar`, `status_reservasi`, `no_whatsapp`.
- [ ] Jalankan migrasi database (`npx prisma migrate dev`) setelah PostgreSQL aktif, dan jalankan `prisma/seed.ts` (profil awal Homestay Cendana, 1 akun Admin default, contoh kamar AC/Non-AC, fasilitas, dan destinasi wisata Sawahlunto).

### Verifikasi & Git Milestone:
- `npx prisma validate`, `npx tsc --noEmit`, dan `npm run build` sukses.
- **Branch**: `chore/fase-0-setup`
- **Saran Commit**: `chore: init nextjs, tailwind, postgresql prisma schema, and seed data`

---

## Fase 1: Autentikasi & Proteksi Rute Admin (`FR-01` s.d. `FR-03`, `NFR-08` s.d. `NFR-12`)
**Referensi Wireframe**: `docs/wireframe/WF05-login-admin.png`

### Checklist Pekerjaan:
- [ ] Implementasi helper password hashing (`bcrypt` / `argon2`, minimal 10 *salt rounds* — `NFR-09`).
- [ ] Implementasi session cookie (`HttpOnly`, `SameSite=Lax`, `Secure` di production, auto-expire 60 menit inaktivitas — `FR-01`, `NFR-10`, `NFR-11`).
- [ ] Implementasi *rate limiter* login (5x gagal berturut-turut $\rightarrow$ kunci 5 menit — `NFR-12`).
- [ ] Buat API `POST /api/auth/login` dan `POST /api/auth/logout` (`FR-01`, `FR-03`).
- [ ] Buat middleware / guard rute untuk `/admin/*` (redirect `/login`) dan `/api/admin/*` (kembalikan HTTP `401 Unauthorized` — `FR-02`, `NFR-08`).
- [ ] Bangun UI halaman `/login` sesuai `WF05` dengan pesan galat generik *"Username atau kata sandi salah"*.

### Verifikasi & Git Milestone:
- Uji akses `/admin` tanpa login ter-redirect ke `/login`, akses `/api/admin/*` mengembalikan `401`, login gagal 5x terblokir 5 menit, login valid berhasil masuk & logout menghapus cookie.
- **Branch**: `feat/fase-1-auth`
- **Saran Commit**: `feat(auth): implement admin authentication, session middleware, and rate limiting`

---

## Fase 2: Halaman Publik, Katalog Kamar & Cek Ketersediaan Real-Time (`FR-09`, `FR-10`, `NFR-01`, `NFR-02`, `NFR-14`)
**Referensi Wireframe**: `WF01-katalog-kamar-desktop.png`, `WF02-katalog-kamar-mobile.png`

### Checklist Pekerjaan:
- [ ] Buat service pengecekan ketersediaan kamar (`src/services/availability.ts`) sesuai `FR-10`:
  - Tolak kamar jika pada rentang tanggal ada reservasi aktif (`MENUNGGU_DP`, `MENUNGGU_VERIFIKASI`, `DIKONFIRMASI`, `CHECK_IN`, `DIAJUKAN_BATAL`) atau `BLOKIR_TANGGAL`.
  - Abaikan kamar dengan `status_aktif = false` (`FR-08`).
- [ ] Buat API publik `GET /api/public/homestay`, `GET /api/public/rooms/availability?checkIn=...&checkOut=...&guests=...`.
- [ ] Bangun halaman Beranda & Katalog Kamar publik (`/`, `/kamar`, `/kamar/[id]`) yang menampilkan profil homestay, daftar kamar AC/Non-AC, galeri foto, fasilitas, estimasi tarif per malam, dan info wisata Sawahlunto.
- [ ] Pastikan tampilan *mobile-first responsive* (360px s.d. 1920px) sesuai `WF01` dan `WF02`.

### Verifikasi & Git Milestone:
- Uji filter tanggal mengembalikan hanya kamar yang kosong & aktif, waktu respons pencarian cepat (`< 1.5s`), UI rapi di viewport mobile (360px) dan desktop.
- **Branch**: `feat/fase-2-public-catalog`
- **Saran Commit**: `feat(public): build homepage, responsive room catalog, and availability search`

---

## Fase 3: Reservasi Tamu (Guest Checkout), Room Locking 5 Jam & Lacak Status (`FR-11` s.d. `FR-14`, `FR-27`, `NFR-03`, `NFR-05`, `NFR-07`, `NFR-13`)
**Referensi Wireframe**: `WF03-booking-dan-upload-bukti-transfer.png`, `WF09-lacak-status-reservasi.png`

### Checklist Pekerjaan:
- [ ] Implementasi normalisasi nomor WhatsApp ke format `628xxxxxxxxxx` (`NFR-07`) dan generator `kode_pesanan` unik (contoh: `HSC-YYYY-XXXX`).
- [ ] Buat API `POST /api/public/bookings` dengan transaksi ACID + *row-locking* (`SELECT ... FOR UPDATE` — `NFR-05`):
  - Validasi ulang ketersediaan kamar di dalam transaksi agar bebas *double-booking*.
  - Hitung total biaya & nominal DP, set `status_reservasi = 'MENUNGGU_DP'`, dan `batas_bayar_dp = now + 5 jam` (`FR-12`).
- [ ] Bangun halaman detail pemesanan & upload DP (`/reservasi/[kode]`) sesuai `WF03`:
  - Tampilkan rekening bank & QRIS statis, nominal DP, dan *countdown timer* 5 jam secara *real-time* (`FR-13`).
  - Sediakan form upload bukti transfer (validasi ekstensi/MIME JPG, JPEG, PNG, PDF maks. 2 MB, simpan dengan nama UUID — `FR-14`, `NFR-13`).
- [ ] Bangun halaman Lacak Status Reservasi Mandiri (`/lacak`) sesuai `WF09` menggunakan `kode_pesanan` + `no_whatsapp` (`FR-27`).

### Verifikasi & Git Milestone:
- Uji pembuatan reservasi mengunci kamar selama 5 jam, upload file > 2MB atau non-gambar/PDF ditolak, pelacakan dengan kode + WA menampilkan status & sisa tagihan dengan benar.
- **Branch**: `feat/fase-3-guest-booking`
- **Saran Commit**: `feat(booking): implement guest checkout with row-locking, 5h timer, and tracking`

---

## Fase 4: Dasbor Admin, Kalender Okupansi & Verifikasi Pembayaran DP (`FR-04` s.d. `FR-06`, `FR-15` s.d. `FR-18`)
**Referensi Wireframe**: `WF04-dashboard-admin.png`, `WF07-detail-verifikasi-dp.png`

### Checklist Pekerjaan:
- [ ] Buat API & halaman `/admin` (Dasbor Utama sesuai `WF04`):
  - Kartu metrik: total reservasi aktif bulan ini, `MENUNGGU_VERIFIKASI`, jadwal *Check-in* hari ini, *Check-out* hari ini, estimasi pendapatan (`FR-04`).
  - Kalender interaktif jadwal *check-in/check-out*, kamar terisi, dan blokir tanggal (`FR-05`).
  - Daftar *alert* reservasi mendekati batas 5 jam & belum diverifikasi (`FR-06`).
- [ ] Buat API & halaman Verifikasi Pembayaran DP (`/admin/verifikasi-dp` atau detail reservasi sesuai `WF07`):
  - Daftar reservasi `MENUNGGU_VERIFIKASI` + pratinjau gambar/PDF bukti transfer (`FR-15`).
  - Aksi **Konfirmasi DP Valid** $\rightarrow$ `DIKONFIRMASI`, hitung `sisa_tagihan`, kunci permanen di kalender (`FR-16`).
  - Aksi **Tolak Bukti DP** (wajib isi alasan penolakan) $\rightarrow$ `status_pembayaran = 'DITOLAK'`, `status_reservasi = 'DP_DITOLAK'` (`FR-17`).
- [ ] Implementasi pencatatan pelunasan saat *check-in/check-out* (tunai/transfer) $\rightarrow$ `LUNAS`, `sisa_tagihan = 0`, serta update status `CHECK_IN` dan `SELESAI` (`FR-18`).

### Verifikasi & Git Milestone:
- Uji konfirmasi DP mengubah status ke `DIKONFIRMASI` dan mengurangi sisa tagihan, penolakan tanpa alasan ditolak sistem, pelunasan menjadikan sisa tagihan Rp 0.
- **Branch**: `feat/fase-4-admin-dashboard-dp`
- **Saran Commit**: `feat(admin): build dashboard metrics, occupancy calendar, and dp verification`

---

## Fase 5: Manajemen Kamar, Reservasi Manual, Blokir Tanggal & Pembatalan (`FR-07`, `FR-08`, `FR-20` s.d. `FR-24`, `NFR-06`)
**Referensi Wireframe**: `WF06-manajemen-kamar.png`, `WF08-reservasi-manual-dan-blokir.png`, `WF10-kelola-pembatalan.png`

### Checklist Pekerjaan:
- [ ] Bangun modul CRUD Kamar (`/admin/kamar` sesuai `WF06`):
  - Tambah, lihat, ubah data kamar, harga, fasilitas, dan galeri foto (`FR-07`).
  - Nonaktifkan kamar menggunakan *soft delete* `status_aktif = false` (`FR-08`, `NFR-06`).
- [ ] Bangun modul Input Reservasi Manual (`/admin/reservasi-manual` sesuai `WF08` — `FR-22`):
  - Mendukung sumber `WALK_IN`, `WHATSAPP`, `TELEPON`, `TRAVELOKA`, `TIKET_COM` dengan transaksi *row-locking* anti bentrok yang sama persis dengan alur publik.
- [ ] Bangun modul Blokir Tanggal Kamar (`WF08` — `FR-23`, `FR-24`):
  - Form blokir rentang tanggal + alasan *maintenance*/pribadi; **wajib menolak** jika bertabrakan dengan reservasi aktif/terkonfirmasi.
- [ ] Bangun alur Pembatalan Reservasi (`WF09` & `WF10` — `FR-20`, `FR-21`):
  - Tamu dapat mengajukan batal jika status `DIKONFIRMASI` dan sebelum tanggal *check-in* $\rightarrow$ `DIAJUKAN_BATAL`.
  - Admin dapat menyetujui (`DIBATALKAN`, kunci kamar dilepas) atau menolak (kembali ke `DIKONFIRMASI` + alasan penolakan).

### Verifikasi & Git Milestone:
- Uji blokir tanggal ditolak saat bertabrakan dengan booking terkonfirmasi, soft delete menyembunyikan kamar dari publik tapi mempertahankan riwayat reservasi, alur pengajuan & persetujuan batal melepaskan kamar kembali.
- **Branch**: `feat/fase-5-operations-crud`
- **Saran Commit**: `feat(operations): implement room crud, manual booking, date blocking, and cancellations`

---

## Fase 6: Otomasi Auto-Cancel 5 Jam, WhatsApp Gateway, CMS & Laporan (`FR-19`, `FR-25`, `FR-26`, `FR-28` s.d. `FR-30`, `NFR-18`)
**Referensi Wireframe**: `WF11-laporan-dan-pendapatan.png`, `WF12-cms-wisata-dan-profil.png`

### Checklist Pekerjaan:
- [ ] Implementasi Scheduled Background Job / Endpoint Cron (`/api/cron/auto-cancel` diproteksi `CRON_SECRET` — `FR-19`):
  - Cari reservasi `MENUNGGU_DP` dengan `batas_bayar_dp < NOW()`, ubah ke `DIBATALKAN` secara atomik dan lepaskan kunci kamar.
- [ ] Implementasi service WhatsApp Gateway asinkron (`src/services/whatsapp.ts` — `FR-25`, `FR-26`, `NFR-18`):
  - Kirim notifikasi ke tamu (kode pesanan & batas DP, konfirmasi DP, tolak DP, pelunasan, pembatalan) dan ke admin (pesanan baru, upload bukti bayar, pengajuan batal).
  - Simpan riwayat ke tabel `NOTIFIKASI`; jika API eksternal gagal atau belum dikonfigurasi saat lokal, catat log tanpa menggagalkan transaksi utama.
- [ ] Bangun modul CMS Profil Homestay & Wisata Sawahlunto (`/admin/cms` sesuai `WF12` — `FR-30`).
- [ ] Bangun modul Laporan Reservasi & Pendapatan (`/admin/laporan` sesuai `WF11` — `FR-28`, `FR-29`):
  - Filter harian/mingguan/bulanan/rentang bebas, hitung total tamu, transaksi terkonfirmasi/lunas, *occupancy rate*, pendapatan bersih (tidak menghitung `DIBATALKAN`).
  - Fitur cetak & ekspor laporan ke **PDF** dan **Excel (.xlsx)** berkop surat Homestay Cendana.

### Verifikasi & Git Milestone:
- Uji endpoint cron membatalkan pesanan kedaluwarsa, gagal kirim WA tidak me-rollback transaksi reservasi, ekspor Excel/PDF menghasilkan data sesuai filter periode.
- **Branch**: `feat/fase-6-automation-cms-reports`
- **Saran Commit**: `feat(automation): add auto-cancel cron, async whatsapp gateway, cms, and reports`

---

## Fase 7: Pengujian Akhir, Audit NFR & Dokumentasi Deployment (`NFR-01` s.d. `NFR-18`)
**Tujuan**: Memastikan keandalan sistem secara menyeluruh sebelum produksi/sidang proyek.

### Checklist Pekerjaan:
- [ ] Pengujian *concurrency* (dua request booking bersamaan pada kamar & tanggal sama $\rightarrow$ hanya 1 yang berhasil, 1 ditolak bersih oleh *row-locking* `NFR-05`).
- [ ] Audit keamanan: proteksi XSS/CSRF, upload file ilegal, rate limit login, proteksi rute admin (`NFR-08` s.d. `NFR-13`).
- [ ] Audit responsivitas & kecepatan muat halaman publik pada viewport 360px dan 1920px (`NFR-01`, `NFR-14`, `NFR-16`).
- [ ] Jalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build` tanpa error.
- [ ] Lengkapi `README.md` (panduan instalasi, env vars, migrasi DB, seed, dan cara menjalankan scheduler cron).

### Verifikasi & Git Milestone:
- Seluruh test & production build lulus tanpa warning/error kritis.
- **Branch**: `test/fase-7-verification`
- **Saran Commit**: `test: verify concurrency, security, responsiveness, and finalize docs`

---

## Panduan Git, Branching Per Fitur & Push ke GitHub

1. **Pastikan `.gitignore` Aman**:
   - Mengabaikan `.env`, `.env.local`, `node_modules/`, `.next/`, serta folder upload bukti transfer lokal (`storage/uploads/` atau `public/uploads/`).
2. **Buat Branch Baru Sebelum Memulai Setiap Fase/Fitur**:
   - Agar progres tiap fitur terlihat jelas di GitHub dan branch `main` tetap aman jika terjadi error:
     ```bash
     git checkout main
     git pull origin main
     git checkout -b <nama-branch-fase>
     ```
3. **Verifikasi, Commit & Push Otomatis Setelah Fase Selesai**:
   - Jalankan verifikasi: `npm run lint`, `npx tsc --noEmit`, dan `npm run build`.
   - Setelah verifikasi **lulus**, langsung *commit* dan *push* branch fitur tersebut ke GitHub, lalu *merge* ke `main`:
     ```bash
     git add .
     git commit -m "<pesan-commit-fase>"
     git push -u origin <nama-branch-fase>
     git checkout main
     git merge --no-ff <nama-branch-fase> -m "merge: <nama-branch-fase> into main"
     git push origin main
     ```
4. **Rollback Aman Jika Ada Error**:
   - Jika terjadi error di branch fitur, `main` tidak terganggu. Cukup kembali ke `main` (`git checkout main`) atau reset ke commit stabil sebelumnya.
