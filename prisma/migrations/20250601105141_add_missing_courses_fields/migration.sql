/*
  Warnings:

  - You are about to drop the column `departmentId` on the `GraduationApplication` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "GraduationApplication" DROP COLUMN "departmentId",
ADD COLUMN     "missingCourses0" TEXT,
ADD COLUMN     "missingCourses1" TEXT,
ADD COLUMN     "missingCourses2" TEXT;
