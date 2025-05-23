/*
  Warnings:

  - You are about to drop the column `academicStatus` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `department` on the `Student` table. All the data in the column will be lost.
  - You are about to drop the column `gpa` on the `Student` table. All the data in the column will be lost.
  - Added the required column `academicYear` to the `Student` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "AcademicYear" AS ENUM ('FOURTH_YEAR', 'FIFTH_YEAR', 'SIXTH_YEAR', 'SEVENTH_YEAR');

-- AlterTable
ALTER TABLE "Student" DROP COLUMN "academicStatus",
DROP COLUMN "department",
DROP COLUMN "gpa",
ADD COLUMN     "academicYear" "AcademicYear" NOT NULL;
