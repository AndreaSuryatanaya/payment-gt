/*
  Warnings:

  - The values [UPCOMING,COMPELETED,CANCELLED] on the enum `Payment_status` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `Payment` MODIFY `status` ENUM('PAID', 'EXPIRED', 'PENDING') NOT NULL;
