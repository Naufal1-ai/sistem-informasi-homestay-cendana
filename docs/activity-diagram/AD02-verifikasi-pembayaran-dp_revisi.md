## AD-02: Verifikasi Pembayaran DP (Revisi: Konfirmasi & Penolakan Bersatu)

```mermaid
flowchart TB
    M(["● Mulai"])

    subgraph ADMIN["👤 Admin / Pemilik Homestay"]
        A1["Membuka detail reservasi berstatus Menunggu Verifikasi"]
        A2["Memeriksa bukti transfer & cek mutasi rekening bank"]
        GW{Bukti Valid & Mutasi Sesuai?}
        A_Tolak["Memilih Tolak DP & mengisi alasan penolakan wajib"]
        A_Konfirm["Memilih Konfirmasi Pembayaran DP"]
    end

    subgraph SISTEM["💻 Sistem Informasi Homestay"]
        S1["Menampilkan rincian pesanan dan pratinjau bukti transfer"]
        S_Tolak["Mengubah status menjadi DP Ditolak & kirim notifikasi WA minta unggah ulang"]
        S_Konfirm["Mengubah status menjadi Terkonfirmasi, kunci kalender permanen & kirim WA resmi"]
    end

    F(["◉ Selesai"])

    M --> A1 --> S1 --> A2 --> GW
    GW -->|Tidak Valid| A_Tolak --> S_Tolak --> F
    GW -->|Valid| A_Konfirm --> S_Konfirm --> F
```

---

### Catatan Perubahan
Diagram ini menyatukan `AD2` (Konfirmasi) dan `AD3` (Tolak Bukti) yang sebelumnya terpisah, menjadi satu alur aktivitas logis dengan percabangan *Decision Gateway*.

