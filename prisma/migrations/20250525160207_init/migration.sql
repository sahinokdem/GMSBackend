/*
  Warnings:

  - Made the column `totalCredits` on table `GraduationApplication` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "GraduationApplication" ALTER COLUMN "totalCredits" SET NOT NULL;
