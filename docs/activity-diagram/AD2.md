## AD-02: Konfirmasi Reservasi (DP Valid)

```mermaid
flowchart TB
    M(["● mulai"])
    subgraph ADMIN["Admin"]
        A1["Membuka detail reservasi berstatus Menunggu Verifikasi"]
        A2["Memeriksa bukti transfer DP"]
        A3["Memilih Konfirmasi"]
        A4["Melihat status Terkonfirmasi"]
    end
    subgraph SISTEM["Sistem"]
        S1["Menampilkan detail dan bukti transfer"]
        S2["Mengubah status menjadi Terkonfirmasi"]
        S3["Menampilkan jadwal di kalender masuk/keluar"]
        S4["Mengirim konfirmasi WhatsApp ke tamu"]
    end
    F(["◉ selesai"])
    M --> A1 --> S1 --> A2 --> A3 --> S2 --> S3 --> S4 --> A4 --> F
```