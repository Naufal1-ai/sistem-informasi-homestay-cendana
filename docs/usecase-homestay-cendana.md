# Use Case Diagram (Revisi) — Sistem Informasi Homestay Cendana Kota Sawahlunto

```mermaid
flowchart LR
    PV(["👤 Pengunjung<br/>(Calon Tamu)"])
    AD(["👤 Admin / Pemilik"])

    subgraph SISTEM["Sistem Informasi Homestay Cendana Kota Sawahlunto"]
        %% Kolom Kiri: Tamu
        UC1(["UC-01: Lihat Katalog & Info Homestay"])
        UC2(["UC-02: Membuat Reservasi Online"])
        UC3(["UC-03: Lacak Status Reservasi"])

        %% Kolom Tengah: Relasi Include & Extend
        UC_CEK(["Cek Ketersediaan Kamar"])
        UC_BATAL(["Ajukan Pembatalan Reservasi"])
        UC_BLOKIR(["Blokir Tanggal Kamar"])

        %% Kolom Kanan: Admin
        UC4(["UC-04: Login Administrator"])
        UC5(["UC-05: Kelola Data Kamar"])
        UC6(["UC-06: Verifikasi Pembayaran DP"])
        UC7(["UC-07: Input Reservasi Manual (OTA/WA)"])
        UC8(["UC-08: Kelola Pengajuan Pembatalan"])
        UC9(["UC-09: Kelola Reservasi, Kalender & Laporan"])
        UC10(["UC-10: Kelola Konten CMS Wisata & Profil"])
    end

    %% Relasi Aktor Tamu
    PV --> UC1
    PV --> UC2
    PV --> UC3

    %% Relasi «include» (Wajib)
    UC2 -. "«include»" .-> UC_CEK
    UC7 -. "«include»" .-> UC_CEK

    %% Relasi «extend» (Kondisional/Opsional)
    UC_BATAL -. "«extend»" .-> UC3
    UC_BLOKIR -. "«extend»" .-> UC5

    %% Relasi Aktor Admin
    AD --> UC4
    AD --> UC5
    AD --> UC6
    AD --> UC7
    AD --> UC8
    AD --> UC9
    AD --> UC10
```

---

## Penjelasan Relasi UML Use Case

### 1. Relasi `«include»` (Fungsionalitas Wajib / Reusable)
* **`Cek Ketersediaan Kamar`**:
  - Di-include oleh **UC-02 (Membuat Reservasi Online)** dan **UC-07 (Input Reservasi Manual OTA/WA)**.
  - Setiap kali tamu memesan online atau admin memasukkan pesanan manual dari tamu walk-in/WhatsApp, sistem **wajib** memeriksa apakah kamar dan rentang tanggal yang diminta masih berstatus kosong (*available*).

### 2. Relasi `«extend»` (Fungsionalitas Kondisional / Opsional)
* **`Ajukan Pembatalan Reservasi` $\xrightarrow{\text{«extend»}}$ `UC-03: Lacak Status Reservasi`**:
  - Tamu yang melacak status pemesanannya tidak selalu membatalkan reservasi. Fitur pengajuan pembatalan merupakan perluasan opsional yang hanya muncul jika tamu memutuskan membatalkan sebelum batas waktu check-in.
* **`Blokir Tanggal Kamar` $\xrightarrow{\text{«extend»}}$ `UC-05: Kelola Data Kamar`**:
  - Pengelolaan data kamar umumnya meliputi perubahan harga, fasilitas, dan foto. Blokir tanggal kamar (misalnya untuk renovasi atau maintenance darurat) merupakan ekstensi aksi opsional.

### 3. Penyerdehanaan Sesuai Masukan Dosen
* **DP Otomatis (Timeout 5 Jam) diserap ke dalam UC-02**:
  - Bukan merupakan use case aktor mandiri, melainkan alur kegagalan/timeout pada UC-02 (jika tamu tidak membayar dalam 5 jam, kamar dilepas otomatis ke publik).
* **Eliminasi WhatsApp Gateway sebagai Use Case**:
  - Notifikasi WhatsApp diposisikan sebagai layanan background internal sistem, bukan use case yang dipicu aktor manusia.
