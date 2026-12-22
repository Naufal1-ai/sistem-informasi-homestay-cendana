# Tabel Relasi (Physical Data Model / PDM)
### Sistem Informasi Homestay Cendana Kota Sawahlunto

Dokumen ini memuat **Tabel Relasi (Physical Data Model)** yang diselaraskan 100% dengan [Class Diagram](class-diagram.md) dan [usecase-homestay-cendana.md](usecase-homestay-cendana.md).

Tabel Relasi ini menyajikan:
1. **Diagram Skema Relasi (Crow's Foot)** yang menghubungkan Primary Key (PK) ke Foreign Key (FK).
2. **Format Tabel Fisik Database (3NF)** lengkap dengan kolom PK/FK, nama kolom, tipe data DBMS (MySQL/PostgreSQL), dan keterangannya seperti format standar PDM.

---

## 1. Diagram Tabel Relasi (Crow's Foot Notation)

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
        string kode_pesanan UK "Kode Unik Reservasi"
        int id_tamu FK
        int id_kamar FK
        int id_admin FK "Nullable jika dibuat tamu"
        date tanggal_check_in
        date tanggal_check_out
        int jumlah_tamu
        decimal total_harga
        decimal total_dibayar
        decimal sisa_tagihan
        string status_reservasi
        string sumber_reservasi
        text catatan
        datetime batas_bayar_dp "Batas DP 5 Jam"
        datetime waktu_dibuat
    }

    PEMBAYARAN {
        int id_pembayaran PK
        int id_reservasi FK
        string jenis_pembayaran "DP / Pelunasan"
        decimal jumlah
        string metode "Transfer / QRIS / Tunai"
        string bukti_bayar "Path file struk"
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
        string penerima "Nomor WhatsApp"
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

    %% KARDINALITAS DAN RELASI (CROW'S FOOT)
    HOMESTAY ||--o{ KAMAR : "memiliki"
    HOMESTAY ||--o{ FOTO : "galeri"
    HOMESTAY ||--o{ KONTEN_HALAMAN : "menampilkan"

    KAMAR ||--o{ KAMAR_FASILITAS : "memiliki"
    FASILITAS ||--o{ KAMAR_FASILITAS : "dihubungkan"
    KAMAR ||--o{ BLOKIR_TANGGAL : "diblokir"
    KAMAR ||--o{ FOTO : "memiliki"
    KAMAR ||--o{ RESERVASI : "dipesan"

    TAMU ||--o{ RESERVASI : "mengajukan"
    RESERVASI ||--o{ PEMBAYARAN : "dibayar"
    RESERVASI ||--o| PEMBATALAN : "dibatalkan"
    RESERVASI ||--o{ NOTIFIKASI : "memicu"

    ADMIN ||--o{ RESERVASI : "input_manual"
    ADMIN ||--o{ PEMBATALAN : "menyetujui"
    ADMIN ||--o{ BLOKIR_TANGGAL : "membuat"
    ADMIN ||--o{ DESTINASI_WISATA : "mengelola"
    ADMIN ||--o{ KONTEN_HALAMAN : "mengubah"

    DESTINASI_WISATA ||--o{ FOTO : "memiliki"
```

---

## 2. Struktur Fisik Tabel Relasi (Physical Data Model)

Berikut adalah representasi detail setiap tabel dalam bentuk skema relasi fisik basis data (3NF):

### 1. Tabel: `homestay`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_homestay` | INT AUTO_INCREMENT | Primary Key |
| | `nama` | VARCHAR(100) | Nama homestay |
| | `alamat` | TEXT | Alamat lengkap di Sawahlunto |
| | `deskripsi` | TEXT | Profil singkat penginapan |
| | `no_whatsapp` | VARCHAR(20) | Kontak resmi WhatsApp penginapan |
| | `email` | VARCHAR(100) | Email resmi |
| | `jam_check_in` | VARCHAR(10) | Default '14:00' WIB |
| | `jam_check_out` | VARCHAR(10) | Default '12:00' WIB |

---

### 2. Tabel: `kamar`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_kamar` | INT AUTO_INCREMENT | Primary Key |
| **FK** | `id_homestay` | INT | Foreign Key ke `homestay(id_homestay)` |
| | `nama_kamar` | VARCHAR(100) | Nama/nomor kamar (misal: Kamar Cendana 01) |
| | `tipe` | VARCHAR(50) | Tipe kamar (AC / Non-AC / Family) |
| | `kapasitas` | INT | Kapasitas maksimal tamu (orang) |
| | `harga` | DECIMAL(12,2) | Tarif sewa per malam (Rp) |
| | `deskripsi` | TEXT | Rincian fasilitas kamar |
| | `status_aktif` | BOOLEAN | Status aktif operasional (TRUE/FALSE) |

---

### 3. Tabel: `fasilitas`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_fasilitas` | INT AUTO_INCREMENT | Primary Key |
| | `nama_fasilitas` | VARCHAR(100) | Misal: WiFi, Water Heater, Smart TV |
| | `ikon` | VARCHAR(50) | Nama class ikon (FontAwesome / Lucide) |

---

### 4. Tabel: `kamar_fasilitas` *(Tabel Asosiatif Many-to-Many)*
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK, FK** | `id_kamar` | INT | Foreign Key ke `kamar(id_kamar)` |
| **PK, FK** | `id_fasilitas` | INT | Foreign Key ke `fasilitas(id_fasilitas)` |

---

### 5. Tabel: `blokir_tanggal`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_blokir` | INT AUTO_INCREMENT | Primary Key |
| **FK** | `id_kamar` | INT | Foreign Key ke `kamar(id_kamar)` |
| **FK** | `id_admin` | INT | Foreign Key ke `admin(id_admin)` |
| | `tanggal_mulai` | DATE | Tanggal awal penutupan kamar |
| | `tanggal_selesai` | DATE | Tanggal akhir penutupan kamar |
| | `alasan` | VARCHAR(255) | Misal: Renovasi kamar / acara keluarga |
| | `created_at` | DATETIME | Waktu pembuatan blokir |

---

### 6. Tabel: `tamu`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_tamu` | INT AUTO_INCREMENT | Primary Key |
| | `nama_lengkap` | VARCHAR(150) | Nama pemesan |
| | `no_whatsapp` | VARCHAR(20) | Nomor WhatsApp aktif untuk notifikasi |
| | `email` | VARCHAR(100) | Alamat email pemesan |

---

### 7. Tabel: `reservasi`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_reservasi` | INT AUTO_INCREMENT | Primary Key |
| **UK** | `kode_pesanan` | VARCHAR(50) | Unique Key (misal: `HSC-2026-001`) |
| **FK** | `id_tamu` | INT | Foreign Key ke `tamu(id_tamu)` |
| **FK** | `id_kamar` | INT | Foreign Key ke `kamar(id_kamar)` |
| **FK** | `id_admin` | INT NULLABLE | Foreign Key ke `admin(id_admin)` jika diinput manual |
| | `tanggal_check_in` | DATE | Tanggal masuk menginap |
| | `tanggal_check_out` | DATE | Tanggal keluar |
| | `jumlah_tamu` | INT | Jumlah tamu yang menginap |
| | `total_harga` | DECIMAL(12,2) | Total biaya sewa |
| | `total_dibayar` | DECIMAL(12,2) | Akumulasi dana yang telah diverifikasi |
| | `sisa_tagihan` | DECIMAL(12,2) | Sisa pelunasan saat check-in |
| | `status_reservasi` | VARCHAR(30) | MENUNGGU_DP, DP_DIBAYAR, DIKONFIRMASI, CHECK_IN, SELESAI, DIBATALKAN, KEDALUWARSA |
| | `sumber_reservasi` | VARCHAR(30) | WEBSITE, WHATSAPP, TRAVELOKA, TIKET_COM, MULUT_KE_MULUT |
| | `catatan` | TEXT | Permintaan khusus tamu |
| | `batas_bayar_dp` | DATETIME | Batas waktu bayar DP (toleransi 5 jam) |
| | `waktu_dibuat` | DATETIME | Timestamp pembuatan reservasi |

---

### 8. Tabel: `pembayaran`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_pembayaran` | INT AUTO_INCREMENT | Primary Key |
| **FK** | `id_reservasi` | INT | Foreign Key ke `reservasi(id_reservasi)` |
| | `jenis_pembayaran` | VARCHAR(20) | DP, PELUNASAN, PERPANJANGAN |
| | `jumlah` | DECIMAL(12,2) | Nominal transfer/pembayaran |
| | `metode` | VARCHAR(50) | Transfer Bank BCA/BRI, QRIS, Tunai |
| | `bukti_bayar` | VARCHAR(255) | Path file gambar struk transfer |
| | `status_pembayaran` | VARCHAR(30) | MENUNGGU_VERIFIKASI, DITERIMA, DITOLAK |
| | `catatan_admin` | TEXT | Alasan penolakan / catatan verifikasi |
| | `waktu_bayar` | DATETIME | Waktu tamu mengunggah bukti |
| | `waktu_verifikasi` | DATETIME NULL | Waktu admin memverifikasi bukti |

---

### 9. Tabel: `pembatalan`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_pembatalan` | INT AUTO_INCREMENT | Primary Key |
| **FK** | `id_reservasi` | INT | Foreign Key ke `reservasi(id_reservasi)` |
| **FK** | `id_admin` | INT NULLABLE | Foreign Key ke `admin(id_admin)` yang memproses |
| | `alasan` | TEXT | Alasan pengajuan pembatalan tamu |
| | `status_pembatalan` | VARCHAR(20) | DIAJUKAN, DISETUJUI, DITOLAK |
| | `catatan_admin` | TEXT | Keterangan keputusan admin |
| | `waktu_pengajuan` | DATETIME | Waktu tamu mengajukan |
| | `waktu_keputusan` | DATETIME NULL | Waktu admin memutuskan |

---

### 10. Tabel: `notifikasi`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_notifikasi` | INT AUTO_INCREMENT | Primary Key |
| **FK** | `id_reservasi` | INT NULLABLE | Foreign Key ke `reservasi(id_reservasi)` |
| | `penerima` | VARCHAR(50) | Nomor WhatsApp tujuan |
| | `jenis` | VARCHAR(50) | BOOKING_BARU, DP_EXPIRED, KONFIRMASI_DP, BATAL |
| | `pesan` | TEXT | Isi teks template notifikasi WA |
| | `status_kirim` | VARCHAR(20) | PENDING, TERKIRIM, GAGAL |
| | `waktu_kirim` | DATETIME | Timestamp pengiriman |

---

### 11. Tabel: `admin`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_admin` | INT AUTO_INCREMENT | Primary Key |
| | `nama_lengkap` | VARCHAR(100) | Nama lengkap admin / pemilik |
| **UK** | `username` | VARCHAR(50) | Username login akun |
| | `password_hash` | VARCHAR(255) | Enkripsi kata sandi (Bcrypt) |

---

### 12. Tabel: `destinasi_wisata`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_destinasi` | INT AUTO_INCREMENT | Primary Key |
| **FK** | `id_admin` | INT | Foreign Key ke `admin(id_admin)` |
| | `nama_destinasi` | VARCHAR(150) | Nama objek wisata Sawahlunto |
| | `deskripsi` | TEXT | Ulasan & daya tarik wisata |
| | `lokasi` | VARCHAR(255) | Lokasi alamat objek wisata |
| | `jarak_dari_homestay` | DECIMAL(5,2) | Jarak tempuh dalam kilometer (km) |

---

### 13. Tabel: `konten_halaman`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_konten` | INT AUTO_INCREMENT | Primary Key |
| **FK** | `id_admin` | INT | Foreign Key ke `admin(id_admin)` |
| **FK** | `id_homestay` | INT | Foreign Key ke `homestay(id_homestay)` |
| | `nama_halaman` | VARCHAR(50) | Misal: 'faq', 'kebijakan', 'profil' |
| | `judul` | VARCHAR(255) | Judul artikel / bagian |
| | `isi` | TEXT | Konten teks HTML/Markdown |
| | `terakhir_diubah` | DATETIME | Timestamp pembaruan konten |

---

### 14. Tabel: `foto`
| Kunci | Nama Kolom | Tipe Data | Keterangan / Referensi |
|:---:|---|---|---|
| **PK** | `id_foto` | INT AUTO_INCREMENT | Primary Key |
| **FK** | `id_homestay` | INT NULLABLE | Foreign Key ke `homestay(id_homestay)` |
| **FK** | `id_kamar` | INT NULLABLE | Foreign Key ke `kamar(id_kamar)` |
| **FK** | `id_destinasi` | INT NULLABLE | Foreign Key ke `destinasi_wisata(id_destinasi)` |
| | `url` | VARCHAR(255) | Lokasi penyimpanan berkas foto |
| | `keterangan` | VARCHAR(150) | Deskripsi foto |
| | `urutan` | INT | Urutan tampilan galeri (0, 1, 2, ...) |

