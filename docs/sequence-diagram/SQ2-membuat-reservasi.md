## SQ2 – Membuat Reservasi
 
```mermaid
sequenceDiagram
    actor Pengunjung
    participant Form as Form Reservasi
    participant Kamar
    participant Reservasi
    participant Notifikasi as Notifikasi WhatsApp
    actor Admin
 
    Pengunjung->>Form: pilih kamar dan tanggal()
    Pengunjung->>Form: isi data tamu()
    Pengunjung->>Form: klik reservasi()
    Form->>Kamar: cekDanKunciKamar(tglMasuk, tglKeluar)
 
    alt Kamar tersedia
        Kamar-->>Form: kamar terkunci
        Form->>Reservasi: buatReservasi(dataTamu)
        Reservasi->>Reservasi: generateKodePesanan()
        Reservasi->>Reservasi: hitungBatasDP(5 jam)
        Reservasi->>Notifikasi: kirimNotifikasiReservasiBaru()
        Notifikasi-->>Pengunjung: kode pesanan dan instruksi DP
        Notifikasi-->>Admin: ada reservasi baru
        Form-->>Pengunjung: tampil halaman konfirmasi dan kode pesanan
    else Kamar tidak tersedia
        Kamar-->>Form: kamar tidak tersedia
        Form-->>Pengunjung: tampil pesan pilih tanggal atau kamar lain
    end
```