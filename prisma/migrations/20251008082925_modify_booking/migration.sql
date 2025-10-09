/*
  Warnings:

  - You are about to alter the column `status` on the `bookings` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(0))`.
  - Added the required column `bookingDate` to the `bookings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `bookingTime` to the `bookings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `bookings` ADD COLUMN `bookingDate` VARCHAR(191) NOT NULL,
    ADD COLUMN `bookingTime` VARCHAR(191) NOT NULL,
    ADD COLUMN `rescheduleStatus` ENUM('NO_SCHEDULE', 'SCHEDULE') NOT NULL DEFAULT 'NO_SCHEDULE',
    MODIFY `status` ENUM('UPCOMING', 'COMPELETED', 'CANCELLED') NOT NULL DEFAULT 'UPCOMING';
