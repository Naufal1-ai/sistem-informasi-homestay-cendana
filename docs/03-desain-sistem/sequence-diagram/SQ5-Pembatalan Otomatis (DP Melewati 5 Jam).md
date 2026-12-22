## SQ5 – Pembatalan Otomatis (DP Melewati 5 Jam)
 
```mermaid
sequenceDiagram
    participant Sistem as Penjadwal Sistem
    participant Reservasi
    participant Kamar
    participant Notifikasi as Notifikasi WhatsApp
    actor Pengunjung
    actor Admin
 
    Sistem->>Reservasi: getReservasiMelewatiBatasDP()
    Reservasi-->>Sistem: daftar reservasi kedaluwarsa
 
    loop setiap reservasi kedaluwarsa
        Sistem->>Reservasi: batalkanOtomatis()
        Reservasi->>Kamar: lepasKunci(tglMasuk, tglKeluar)
        Reservasi->>Notifikasi: kirimNotifikasiPembatalanOtomatis()
        Notifikasi-->>Pengunjung: reservasi dibatalkan otomatis
        Notifikasi-->>Admin: reservasi dibatalkan otomatis
    end
```