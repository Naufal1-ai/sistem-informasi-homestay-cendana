## SQ7 – Input Reservasi Manual (dari WhatsApp / OTA / Mulut ke Mulut)
 
```mermaid
sequenceDiagram
    actor Admin
    participant Form as Form Input Reservasi Admin
    participant Kamar
    participant Reservasi
    participant Notifikasi as Notifikasi WhatsApp
    actor Tamu
 
    Admin->>Form: isi data tamu, kamar, tanggal, dan sumber reservasi()
    Admin->>Form: klik simpan()
    Form->>Kamar: cekDanKunciKamar(tglMasuk, tglKeluar)
 
    alt Kamar tersedia
        Kamar-->>Form: kamar terkunci
        Form->>Reservasi: buatReservasi(dataTamu, sumber)
        Reservasi->>Reservasi: generateKodePesanan()
        Reservasi->>Notifikasi: kirimNotifikasiReservasi()
        Notifikasi-->>Tamu: kode pesanan dan detail reservasi
        Form-->>Admin: tampil reservasi tersimpan
    else Kamar tidak tersedia
        Kamar-->>Form: kamar tidak tersedia
        Form-->>Admin: tampil pesan kamar tidak tersedia
    end
```