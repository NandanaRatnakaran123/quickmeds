-- CreateEnum
CREATE TYPE "DosageForm" AS ENUM ('TABLET', 'CAPSULE', 'LIQUID', 'DEVICE', 'FIRST_AID', 'OTHER');

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "dosageForm" "DosageForm" NOT NULL DEFAULT 'OTHER',
ADD COLUMN     "imageFile" TEXT,
ADD COLUMN     "mrpPaise" INTEGER,
ADD COLUMN     "packUnits" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "saltComposition" TEXT;
