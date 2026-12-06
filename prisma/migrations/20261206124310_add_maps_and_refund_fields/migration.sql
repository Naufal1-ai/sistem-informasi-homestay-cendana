-- AlterTable
ALTER TABLE "destinasi_wisata" ADD COLUMN     "maps_url" VARCHAR(500);

-- AlterTable
ALTER TABLE "homestay" ADD COLUMN     "maps_url" VARCHAR(500);

-- AlterTable
ALTER TABLE "pembatalan" ADD COLUMN     "nominal_refund" DECIMAL(12,2) NOT NULL DEFAULT 0,
ADD COLUMN     "rekening_refund" VARCHAR(255),
ADD COLUMN     "status_refund" VARCHAR(30);
