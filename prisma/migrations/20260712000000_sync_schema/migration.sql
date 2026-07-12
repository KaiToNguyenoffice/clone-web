-- Sync schema fields that were added after the initial migration.
ALTER TABLE "User" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'user';
ALTER TABLE "User" ADD COLUMN "phone" TEXT;

CREATE TABLE "PasswordReset" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PasswordReset_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PasswordReset_token_key" ON "PasswordReset"("token");

ALTER TABLE "Cruise" ADD COLUMN "hullType" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Cruise" ADD COLUMN "stars" INTEGER NOT NULL DEFAULT 5;
ALTER TABLE "Cruise" ADD COLUMN "priceDisplay" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Room" ALTER COLUMN "size" TYPE TEXT USING "size"::TEXT;
ALTER TABLE "BlogPost" ALTER COLUMN "readTime" TYPE TEXT USING "readTime"::TEXT;

ALTER TABLE "Booking" DROP CONSTRAINT "Booking_customerId_fkey";
ALTER TABLE "Booking" ALTER COLUMN "customerId" DROP NOT NULL;
ALTER TABLE "Booking" ADD COLUMN "paymentMethod" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Booking" ADD COLUMN "paymentStatus" TEXT NOT NULL DEFAULT 'unpaid';
ALTER TABLE "Booking" ADD COLUMN "paymentRef" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Booking" ADD COLUMN "paidAt" TIMESTAMP(3);
ALTER TABLE "Booking" ADD COLUMN "accessTokenHash" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "Booking_accessTokenHash_idx" ON "Booking"("accessTokenHash");
