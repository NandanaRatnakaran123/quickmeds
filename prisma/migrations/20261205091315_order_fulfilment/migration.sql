-- CreateEnum
CREATE TYPE "FulfilmentMethod" AS ENUM ('HOME_DELIVERY', 'STORE_PICKUP');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "fulfilment" "FulfilmentMethod" NOT NULL DEFAULT 'HOME_DELIVERY',
ADD COLUMN     "pincode" TEXT,
ALTER COLUMN "address" DROP NOT NULL;
