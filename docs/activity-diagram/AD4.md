## AD-04: Pembatalan Otomatis (Batas 5 Jam)

```mermaid
flowchart TB
    M(["● mulai: timer 5 jam berakhir tanpa bukti transfer"])
    subgraph SISTEM["Sistem"]
        S1["Mengubah status menjadi Dibatalkan"]
        S2["Melepas kunci kamar"]
        S3["Mengirim pemberitahuan WhatsApp ke tamu dan admin"]
    end
    subgraph ADMIN["Admin"]
        A1["Melihat status Dibatalkan di daftar reservasi"]
    end
    F(["◉ selesai"])
    M --> S1 --> S2 --> S3 --> A1 --> F
```