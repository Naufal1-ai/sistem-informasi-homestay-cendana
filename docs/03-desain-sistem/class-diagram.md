```mermaid
classDiagram
    class Homestay {
        +idHomestay: int
        +nama: String
        +alamat: String
        +deskripsi: String
        +noWhatsApp: String
        +email: String
        +jamCheckIn: String
        +jamCheckOut: String
        +getProfil(): Homestay
        +updateProfil(): void
    }

    class Kamar {
        +idKamar: int
        +namaKamar: String
        +tipe: String
        +kapasitas: int
        +harga: double
        +deskripsi: String
        +statusAktif: boolean
        +cekKetersediaan(tglMasuk: Date, tglKeluar: Date): boolean
        +hitungHarga(jumlahMalam: int): double
        +setStatusAktif(aktif: boolean): void
        +updateKamar(): void
    }

    class Fasilitas {
        +idFasilitas: int
        +namaFasilitas: String
        +ikon: String
        +updateFasilitas(): void
    }

    class Foto {
        +idFoto: int
        +url: String
        +keterangan: String
        +urutan: int
        +unggah(): void
        +hapus(): void
    }

    class Tamu {
        +idTamu: int
        +namaLengkap: String
        +noWhatsApp: String
        +email: String
        +validasiKontak(): boolean
    }

    class Reservasi {
        +idReservasi: int
        +kodePesanan: String
        +tanggalCheckIn: Date
        +tanggalCheckOut: Date
        +jumlahTamu: int
        +totalHarga: double
        +totalDibayar: double
        +sisaTagihan: double
        +statusReservasi: StatusReservasi
        +sumberReservasi: SumberReservasi
        +catatan: String
        +waktuDibuat: DateTime
        +batasBayarDP: DateTime
        +generateKodeUnik(): String
        +hitungTotalHarga(): double
        +hitungSisaTagihan(): double
        +cekBatasBayarDP(): boolean
        +cekStatusPelunasan(): boolean
        +updateStatus(status: StatusReservasi): void
    }

    class Pembayaran {
        +idPembayaran: int
        +jenis: JenisPembayaran
        +jumlah: double
        +metode: String
        +buktiBayar: String
        +statusPembayaran: StatusPembayaran
        +waktuBayar: DateTime
        +catatPembayaran(): void
        +verifikasi(status: StatusPembayaran): void
    }

    class Pembatalan {
        +idPembatalan: int
        +alasan: String
        +statusPembatalan: StatusPembatalan
        +waktuPengajuan: DateTime
        +waktuKeputusan: DateTime
        +ajukan(alasan: String): void
        +putuskan(disetujui: boolean): void
    }

    class BlokirTanggal {
        +idBlokir: int
        +tanggalMulai: Date
        +tanggalSelesai: Date
        +alasan: String
        +terapkan(): void
        +hapus(): void
        +cekTumpangTindih(mulai: Date, selesai: Date): boolean
    }

    class Notifikasi {
        +idNotifikasi: int
        +penerima: String
        +jenis: String
        +pesan: String
        +statusKirim: String
        +waktuKirim: DateTime
        +kirim(): boolean
        +kirimUlang(): boolean
    }

    class Admin {
        +idAdmin: int
        +namaLengkap: String
        +username: String
        +passwordHash: String
        +login(username: String, password: String): boolean
        +logout(): void
        +inputReservasiManual(): Reservasi
    }

    class DestinasiWisata {
        +idDestinasi: int
        +namaDestinasi: String
        +deskripsi: String
        +lokasi: String
        +jarakDariHomestay: double
        +updateDestinasi(): void
    }

    class KontenHalaman {
        +idKonten: int
        +namaHalaman: String
        +judul: String
        +isi: String
        +terakhirDiubah: DateTime
        +ubahKonten(isi: String): void
    }

    class StatusReservasi {
        <<enumeration>>
        MENUNGGU_DP
        DP_DIBAYAR
        DIKONFIRMASI
        CHECK_IN
        SELESAI
        DIBATALKAN
        KEDALUWARSA
    }

    class StatusPembayaran {
        <<enumeration>>
        MENUNGGU_VERIFIKASI
        DITERIMA
        DITOLAK
    }

    class JenisPembayaran {
        <<enumeration>>
        DP
        PELUNASAN
        PERPANJANGAN
    }

    class StatusPembatalan {
        <<enumeration>>
        DIAJUKAN
        DISETUJUI
        DITOLAK
    }

    class SumberReservasi {
        <<enumeration>>
        WEBSITE
        WHATSAPP
        TRAVELOKA
        TIKET_COM
        MULUT_KE_MULUT
    }

    Homestay "1" o-- "*" Kamar : memiliki
    Homestay "1" --> "*" Foto : galeri
    Homestay "1" --> "*" KontenHalaman : menampilkan

    Kamar "*" -- "*" Fasilitas : dilengkapi
    Kamar "1" --> "*" Foto : memiliki
    DestinasiWisata "1" --> "*" Foto : memiliki

    Tamu "1" --> "*" Reservasi : mengajukan
    Reservasi "*" --> "1..*" Kamar : memesan
    Reservasi "1" *-- "*" Pembayaran : dibayar lewat
    Reservasi "1" -- "0..1" Pembatalan : dapat dibatalkan
    Reservasi "1" --> "*" Notifikasi : memicu
    Kamar "1" --> "*" BlokirTanggal : diblokir

    Admin "1" --> "*" Reservasi : mengelola
    Admin "1" --> "*" Pembatalan : menyetujui
    Admin "1" --> "*" BlokirTanggal : membuat
    Admin "1" --> "*" Kamar : mengelola
    Admin "1" --> "*" DestinasiWisata : mengelola
    Admin "1" --> "*" KontenHalaman : mengubah

    Reservasi ..> StatusReservasi
    Reservasi ..> SumberReservasi
    Pembayaran ..> StatusPembayaran
    Pembayaran ..> JenisPembayaran
    Pembatalan ..> StatusPembatalan
```

