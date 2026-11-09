## SQ4 – Pembatalan Reservasi (Diajukan Tamu, Disetujui Admin)
 
```mermaid
sequenceDiagram
    actor Pengunjung
    participant Form as Form Pembatalan
    participant Reservasi
    participant Kamar
    participant Notifikasi as Notifikasi WhatsApp
    actor Admin
    participant Halaman as Halaman Kelola Pembatalan
 
    Pengunjung->>Form: isi kode pesanan dan klik ajukan batal()
    Form->>Reservasi: ajukanPembatalan(kodePesanan)
    Reservasi->>Reservasi: ubahStatus("menunggu persetujuan batal")
    Reservasi->>Notifikasi: kirimNotifikasiPengajuan()
    Notifikasi-->>Admin: ada pengajuan pembatalan
    Form-->>Pengunjung: tampil pengajuan terkirim
 
    Admin->>Halaman: buka pengajuan pembatalan()
    Halaman->>Reservasi: getPengajuanPembatalan()
    Reservasi-->>Halaman: data pengajuan
    Halaman-->>Admin: tampil detail pengajuan
 
    alt Admin menyetujui
        Admin->>Halaman: klik setujui()
        Halaman->>Reservasi: batalkanReservasi()
        Reservasi->>Kamar: lepasKunci(tglMasuk, tglKeluar)
        Reservasi->>Notifikasi: kirimNotifikasiPembatalanDisetujui()
        Notifikasi-->>Pengunjung: pembatalan disetujui
    else Admin menolak
        Admin->>Halaman: klik tolak()
        Halaman->>Reservasi: tolakPembatalan()
        Reservasi->>Notifikasi: kirimNotifikasiPembatalanDitolak()
        Notifikasi-->>Pengunjung: pembatalan ditolak
    end
```