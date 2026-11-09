# Perancangan Basis Data: ERD Chen & Tabel Relasi (Physical Data Model)
### Sistem Informasi Homestay Cendana Kota Sawahlunto

Dokumen ini memuat rancangan basis data lengkap yang diselaraskan 100% dengan [Class Diagram](class-diagram.md) dan spesifikasi sistem [usecase-homestay-cendana.md](usecase-homestay-cendana.md).

Rancangan ini dibagi menjadi 2 model standar akademik:
1. **Model Konseptual (ERD Notasi Chen - Setelah Normalisasi 3NF)**: Menggunakan simbol Entitas (persegi), Relasi (belah ketupat), dan Atribut (oval) tanpa kolom Foreign Key teknis.
2. **Model Fisik (Tabel Relasi / Physical Data Model - PDM)**: Menampilkan skema tabel database relasional nyata lengkap dengan kolom `PK`, `FK`, tipe data DBMS (`INT`, `VARCHAR`, `DECIMAL`, `DATETIME`, dll.), serta relasi Crow's Foot.

---

## 1. ERD (Entity-Relationship Diagram) — Notasi Chen (3NF)

Pada pemodelan konseptual Chen:
- **Persegi Panjang** = Entitas
- **Belah Ketupat (Diamond)** = Hubungan/Relasi antar entitas beserta derajat kardinalitasnya (1:1, 1:N, M:N)
- **Oval / Elips** = Atribut entitas (atribut **Primary Key digarisbawahi**)
- *Catatan kaidah Chen*: Kolom *Foreign Key* (FK) **tidak dimunculkan** sebagai atribut entitas karena hubungannya sudah diwakili oleh belah ketupat relasi. Relasi Many-to-Many antara Kamar dan Fasilitas telah dinormalisasi menjadi entitas asosiatif `Kamar_Fasilitas`.

```mermaid
flowchart TB
    %% Styling
    classDef entity fill:#dbeafe,stroke:#1d4ed8,stroke-width:2px,color:#1e3a8a,font-weight:bold;
    classDef rel fill:#dcfce7,stroke:#15803d,stroke-width:2px,color:#14532d;
    classDef attr fill:#fef3c7,stroke:#b45309,stroke-width:1px,color:#78350f;
    classDef pk fill:#fef08a,stroke:#854d0e,stroke-width:2px,color:#713f12,font-weight:bold,text-decoration:underline;

    %% ENTITAS UTAMA
    E_TAMU["Tamu"]:::entity
    E_RESERVASI["Reservasi"]:::entity
    E_PEMBAYARAN["Pembayaran"]:::entity
    E_PEMBATALAN["Pembatalan"]:::entity
    E_KAMAR["Kamar"]:::entity
    E_FASILITAS["Fasilitas"]:::entity
    E_KM_FAS["Kamar_Fasilitas"]:::entity
    E_BLOKIR["Blokir_Tanggal"]:::entity
    E_HOMESTAY["Homestay"]:::entity
    E_FOTO["Foto"]:::entity
    E_ADMIN["Admin"]:::entity
    E_NOTIF["Notifikasi"]:::entity
    E_DESTINASI["Destinasi_Wisata"]:::entity
    E_KONTEN["Konten_Halaman"]:::entity

    %% RELASI (BELAH KETUPAT)
    R_MENGAJUKAN{"mengajukan"}:::rel
    R_MEMILIKI_KM{"memiliki"}:::rel
    R_MEMESAN{"memesan"}:::rel
    R_BAYAR{"dibayar lewat"}:::rel
    R_BATAL{"dibatalkan lewat"}:::rel
    R_BLOKIR{"memiliki blokir"}:::rel
    R_KM_FAS1{"memiliki"}:::rel
    R_KM_FAS2{"terdiri dari"}:::rel
    R_FOTO_KM{"memiliki"}:::rel
    R_FOTO_HS{"galeri"}:::rel
    R_FOTO_DS{"memiliki"}:::rel
    R_PICU_NOTIF{"memicu"}:::rel
    R_ADM_RES{"mengelola"}:::rel
    R_ADM_BATAL{"menyetujui"}:::rel
    R_ADM_KM{"mengelola"}:::rel
    R_ADM_BLOKIR{"membuat"}:::rel
    R_ADM_DEST{"mengelola"}:::rel
    R_ADM_KONTEN{"mengubah"}:::rel
    R_HS_KONTEN{"menampilkan"}:::rel

    %% ATRIBUT TAMU
    A_T_ID(["<u>id_tamu</u>"]):::pk
    A_T_NAMA(["nama_lengkap"]):::attr
    A_T_WA(["no_whatsapp"]):::attr
    A_T_EMAIL(["email"]):::attr
    E_TAMU --- A_T_ID & A_T_NAMA & A_T_WA & A_T_EMAIL

    %% ATRIBUT RESERVASI
    A_R_ID(["<u>id_reservasi</u>"]):::pk
    A_R_KODE(["kode_pesanan"]):::attr
    A_R_CIN(["tgl_check_in"]):::attr
    A_R_COUT(["tgl_check_out"]):::attr
    A_R_JML(["jumlah_tamu"]):::attr
    A_R_TOTAL(["total_harga"]):::attr
    A_R_BAYAR(["total_dibayar"]):::attr
    A_R_SISA(["sisa_tagihan"]):::attr
    A_R_STAT(["status_reservasi"]):::attr
    A_R_SUMBER(["sumber_reservasi"]):::attr
    A_R_BATAS(["batas_bayar_dp"]):::attr
    E_RESERVASI --- A_R_ID & A_R_KODE & A_R_CIN & A_R_COUT & A_R_JML & A_R_TOTAL & A_R_BAYAR & A_R_SISA & A_R_STAT & A_R_SUMBER & A_R_BATAS

    %% ATRIBUT PEMBAYARAN
    A_P_ID(["<u>id_pembayaran</u>"]):::pk
    A_P_JENIS(["jenis_pembayaran"]):::attr
    A_P_JML(["jumlah"]):::attr
    A_P_METODE(["metode"]):::attr
    A_P_BUKTI(["bukti_bayar"]):::attr
    A_P_STAT(["status_pembayaran"]):::attr
    A_P_WAKTU(["waktu_bayar"]):::attr
    E_PEMBAYARAN --- A_P_ID & A_P_JENIS & A_P_JML & A_P_METODE & A_P_BUKTI & A_P_STAT & A_P_WAKTU

    %% ATRIBUT PEMBATALAN
    A_B_ID(["<u>id_pembatalan</u>"]):::pk
    A_B_ALASAN(["alasan"]):::attr
    A_B_STAT(["status_pembatalan"]):::attr
    A_B_AJU(["waktu_pengajuan"]):::attr
    A_B_PUTUS(["waktu_keputusan"]):::attr
    E_PEMBATALAN --- A_B_ID & A_B_ALASAN & A_B_STAT & A_B_AJU & A_B_PUTUS

    %% ATRIBUT KAMAR
    A_K_ID(["<u>id_kamar</u>"]):::pk
    A_K_NAMA(["nama_kamar"]):::attr
    A_K_TIPE(["tipe"]):::attr
    A_K_KAP(["kapasitas"]):::attr
    A_K_HARGA(["harga"]):::attr
    A_K_DESK(["deskripsi"]):::attr
    A_K_STAT(["status_aktif"]):::attr
    E_KAMAR --- A_K_ID & A_K_NAMA & A_K_TIPE & A_K_KAP & A_K_HARGA & A_K_DESK & A_K_STAT

    %% ATRIBUT FASILITAS
    A_F_ID(["<u>id_fasilitas</u>"]):::pk
    A_F_NAMA(["nama_fasilitas"]):::attr
    A_F_IKON(["ikon"]):::attr
    E_FASILITAS --- A_F_ID & A_F_NAMA & A_F_IKON

    %% ATRIBUT BLOKIR TANGGAL
    A_BL_ID(["<u>id_blokir</u>"]):::pk
    A_BL_MULAI(["tanggal_mulai"]):::attr
    A_BL_SELESAI(["tanggal_selesai"]):::attr
    A_BL_ALASAN(["alasan"]):::attr
    E_BLOKIR --- A_BL_ID & A_BL_MULAI & A_BL_SELESAI & A_BL_ALASAN

    %% ATRIBUT ADMIN
    A_AD_ID(["<u>id_admin</u>"]):::pk
    A_AD_NAMA(["nama_lengkap"]):::attr
    A_AD_USER(["username"]):::attr
    A_AD_PASS(["password_hash"]):::attr
    E_ADMIN --- A_AD_ID & A_AD_NAMA & A_AD_USER & A_AD_PASS

    %% ATRIBUT HOMESTAY
    A_H_ID(["<u>id_homestay</u>"]):::pk
    A_H_NAMA(["nama"]):::attr
    A_H_ALMT(["alamat"]):::attr
    A_H_WA(["no_whatsapp"]):::attr
    A_H_IN(["jam_check_in"]):::attr
    A_H_OUT(["jam_check_out"]):::attr
    E_HOMESTAY --- A_H_ID & A_H_NAMA & A_H_ALMT & A_H_WA & A_H_IN & A_H_OUT

    %% HUBUNGAN RELASI & KARDINALITAS
    E_TAMU ---|1| R_MENGAJUKAN ---|N| E_RESERVASI
    E_RESERVASI ---|N| R_MEMESAN ---|1| E_KAMAR
    E_RESERVASI ---|1| R_BAYAR ---|N| E_PEMBAYARAN
    E_RESERVASI ---|1| R_BATAL ---|0..1| E_PEMBATALAN
    E_RESERVASI ---|1| R_PICU_NOTIF ---|N| E_NOTIF

    E_HOMESTAY ---|1| R_MEMILIKI_KM ---|N| E_KAMAR
    E_KAMAR ---|1| R_BLOKIR ---|N| E_BLOKIR

    %% Normalisasi Many-to-Many Kamar & Fasilitas
    E_KAMAR ---|1| R_KM_FAS1 ---|N| E_KM_FAS
    E_FASILITAS ---|1| R_KM_FAS2 ---|N| E_KM_FAS

    %% Foto
    E_KAMAR ---|1| R_FOTO_KM ---|N| E_FOTO
    E_HOMESTAY ---|1| R_FOTO_HS ---|N| E_FOTO
    E_DESTINASI ---|1| R_FOTO_DS ---|N| E_FOTO

    %% Admin ke Entitas Operasional
    E_ADMIN ---|1| R_ADM_RES ---|N| E_RESERVASI
    E_ADMIN ---|1| R_ADM_BATAL ---|N| E_PEMBATALAN
    E_ADMIN ---|1| R_ADM_KM ---|N| E_KAMAR
    E_ADMIN ---|1| R_ADM_BLOKIR ---|N| E_BLOKIR
    E_ADMIN ---|1| R_ADM_DEST ---|N| E_DESTINASI
    E_ADMIN ---|1| R_ADM_KONTEN ---|N| E_KONTEN
    E_HOMESTAY ---|1| R_HS_KONTEN ---|N| E_KONTEN
```

---

## 2. Tabel Relasi (Physical Data Model / PDM)

Model ini merepresentasikan struktur tabel database nyata (MySQL / PostgreSQL). Setiap tabel memuat kolom kunci (`PK`, `FK`), tipe data fisik, dan kardinalitas Crow's Foot.

```mermaid
erDiagram

    HOMESTAY {
        int id_homestay PK
        string nama
        text alamat
        text deskripsi
        string no_whatsapp
        string email
        string jam_check_in
        string jam_check_out
    }

    KAMAR {
        int id_kamar PK
        int id_homestay FK
        string nama_kamar
        string tipe
        int kapasitas
        decimal harga
        text deskripsi
        boolean status_aktif
    }

    FASILITAS {
        int id_fasilitas PK
        string nama_fasilitas
        string ikon
    }

    KAMAR_FASILITAS {
        int id_kamar PK "FK ke KAMAR"
        int id_fasilitas PK "FK ke FASILITAS"
    }

    BLOKIR_TANGGAL {
        int id_blokir PK
        int id_kamar FK
        int id_admin FK
        date tanggal_mulai
        date tanggal_selesai
        string alasan
        datetime created_at
    }

    TAMU {
        int id_tamu PK
        string nama_lengkap
        string no_whatsapp
        string email
    }

    RESERVASI {
        int id_reservasi PK
        string kode_pesanan UK "Kode Unik misal: HSC-2026-001"
        int id_tamu FK
        int id_kamar FK
        int id_admin FK "Nullable jika input manual admin"
        date tanggal_check_in
        date tanggal_check_out
        int jumlah_tamu
        decimal total_harga
        decimal total_dibayar
        decimal sisa_tagihan
        string status_reservasi
        string sumber_reservasi
        text catatan
        datetime batas_bayar_dp "Batas toleransi 5 jam"
        datetime waktu_dibuat
    }

    PEMBAYARAN {
        int id_pembayaran PK
        int id_reservasi FK
        string jenis_pembayaran "DP / Pelunasan"
        decimal jumlah
        string metode "Transfer / QRIS / Tunai"
        string bukti_bayar "Path file bukti bayar"
        string status_pembayaran
        text catatan_admin
        datetime waktu_bayar
        datetime waktu_verifikasi
    }

    PEMBATALAN {
        int id_pembatalan PK
        int id_reservasi FK
        int id_admin FK "Admin yang memvalidasi"
        text alasan
        string status_pembatalan
        text catatan_admin
        datetime waktu_pengajuan
        datetime waktu_keputusan
    }

    NOTIFIKASI {
        int id_notifikasi PK
        int id_reservasi FK "Nullable"
        string penerima "Nomor WhatsApp tamu / admin"
        string jenis "Jenis Notifikasi"
        text pesan
        string status_kirim
        datetime waktu_kirim
    }

    ADMIN {
        int id_admin PK
        string nama_lengkap
        string username UK
        string password_hash
    }

    DESTINASI_WISATA {
        int id_destinasi PK
        int id_admin FK
        string nama_destinasi
        text deskripsi
        string lokasi
        decimal jarak_dari_homestay
    }

    KONTEN_HALAMAN {
        int id_konten PK
        int id_admin FK
        int id_homestay FK
        string nama_halaman
        string judul
        text isi
        datetime terakhir_diubah
    }

    FOTO {
        int id_foto PK
        int id_homestay FK "Nullable"
        int id_kamar FK "Nullable"
        int id_destinasi FK "Nullable"
        string url
        string keterangan
        int urutan
    }

    %% RELASI TABEL (CROW'S FOOT NOTATION)
    HOMESTAY ||--o{ KAMAR : "memiliki"
    HOMESTAY ||--o{ FOTO : "galeri"
    HOMESTAY ||--o{ KONTEN_HALAMAN : "memuat"

    KAMAR ||--o{ KAMAR_FASILITAS : "memiliki"
    FASILITAS ||--o{ KAMAR_FASILITAS : "dihubungkan"
    KAMAR ||--o{ BLOKIR_TANGGAL : "diblokir"
    KAMAR ||--o{ FOTO : "memiliki"
    KAMAR ||--o{ RESERVASI : "dipesan"

    TAMU ||--o{ RESERVASI : "mengajukan"
    RESERVASI ||--o{ PEMBAYARAN : "dibayar"
    RESERVASI ||--o| PEMBATALAN : "diajukan"
    RESERVASI ||--o{ NOTIFIKASI : "memicu"

    ADMIN ||--o{ RESERVASI : "input_manual"
    ADMIN ||--o{ PEMBATALAN : "memvalidasi"
    ADMIN ||--o{ BLOKIR_TANGGAL : "membuat"
    ADMIN ||--o{ DESTINASI_WISATA : "mengelola"
    ADMIN ||--o{ KONTEN_HALAMAN : "mengubah"

    DESTINASI_WISATA ||--o{ FOTO : "memiliki"
```

---

## 3. Kamus Data Rinci Struktur Tabel (Data Dictionary)

Berikut adalah ringkasan kamus data tabel yang siap diimplementasikan ke MySQL/PostgreSQL:

### 1. Tabel `homestay`
Menyimpan profil utama penginapan Homestay Cendana Kota Sawahlunto.
- `id_homestay` (INT, PK, AUTO_INCREMENT)
- `nama` (VARCHAR(100), NOT NULL)
- `alamat` (TEXT, NOT NULL)
- `deskripsi` (TEXT)
- `no_whatsapp` (VARCHAR(20), NOT NULL)
- `email` (VARCHAR(100))
- `jam_check_in` (VARCHAR(10), DEFAULT '14:00')
- `jam_check_out` (VARCHAR(10), DEFAULT '12:00')

### 2. Tabel `kamar`
Menyimpan master data kamar/ruangan.
- `id_kamar` (INT, PK, AUTO_INCREMENT)
- `id_homestay` (INT, FK ke `homestay.id_homestay`)
- `nama_kamar` (VARCHAR(100), NOT NULL)
- `tipe` (VARCHAR(50), NOT NULL) — contoh: AC, Non-AC, Family Room
- `kapasitas` (INT, NOT NULL) — jumlah orang
- `harga` (DECIMAL(12,2), NOT NULL) — tarif per malam
- `deskripsi` (TEXT)
- `status_aktif` (BOOLEAN, DEFAULT TRUE)

### 3. Tabel `fasilitas` & `kamar_fasilitas`
Master fasilitas dan tabel pivot (Many-to-Many).
- **`fasilitas`**: `id_fasilitas` (INT, PK), `nama_fasilitas` (VARCHAR(100)), `ikon` (VARCHAR(50))
- **`kamar_fasilitas`**: `id_kamar` (INT, PK, FK), `id_fasilitas` (INT, PK, FK)

### 4. Tabel `tamu`
Menyimpan identitas tamu (calon penyewa).
- `id_tamu` (INT, PK, AUTO_INCREMENT)
- `nama_lengkap` (VARCHAR(150), NOT NULL)
- `no_whatsapp` (VARCHAR(20), NOT NULL)
- `email` (VARCHAR(100), NOT NULL)

### 5. Tabel `reservasi`
Entitas inti transaksi pemesanan kamar.
- `id_reservasi` (INT, PK, AUTO_INCREMENT)
- `kode_pesanan` (VARCHAR(50), UNIQUE, NOT NULL) — misal `HSC-2026-001`
- `id_tamu` (INT, FK ke `tamu.id_tamu`)
- `id_kamar` (INT, FK ke `kamar.id_kamar`)
- `id_admin` (INT, NULLABLE, FK ke `admin.id_admin`) — terisi jika reservasi offline diinput oleh admin
- `tanggal_check_in` (DATE, NOT NULL)
- `tanggal_check_out` (DATE, NOT NULL)
- `jumlah_tamu` (INT, NOT NULL)
- `total_harga` (DECIMAL(12,2), NOT NULL)
- `total_dibayar` (DECIMAL(12,2), DEFAULT 0)
- `sisa_tagihan` (DECIMAL(12,2), NOT NULL)
- `status_reservasi` (ENUM('MENUNGGU_DP', 'DP_DIBAYAR', 'DIKONFIRMASI', 'CHECK_IN', 'SELESAI', 'DIBATALKAN', 'KEDALUWARSA'))
- `sumber_reservasi` (ENUM('WEBSITE', 'WHATSAPP', 'TRAVELOKA', 'TIKET_COM', 'MULUT_KE_MULUT'))
- `catatan` (TEXT)
- `batas_bayar_dp` (DATETIME, NOT NULL) — toleransi 5 jam
- `waktu_dibuat` (DATETIME, DEFAULT CURRENT_TIMESTAMP)

### 6. Tabel `pembayaran`
Pencatatan riwayat transaksi uang muka (DP) dan pelunasan.
- `id_pembayaran` (INT, PK, AUTO_INCREMENT)
- `id_reservasi` (INT, FK ke `reservasi.id_reservasi`)
- `jenis_pembayaran` (ENUM('DP', 'PELUNASAN', 'PERPANJANGAN'))
- `jumlah` (DECIMAL(12,2), NOT NULL)
- `metode` (VARCHAR(50)) — QRIS, Transfer BCA/BRI, Tunai
- `bukti_bayar` (VARCHAR(255)) — link upload struk
- `status_pembayaran` (ENUM('MENUNGGU_VERIFIKASI', 'DITERIMA', 'DITOLAK'))
- `catatan_admin` (TEXT)
- `waktu_bayar` (DATETIME)
- `waktu_verifikasi` (DATETIME)

### 7. Tabel `pembatalan`
Mencatat pengajuan pembatalan kamar oleh tamu atau keputusan admin.
- `id_pembatalan` (INT, PK, AUTO_INCREMENT)
- `id_reservasi` (INT, FK ke `reservasi.id_reservasi`)
- `id_admin` (INT, NULLABLE, FK ke `admin.id_admin`)
- `alasan` (TEXT, NOT NULL)
- `status_pembatalan` (ENUM('DIAJUKAN', 'DISETUJUI', 'DITOLAK'))
- `catatan_admin` (TEXT)
- `waktu_pengajuan` (DATETIME, DEFAULT CURRENT_TIMESTAMP)
- `waktu_keputusan` (DATETIME)

### 8. Tabel `blokir_tanggal`
Fitur admin untuk mengunci ketersediaan kamar (misal sedang perbaikan / perayaan keluarga pemilik).
- `id_blokir` (INT, PK, AUTO_INCREMENT)
- `id_kamar` (INT, FK ke `kamar.id_kamar`)
- `id_admin` (INT, FK ke `admin.id_admin`)
- `tanggal_mulai` (DATE, NOT NULL)
- `tanggal_selesai` (DATE, NOT NULL)
- `alasan` (VARCHAR(255))
- `created_at` (DATETIME, DEFAULT CURRENT_TIMESTAMP)

### 9. Tabel `notifikasi`
Log pengiriman pesan otomatis (WhatsApp gateway).
- `id_notifikasi` (INT, PK, AUTO_INCREMENT)
- `id_reservasi` (INT, NULLABLE, FK ke `reservasi.id_reservasi`)
- `penerima` (VARCHAR(50), NOT NULL)
- `jenis` (VARCHAR(50), NOT NULL)
- `pesan` (TEXT, NOT NULL)
- `status_kirim` (VARCHAR(20), DEFAULT 'PENDING')
- `waktu_kirim` (DATETIME)

### 10. Tabel `admin`
Akun login administrator dan pemilik homestay.
- `id_admin` (INT, PK, AUTO_INCREMENT)
- `nama_lengkap` (VARCHAR(100), NOT NULL)
- `username` (VARCHAR(50), UNIQUE, NOT NULL)
- `password_hash` (VARCHAR(255), NOT NULL)

### 11. Tabel `destinasi_wisata`
Konten katalog tempat wisata Sawahlunto di landing page.
- `id_destinasi` (INT, PK, AUTO_INCREMENT)
- `id_admin` (INT, FK ke `admin.id_admin`)
- `nama_destinasi` (VARCHAR(150), NOT NULL)
- `deskripsi` (TEXT)
- `lokasi` (VARCHAR(255))
- `jarak_dari_homestay` (DECIMAL(5,2))

### 12. Tabel `konten_halaman`
CMS dinamis untuk FAQ, profil, banner, dan kebijakan.
- `id_konten` (INT, PK, AUTO_INCREMENT)
- `id_admin` (INT, FK ke `admin.id_admin`)
- `id_homestay` (INT, FK ke `homestay.id_homestay`)
- `nama_halaman` (VARCHAR(50), NOT NULL)
- `judul` (VARCHAR(255), NOT NULL)
- `isi` (TEXT, NOT NULL)
- `terakhir_diubah` (DATETIME)

### 13. Tabel `foto`
Galeri foto terpadu untuk Homestay, Kamar, maupun Destinasi Wisata.
- `id_foto` (INT, PK, AUTO_INCREMENT)
- `id_homestay` (INT, NULLABLE, FK ke `homestay.id_homestay`)
- `id_kamar` (INT, NULLABLE, FK ke `kamar.id_kamar`)
- `id_destinasi` (INT, NULLABLE, FK ke `destinasi_wisata.id_destinasi`)
- `url` (VARCHAR(255), NOT NULL)
- `keterangan` (VARCHAR(150))
- `urutan` (INT, DEFAULT 0)
