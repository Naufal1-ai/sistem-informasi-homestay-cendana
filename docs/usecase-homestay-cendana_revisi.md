# Use Case Diagram (Revisi) — Sistem Informasi Homestay Cendana Kota Sawahlunto

```mermaid
flowchart LR
    PV(["👤 Pengunjung<br/>(Calon Tamu)"])
    AD(["👤 Admin / Pemilik"])

    subgraph SISTEM["Sistem Informasi Homestay Cendana Kota Sawahlunto"]
        %% Sisi Pengunjung
        UC1(["UC-01: Lihat Katalog & Info Homestay"])
        UC2(["UC-02: Membuat Reservasi & Bayar DP"])
        UC3(["UC-03: Lacak Status & Ajukan Batal"])

        %% Sisi Admin
        UC4(["UC-04: Login Administrator"])
        UC5(["UC-05: Kelola Kamar & Blokir Tanggal"])
        UC6(["UC-06: Verifikasi Pembayaran DP"])
        UC7(["UC-07: Input Reservasi Manual (OTA/WA)"])
        UC8(["UC-08: Kelola Pengajuan Pembatalan"])
        UC9(["UC-09: Kelola Reservasi, Kalender & Laporan"])
        UC10(["UC-10: Kelola Konten CMS Wisata & Profil"])
    end

    %% Relasi Pengunjung
    PV --> UC1
    PV --> UC2
    PV --> UC3

    %% Relasi Admin
    AD --> UC4
    AD --> UC5
    AD --> UC6
    AD --> UC7
    AD --> UC8
    AD --> UC9
    AD --> UC10
```

---

## Penjelasan Penyerdehanaan Use Case (Sesuai Arahan Dosen)

1. **UC-02: Membuat Reservasi & Bayar DP (Menyerap Cek Ketersediaan & Batal Otomatis):**
   - Calon tamu mengecek ketersediaan kamar dan mengisi formulir pemesanan.
   - Kamar dikunci sementara selama 5 jam untuk menunggu pembayaran DP.
   - **Alur Alternatif 1 (Normal):** Tamu mengunggah bukti bayar DP $\le$ 5 jam $\rightarrow$ status menjadi *Menunggu Verifikasi*.
   - **Alur Alternatif 2 (Timeout / Batal Otomatis 5 Jam):** Jika tamu tidak mengunggah bukti transfer dalam waktu 5 jam, sistem otomatis membatalkan pesanan, melepas kunci kamar ke publik, dan mengubah status menjadi *Dibatalkan / Kedaluwarsa*.
   *(Dengan ini, pembatalan otomatis 5 jam tidak lagi menjadi use case terpisah, melainkan alur kegagalan/timeout dari UC-02).*

2. **Eliminasi UC-13 (Kirim Notifikasi WhatsApp):**
   - Pengiriman notifikasi WhatsApp dihapus dari Use Case diagram karena WhatsApp Gateway merupakan mekanisme keluaran (*output / background service*) internal sistem, bukan aksi aktor manusia.

3. **Penegasan Kebijakan Refund pada UC-08 (Kelola Pengajuan Pembatalan):**
   - Tamu hanya dapat mengajukan pembatalan sebelum tanggal *check-in*.
   - Sesuai kesepakatan kebijakan operasional, uang muka (DP) yang telah dibayarkan dinyatakan hangus sebagai biaya komitmen pembatalan sepihak oleh tamu, atau diselesaikan secara musyawarah manual oleh admin sebelum menyetujui pelepasan kamar di sistem.

