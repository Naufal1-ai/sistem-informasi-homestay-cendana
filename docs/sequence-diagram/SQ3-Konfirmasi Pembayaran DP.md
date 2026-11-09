## SQ3 – Konfirmasi Pembayaran DP
 
```mermaid
sequenceDiagram
    actor Pengunjung
    actor Admin
    participant Halaman as Halaman Kelola Reservasi
    participant Reservasi
    participant Notifikasi as Notifikasi WhatsApp
 
    Pengunjung->>Admin: bayar DP dan kirim bukti pembayaran()
    Admin->>Halaman: buka daftar reservasi()
    Halaman->>Reservasi: getReservasiMenungguDP()
    Reservasi-->>Halaman: daftar reservasi
    Halaman-->>Admin: tampil detail reservasi
    Admin->>Halaman: klik konfirmasi DP()
    Halaman->>Reservasi: ubahStatus("terkonfirmasi")
    Reservasi->>Notifikasi: kirimNotifikasiKonfirmasi()
    Notifikasi-->>Pengunjung: reservasi terkonfirmasi
    Halaman-->>Admin: tampil status terkonfirmasi
```