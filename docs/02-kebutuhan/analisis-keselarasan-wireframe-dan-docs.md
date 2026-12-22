# Analisis Keselarasan Wireframe dan Seluruh Dokumen Perancangan
## Sistem Informasi Homestay Cendana Kota Sawahlunto

Dokumen ini menyajikan hasil audit dan analisis keterlacakan (*traceability analysis*) antara seluruh antarmuka **Wireframe (`WF01` s.d. `WF12`)** dengan artefak perancangan lainnya di direktori `docs/` (*Use Case, Kebutuhan Fungsional, ERD/PDM, Class Diagram, Sequence Diagram, Activity Diagram, dan BPMN*).

---

### 1. Matriks Keterlacakan Antarmuka (Traceability Matrix)

| Kode WF | Nama Antarmuka Wireframe | Kebutuhan Fungsional (FR) | Use Case Terkait | Sequence Diagram (SQ) | Activity Diagram (AD) | Kelas / Entitas Terkait |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| **WF01** | Katalog Kamar (Desktop) | FR-09, FR-10 | UC-01, UC-12 | SQ-01 | - | `Kamar`, `Fasilitas`, `Foto` |
| **WF02** | Katalog Kamar (Mobile Responsive) | FR-09, FR-10, NFR-14 | UC-01, UC-12 | SQ-01 | - | `Kamar`, `Fasilitas`, `Foto` |
| **WF03** | Formulir Booking & Upload Bukti DP | FR-11, FR-12, FR-13, FR-14 | UC-02, UC-03, UC-12 | SQ-02 | AD-01 | `Tamu`, `Reservasi`, `Pembayaran` |
| **WF04** | Dashboard Utama Admin & Kalender | FR-04, FR-05, FR-06 | UC-08, UC-10 | - | - | `Reservasi`, `Kamar`, `BlokirTanggal` |
| **WF05** | Login Administrator | FR-01, FR-02, FR-03, NFR-08..12 | UC-05 | SQ-06 | AD-05 (Rekomendasi) | `Admin` |
| **WF06** | Manajemen Data Kamar (CRUD) | FR-07, FR-08, NFR-06 | UC-09 | - | AD-06 (Rekomendasi) | `Kamar`, `Fasilitas`, `Foto` |
| **WF07** | Detail Verifikasi Pembayaran DP | FR-15, FR-16, FR-17, FR-18 | UC-07, UC-13 | SQ-03 | AD-02, AD-03 | `Pembayaran`, `Reservasi`, `Notifikasi` |
| **WF08** | Reservasi Manual & Blokir Tanggal | FR-22, FR-23, FR-24 | UC-06, UC-09, UC-12 | SQ-07, SQ-08 | AD-07 (Rekomendasi) | `Reservasi`, `Kamar`, `BlokirTanggal` |
| **WF09** | Pelacakan Status Reservasi Mandiri | FR-27, FR-13, FR-19 | UC-04, UC-14 | SQ-05 | AD-04 | `Reservasi`, `Tamu`, `Pembayaran` |
| **WF10** | Pengajuan & Kelola Pembatalan | FR-20, FR-21, FR-25, FR-26 | UC-14, UC-13 | SQ-04 | AD-08 (Rekomendasi) | `Pembatalan`, `Reservasi`, `Kamar` |
| **WF11** | Laporan Reservasi & Pendapatan | FR-28, FR-29 | UC-08 | - | AD-09 (Rekomendasi) | `Reservasi`, `Pembayaran` |
| **WF12** | CMS Profil Homestay & Wisata | FR-30 | UC-11 | - | AD-10 (Rekomendasi) | `Homestay`, `DestinasiWisata`, `Foto` |

---

### 2. Temuan Audit Kesesuaian & Rekomendasi Penyesuaian

#### A. Standarisasi Nama Berkas Wireframe (`docs/wireframe/`)
* **Status Sebelumnya:** 4 file pertama menggunakan nama bebas tanpa penomoran (`katalog-kamar-desktop.png`, `Katalog-kamar-mobile.png`, `Booking-dan-upload-bukti-transfer.png`, `dashboard-admin.png`), sedangkan 8 file baru menggunakan prefix `WF05` s.d. `WF12`.
* **Aksi Penyesuaian:** Telah distandarisasi secara urut menjadi `WF01` s.d. `WF12` agar memudahkan perujukan pada naskah laporan tugas akhir.

#### B. Standarisasi Nama Berkas Sequence Diagram (`docs/sequence-diagram/`)
* **Status Saat Ini:** Format nama berkas tidak seragam (sebagian kecil huruf kecil dengan tanda minus, sebagian besar huruf kapital dengan spasi dan tanda kurung):
  1. `SQ1-membuat-ketersediaan-kamar.md` ➔ Dianjurkan: `SQ01-cek-ketersediaan-kamar.md`
  2. `SQ2-membuat-reservasi.md` ➔ Dianjurkan: `SQ02-membuat-reservasi.md`
  3. `SQ3-Konfirmasi Pembayaran DP.md` ➔ Dianjurkan: `SQ03-konfirmasi-pembayaran-dp.md`
  4. `SQ4-Pembatalan Reservasi.md` ➔ Dianjurkan: `SQ04-pembatalan-reservasi.md`
  5. `SQ5-Pembatalan Otomatis (DP Melewati 5 Jam).md` ➔ Dianjurkan: `SQ05-pembatalan-otomatis-5-jam.md`
  6. `SQ6-Admin Login.md` ➔ Dianjurkan: `SQ06-admin-login.md`
  7. `SQ7-Input Reservasi Manual.md` ➔ Dianjurkan: `SQ07-input-reservasi-manual.md`
  8. `SQ8-Blokir Tanggal Kamar.md` ➔ Dianjurkan: `SQ08-blokir-tanggal-kamar.md`

#### C. Kelengkapan Berkas Activity Diagram (`docs/activity-diagram/`)
* **Temuan:** Di direktori `docs/activity-diagram/` baru terdapat 4 diagram (`AD1.md` s.d. `AD4.md`):
  - `AD1.md`: Reservasi Mandiri oleh Tamu (`WF03`)
  - `AD2.md`: Konfirmasi Reservasi DP Valid (`WF07`)
  - `AD3.md`: Tolak Pembayaran DP (`WF07`)
  - `AD4.md`: Pembatalan Otomatis 5 Jam (`WF09`)
* **Rekomendasi:** Untuk keselarasan penuh dengan Use Case dan Wireframe, perlu dilengkapi berkas Activity Diagram untuk:
  - `AD05`: Login Admin (`WF05`)
  - `AD06`: Input Reservasi Manual (`WF08`)
  - `AD07`: Blokir Tanggal Kamar (`WF08`)
  - `AD08`: Pengajuan & Persetujuan Pembatalan Tamu (`WF10`)
  - `AD09`: Manajemen Kamar CRUD (`WF06`)
  - `AD10`: Laporan & Rekap Pendapatan (`WF11`)
  - `AD11`: Kelola Konten CMS Wisata & Profil (`WF12`)

#### D. Konsistensi Status Reservasi di Seluruh Dokumen
* Seluruh dokumen (*Class Diagram, FR, Tabel Relasi, Wireframe*) telah menyepakati 7 status reservasi:
  1. `MENUNGGU_DP` (kamar terkunci sementara 5 jam)
  2. `MENUNGGU_VERIFIKASI` (bukti bayar terunggah)
  3. `DIKONFIRMASI` (DP diterima, kamar terkunci permanen)
  4. `CHECK_IN` (tamu tiba di homestay & pelunasan sisa tagihan)
  5. `SELESAI` (tamu check-out)
  6. `DIBATALKAN` (otomatis 5 jam atau disetujui admin)
  7. `DP_DITOLAK` / `KEDALUWARSA`

