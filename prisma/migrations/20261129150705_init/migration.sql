-- CreateEnum
CREATE TYPE "StatusReservasi" AS ENUM ('MENUNGGU_DP', 'MENUNGGU_VERIFIKASI', 'DIKONFIRMASI', 'CHECK_IN', 'SELESAI', 'DIBATALKAN', 'DP_DITOLAK', 'DIAJUKAN_BATAL');

-- CreateEnum
CREATE TYPE "StatusPembayaran" AS ENUM ('MENUNGGU_VERIFIKASI', 'DITERIMA', 'DITOLAK', 'LUNAS');

-- CreateEnum
CREATE TYPE "StatusPembatalan" AS ENUM ('DIAJUKAN', 'DISETUJUI', 'DITOLAK');

-- CreateEnum
CREATE TYPE "SumberReservasi" AS ENUM ('ONLINE', 'WHATSAPP', 'WALK_IN', 'TELEPON', 'TRAVELOKA', 'TIKET_COM');

-- CreateTable
CREATE TABLE "homestay" (
    "id_homestay" SERIAL NOT NULL,
    "nama" VARCHAR(100) NOT NULL,
    "alamat" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "no_whatsapp" VARCHAR(20) NOT NULL,
    "email" VARCHAR(100) NOT NULL,
    "jam_check_in" VARCHAR(10) NOT NULL DEFAULT '14:00',
    "jam_check_out" VARCHAR(10) NOT NULL DEFAULT '12:00',

    CONSTRAINT "homestay_pkey" PRIMARY KEY ("id_homestay")
);

-- CreateTable
CREATE TABLE "admin" (
    "id_admin" SERIAL NOT NULL,
    "nama_lengkap" VARCHAR(150) NOT NULL,
    "username" VARCHAR(50) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,

    CONSTRAINT "admin_pkey" PRIMARY KEY ("id_admin")
);

-- CreateTable
CREATE TABLE "kamar" (
    "id_kamar" SERIAL NOT NULL,
    "id_homestay" INTEGER NOT NULL,
    "nama_kamar" VARCHAR(100) NOT NULL,
    "tipe" VARCHAR(50) NOT NULL,
    "kapasitas" INTEGER NOT NULL,
    "harga" DECIMAL(12,2) NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "status_aktif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "kamar_pkey" PRIMARY KEY ("id_kamar")
);

-- CreateTable
CREATE TABLE "fasilitas" (
    "id_fasilitas" SERIAL NOT NULL,
    "nama_fasilitas" VARCHAR(100) NOT NULL,
    "ikon" VARCHAR(50) NOT NULL,

    CONSTRAINT "fasilitas_pkey" PRIMARY KEY ("id_fasilitas")
);

-- CreateTable
CREATE TABLE "kamar_fasilitas" (
    "id_kamar" INTEGER NOT NULL,
    "id_fasilitas" INTEGER NOT NULL,

    CONSTRAINT "kamar_fasilitas_pkey" PRIMARY KEY ("id_kamar","id_fasilitas")
);

-- CreateTable
CREATE TABLE "blokir_tanggal" (
    "id_blokir" SERIAL NOT NULL,
    "id_kamar" INTEGER NOT NULL,
    "id_admin" INTEGER NOT NULL,
    "tanggal_mulai" DATE NOT NULL,
    "tanggal_selesai" DATE NOT NULL,
    "alasan" VARCHAR(255) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blokir_tanggal_pkey" PRIMARY KEY ("id_blokir")
);

-- CreateTable
CREATE TABLE "tamu" (
    "id_tamu" SERIAL NOT NULL,
    "nama_lengkap" VARCHAR(150) NOT NULL,
    "no_whatsapp" VARCHAR(20) NOT NULL,
    "email" VARCHAR(100),

    CONSTRAINT "tamu_pkey" PRIMARY KEY ("id_tamu")
);

-- CreateTable
CREATE TABLE "reservasi" (
    "id_reservasi" SERIAL NOT NULL,
    "kode_pesanan" VARCHAR(30) NOT NULL,
    "id_tamu" INTEGER NOT NULL,
    "id_kamar" INTEGER NOT NULL,
    "id_admin" INTEGER,
    "tanggal_check_in" DATE NOT NULL,
    "tanggal_check_out" DATE NOT NULL,
    "jumlah_tamu" INTEGER NOT NULL,
    "total_harga" DECIMAL(12,2) NOT NULL,
    "total_dibayar" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "sisa_tagihan" DECIMAL(12,2) NOT NULL,
    "status_reservasi" "StatusReservasi" NOT NULL DEFAULT 'MENUNGGU_DP',
    "sumber_reservasi" "SumberReservasi" NOT NULL DEFAULT 'ONLINE',
    "catatan" TEXT,
    "batas_bayar_dp" TIMESTAMP(3) NOT NULL,
    "waktu_dibuat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "reservasi_pkey" PRIMARY KEY ("id_reservasi")
);

-- CreateTable
CREATE TABLE "pembayaran" (
    "id_pembayaran" SERIAL NOT NULL,
    "id_reservasi" INTEGER NOT NULL,
    "jenis_pembayaran" VARCHAR(30) NOT NULL,
    "jumlah" DECIMAL(12,2) NOT NULL,
    "metode" VARCHAR(30) NOT NULL,
    "bukti_bayar" VARCHAR(255),
    "status_pembayaran" "StatusPembayaran" NOT NULL DEFAULT 'MENUNGGU_VERIFIKASI',
    "catatan_admin" TEXT,
    "waktu_bayar" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "waktu_verifikasi" TIMESTAMP(3),

    CONSTRAINT "pembayaran_pkey" PRIMARY KEY ("id_pembayaran")
);

-- CreateTable
CREATE TABLE "pembatalan" (
    "id_pembatalan" SERIAL NOT NULL,
    "id_reservasi" INTEGER NOT NULL,
    "id_admin" INTEGER,
    "alasan" TEXT NOT NULL,
    "status_pembatalan" "StatusPembatalan" NOT NULL DEFAULT 'DIAJUKAN',
    "catatan_admin" TEXT,
    "waktu_pengajuan" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "waktu_keputusan" TIMESTAMP(3),

    CONSTRAINT "pembatalan_pkey" PRIMARY KEY ("id_pembatalan")
);

-- CreateTable
CREATE TABLE "notifikasi" (
    "id_notifikasi" SERIAL NOT NULL,
    "id_reservasi" INTEGER,
    "penerima" VARCHAR(20) NOT NULL,
    "jenis" VARCHAR(50) NOT NULL,
    "pesan" TEXT NOT NULL,
    "status_kirim" VARCHAR(20) NOT NULL,
    "waktu_kirim" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifikasi_pkey" PRIMARY KEY ("id_notifikasi")
);

-- CreateTable
CREATE TABLE "destinasi_wisata" (
    "id_destinasi" SERIAL NOT NULL,
    "id_admin" INTEGER NOT NULL,
    "nama_destinasi" VARCHAR(150) NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "lokasi" VARCHAR(255) NOT NULL,
    "jarak_dari_homestay" DECIMAL(5,2) NOT NULL,

    CONSTRAINT "destinasi_wisata_pkey" PRIMARY KEY ("id_destinasi")
);

-- CreateTable
CREATE TABLE "konten_halaman" (
    "id_konten" SERIAL NOT NULL,
    "id_admin" INTEGER NOT NULL,
    "id_homestay" INTEGER NOT NULL,
    "nama_halaman" VARCHAR(50) NOT NULL,
    "judul" VARCHAR(150) NOT NULL,
    "isi" TEXT NOT NULL,
    "terakhir_diubah" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "konten_halaman_pkey" PRIMARY KEY ("id_konten")
);

-- CreateTable
CREATE TABLE "foto" (
    "id_foto" SERIAL NOT NULL,
    "id_homestay" INTEGER,
    "id_kamar" INTEGER,
    "id_destinasi" INTEGER,
    "url" VARCHAR(255) NOT NULL,
    "keterangan" VARCHAR(255),
    "urutan" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "foto_pkey" PRIMARY KEY ("id_foto")
);

-- CreateIndex
CREATE UNIQUE INDEX "admin_username_key" ON "admin"("username");

-- CreateIndex
CREATE INDEX "idx_kamar_status_aktif" ON "kamar"("status_aktif");

-- CreateIndex
CREATE INDEX "idx_blokir_kamar_tanggal" ON "blokir_tanggal"("id_kamar", "tanggal_mulai", "tanggal_selesai");

-- CreateIndex
CREATE INDEX "idx_tamu_no_whatsapp" ON "tamu"("no_whatsapp");

-- CreateIndex
CREATE UNIQUE INDEX "reservasi_kode_pesanan_key" ON "reservasi"("kode_pesanan");

-- CreateIndex
CREATE INDEX "idx_reservasi_kode_pesanan" ON "reservasi"("kode_pesanan");

-- CreateIndex
CREATE INDEX "idx_reservasi_kamar_tanggal" ON "reservasi"("id_kamar", "tanggal_check_in", "tanggal_check_out");

-- CreateIndex
CREATE INDEX "idx_reservasi_status" ON "reservasi"("status_reservasi");

-- CreateIndex
CREATE INDEX "idx_pembayaran_reservasi" ON "pembayaran"("id_reservasi");

-- CreateIndex
CREATE UNIQUE INDEX "pembatalan_id_reservasi_key" ON "pembatalan"("id_reservasi");

-- CreateIndex
CREATE INDEX "idx_notifikasi_reservasi" ON "notifikasi"("id_reservasi");

-- AddForeignKey
ALTER TABLE "kamar" ADD CONSTRAINT "kamar_id_homestay_fkey" FOREIGN KEY ("id_homestay") REFERENCES "homestay"("id_homestay") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kamar_fasilitas" ADD CONSTRAINT "kamar_fasilitas_id_kamar_fkey" FOREIGN KEY ("id_kamar") REFERENCES "kamar"("id_kamar") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kamar_fasilitas" ADD CONSTRAINT "kamar_fasilitas_id_fasilitas_fkey" FOREIGN KEY ("id_fasilitas") REFERENCES "fasilitas"("id_fasilitas") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blokir_tanggal" ADD CONSTRAINT "blokir_tanggal_id_kamar_fkey" FOREIGN KEY ("id_kamar") REFERENCES "kamar"("id_kamar") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blokir_tanggal" ADD CONSTRAINT "blokir_tanggal_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "admin"("id_admin") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservasi" ADD CONSTRAINT "reservasi_id_tamu_fkey" FOREIGN KEY ("id_tamu") REFERENCES "tamu"("id_tamu") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservasi" ADD CONSTRAINT "reservasi_id_kamar_fkey" FOREIGN KEY ("id_kamar") REFERENCES "kamar"("id_kamar") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservasi" ADD CONSTRAINT "reservasi_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "admin"("id_admin") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembayaran" ADD CONSTRAINT "pembayaran_id_reservasi_fkey" FOREIGN KEY ("id_reservasi") REFERENCES "reservasi"("id_reservasi") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembatalan" ADD CONSTRAINT "pembatalan_id_reservasi_fkey" FOREIGN KEY ("id_reservasi") REFERENCES "reservasi"("id_reservasi") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pembatalan" ADD CONSTRAINT "pembatalan_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "admin"("id_admin") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifikasi" ADD CONSTRAINT "notifikasi_id_reservasi_fkey" FOREIGN KEY ("id_reservasi") REFERENCES "reservasi"("id_reservasi") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "destinasi_wisata" ADD CONSTRAINT "destinasi_wisata_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "admin"("id_admin") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "konten_halaman" ADD CONSTRAINT "konten_halaman_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "admin"("id_admin") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "konten_halaman" ADD CONSTRAINT "konten_halaman_id_homestay_fkey" FOREIGN KEY ("id_homestay") REFERENCES "homestay"("id_homestay") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "foto" ADD CONSTRAINT "foto_id_homestay_fkey" FOREIGN KEY ("id_homestay") REFERENCES "homestay"("id_homestay") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "foto" ADD CONSTRAINT "foto_id_kamar_fkey" FOREIGN KEY ("id_kamar") REFERENCES "kamar"("id_kamar") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "foto" ADD CONSTRAINT "foto_id_destinasi_fkey" FOREIGN KEY ("id_destinasi") REFERENCES "destinasi_wisata"("id_destinasi") ON DELETE SET NULL ON UPDATE CASCADE;
