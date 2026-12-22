## SQ1 – Cek Ketersediaan Kamar
 
```mermaid
sequenceDiagram
    actor Pengunjung
    participant Katalog as Halaman Katalog Kamar
    participant Kamar
 
    Pengunjung->>Katalog: pilih tanggal menginap()
    Katalog->>Kamar: cekKetersediaan(tglMasuk, tglKeluar)
    Kamar-->>Katalog: daftar kamar tersedia
    Katalog-->>Pengunjung: tampil kamar, harga, dan fasilitas
```