/*
  Warnings:

  - Added the required column `departmentId` to the `GraduationApplication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `facultyId` to the `GraduationApplication` table without a default value. This is not possible if the table is not empty.
  - Added the required column `facultyName` to the `GraduationApplication` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "GraduationApplication" ADD COLUMN     "departmentId" UUID NOT NULL,
ADD COLUMN     "facultyId" UUID NOT NULL,
ADD COLUMN     "facultyName" TEXT NOT NULL;
