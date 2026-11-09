## AD-01: Input Reservasi Manual (dari WA/OTA)

```mermaid
flowchart TB
    M(["● mulai"])
    subgraph ADMIN["Admin"]
        A1["Menerima pesanan dari WhatsApp/OTA"]
        A2["Membuka menu Kelola Reservasi, pilih Tambah Reservasi"]
        A3["Mengisi data tamu, kamar, dan tanggal lalu mengirim"]
        A4["Memilih kamar atau tanggal lain"]
    end
    subgraph SISTEM["Sistem"]
        S1{"Kamar tersedia?"}
        S2["Menampilkan pesan kamar tidak tersedia"]
        S3["Mengunci kamar dan menyimpan reservasi"]
        S4["Mengirim notifikasi WhatsApp ke tamu dan admin"]
        S5["Menampilkan reservasi di daftar"]
    end
    F(["◉ selesai"])
    M --> A1 --> A2 --> A3 --> S1
    S1 -- Tidak --> S2 --> A4 --> A3
    S1 -- Ya --> S3 --> S4 --> S5 --> F
```