## SQ8 – Blokir Tanggal Kamar
 
```mermaid
sequenceDiagram
    actor Admin
    participant Halaman as Halaman Kelola Kamar
    participant Kamar
 
    Admin->>Halaman: pilih kamar dan rentang tanggal()
    Admin->>Halaman: klik blokir tanggal()
    Halaman->>Kamar: cekReservasiPadaTanggal(tglMulai, tglSelesai)
 
    alt Tidak ada reservasi pada rentang tanggal
        Kamar-->>Halaman: tanggal bebas
        Halaman->>Kamar: blokirTanggal(tglMulai, tglSelesai)
        Kamar-->>Halaman: tanggal terblokir
        Halaman-->>Admin: tampil tanggal berhasil diblokir
    else Ada reservasi pada rentang tanggal
        Kamar-->>Halaman: tanggal bentrok dengan reservasi
        Halaman-->>Admin: tampil pesan tanggal tidak dapat diblokir
    end
```