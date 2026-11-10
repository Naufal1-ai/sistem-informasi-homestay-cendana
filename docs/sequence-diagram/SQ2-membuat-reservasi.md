# Sequence Diagram: SQ-02 Membuat Reservasi & Pembayaran DP (Revisi: Peleburan Batal Otomatis 5 Jam)

```mermaid
sequenceDiagram
    autonumber
    actor Tamu as 👤 Calon Tamu
    participant UI as 🖥️ Halaman Reservasi
    participant Ctrl as ⚙️ ReservationController
    participant Model as 🗄️ Database (PostgreSQL)
    participant WA as 📲 WhatsApp Gateway API
    participant Cron as ⏱️ Background Scheduler

    Tamu->>UI: Input tanggal menginap & jumlah tamu
    UI->>Ctrl: cekKetersediaan(tglMasuk, tglKeluar)
    Ctrl->>Model: SELECT ketersediaan kamar (Row-Locking)
    Model-->>Ctrl: Kamar Tersedia

    Tamu->>UI: Isi data identitas (Guest Checkout) & klik Pesan
    UI->>Ctrl: submitReservasi(dataTamu, idKamar)
    Ctrl->>Model: INSERT Reservasi (Status: MENUNGGU_DP, Kunci 5 Jam)
    Ctrl->>WA: Kirim pesan WA instruksi bayar DP & link upload bukti
    WA-->>Tamu: Notifikasi WA diterima (Kode Pesanan & Countdown 5 Jam)

    alt Skenario 1: Tamu Unggah Bukti Bayar <= 5 Jam (Normal Flow)
        Tamu->>UI: Unggah berkas bukti transfer DP
        UI->>Ctrl: uploadBuktiBayar(kodePesanan, fileBukti)
        Ctrl->>Model: UPDATE Pembayaran & Status: MENUNGGU_VERIFIKASI
        Ctrl-->>UI: Tampilkan status Menunggu Verifikasi Admin
    else Skenario 2: Batas Waktu 5 Jam Berakhir Tanpa Bukti (Timeout Flow)
        Cron->>Ctrl: triggerAutoCancelExpiredBookings()
        Ctrl->>Model: UPDATE Reservasi SET status = 'DIBATALKAN' WHERE batasBayarDP < NOW()
        Ctrl->>Model: Pelepasan kunci kamar kembali ke status TERSEDIA
        Ctrl->>WA: Kirim notifikasi pembatalan otomatis ke tamu & admin
        WA-->>Tamu: Pesan WA: Reservasi kedaluwarsa & kamar telah dibuka kembali
    end
```

---

### Catatan Perubahan
Diagram ini menggabungkan alur pembuatan reservasi mandiri dengan mekanisme **timeout otomatis 5 jam** ke dalam blok percabangan `alt / else`, sesuai arahan dosen Anda.

