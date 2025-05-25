/*
  Warnings:

  - A unique constraint covering the columns `[studentId]` on the table `AllowedUser` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "AllowedUser" ADD COLUMN     "advisorEmail" TEXT;

-- AlterTable
ALTER TABLE "Student" ADD COLUMN     "advisorId" UUID;

-- CreateIndex
CREATE UNIQUE INDEX "AllowedUser_studentId_key" ON "AllowedUser"("studentId");
