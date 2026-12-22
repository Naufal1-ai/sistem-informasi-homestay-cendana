## AD-03: Tolak DP (Bukti Tidak Valid)

```mermaid
flowchart TB
    M(["● mulai"])
    subgraph ADMIN["Admin"]
        A1["Membuka detail reservasi berstatus Menunggu Verifikasi"]
        A2["Memeriksa bukti transfer DP"]
        A3["Memilih Tolak DP dan mengisi alasan"]
    end
    subgraph SISTEM["Sistem"]
        S1["Menampilkan detail dan bukti transfer"]
        S2["Mengubah status menjadi DP Ditolak"]
        S3["Mengirim penolakan dan permintaan unggah ulang via WhatsApp"]
        S4["Menampilkan status DP Ditolak di daftar"]
    end
    F(["◉ selesai"])
    M --> A1 --> S1 --> A2 --> A3 --> S2 --> S3 --> S4 --> F
```