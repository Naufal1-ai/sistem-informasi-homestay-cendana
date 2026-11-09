# Use Case Diagram — Sistem Informasi Homestay Cendana Kota Sawahlunto

```mermaid
flowchart LR

    PV(["👤 Pengunjung<br/>(Calon Tamu)"])
    AD(["👤 Admin / Pemilik"])

    subgraph SISTEM["Sistem Informasi Homestay Cendana Kota Sawahlunto"]

        UC1(["UC-01: Lihat Info<br/>Homestay & Kamar"])
        UC2(["UC-02: Buat Reservasi"])
        UC3(["UC-03: Bayar DP<br/>(Bukti Transfer / QRIS)"])
        UC4(["UC-04: Lacak Status<br/>Reservasi"])

        UC5(["UC-05: Login Admin"])
        UC6(["UC-06: Input Reservasi<br/>Manual (WA / OTA)"])
        UC7(["UC-07: Verifikasi<br/>Pembayaran DP"])
        UC8(["UC-08: Kelola Reservasi<br/>& Laporan"])
        UC9(["UC-09: Kelola Kamar<br/>& Blokir Tanggal"])
        UC10(["UC-10: Lihat Kalender<br/>Check-in / Check-out"])
        UC11(["UC-11: Kelola Konten CMS"])

        UC12(["UC-12: Cek Ketersediaan<br/>Kamar"])
        UC13(["UC-13: Kirim Notifikasi<br/>WhatsApp"])
        UC14(["UC-14: Kelola Pembatalan"])
    end

    %% Relasi Pengunjung
    PV --> UC1
    PV --> UC2
    PV --> UC3
    PV --> UC4
    PV --> UC14

    %% Relasi Admin / Pemilik
    AD --> UC5
    AD --> UC6
    AD --> UC7
    AD --> UC8
    AD --> UC9
    AD --> UC10
    AD --> UC11
    AD --> UC14

    %% Include Relationship
    UC2 -.->|«include»| UC12
    UC2 -.->|«include»| UC13
    UC6 -.->|«include»| UC12
    UC7 -.->|«include»| UC13
    UC14 -.->|«include»| UC13
```

## Alur Alternatif / Kegagalan (untuk deskripsi use case)

| Use Case | Kondisi | Respons Sistem |
|---|---|---|
| UC-02 Buat Reservasi | Kamar tidak tersedia | Ditolak, tamu diminta memilih tanggal atau kamar lain |
| UC-03 Bayar DP | Lewat 5 jam tanpa DP | Batal otomatis, kamar dibuka lagi, notifikasi ke tamu dan admin (UC-13) |
| UC-03 Bayar DP | Bukti transfer salah format | Tamu diminta unggah ulang |
| UC-07 Verifikasi Pembayaran | Bukti tidak valid | Admin menolak dengan alasan, status kembali "Menunggu DP", tamu diberi notifikasi |
| UC-14 Kelola Pembatalan | Tamu mengajukan batal | Status "Diajukan Batal", menunggu keputusan admin |
| UC-14 Kelola Pembatalan | Admin menyetujui | Status "Dibatalkan", kamar dibuka lagi, notifikasi ke tamu dan admin |
| UC-14 Kelola Pembatalan | Admin menolak | Status reservasi tetap, tamu diberi alasan |
| UC-14 Kelola Pembatalan | Reservasi sudah check-in | Pengajuan pembatalan tidak dapat dilakukan |
| UC-06 Input Manual | Kamar sudah terisi | Input ditolak, jadwal yang bentrok ditampilkan |

## Status Reservasi

Menunggu DP → Dikonfirmasi → Check-in → Selesai

Cabang gagal:
- Menunggu DP → Batal Otomatis (lewat 5 jam tanpa DP)
- Dikonfirmasi → Diajukan Batal → Dibatalkan (disetujui admin) atau kembali ke Dikonfirmasi (ditolak admin)

## Catatan

- Refund tidak diatur di sistem; diurus manual oleh pemilik. Kebijakannya ditanyakan lewat wawancara.
- Reservasi gagal atau batal tidak dimasukkan ke laporan.