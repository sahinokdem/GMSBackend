/*
  Warnings:

  - The values [SUBMITTED] on the enum `GraduationStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `academicYear` on the `Student` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "GraduationStatus_new" AS ENUM ('NEW', 'UNDER_REVIEW', 'PENDING_ISSUES', 'APPROVED', 'REJECTED', 'COMPLETED');
ALTER TABLE "GraduationEntry" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "GraduationEntry" ALTER COLUMN "status" TYPE "GraduationStatus_new" USING ("status"::text::"GraduationStatus_new");
ALTER TYPE "GraduationStatus" RENAME TO "GraduationStatus_old";
ALTER TYPE "GraduationStatus_new" RENAME TO "GraduationStatus";
DROP TYPE "GraduationStatus_old";
ALTER TABLE "GraduationEntry" ALTER COLUMN "status" SET DEFAULT 'NEW';
COMMIT;

-- AlterTable
ALTER TABLE "Student" DROP COLUMN "academicYear";

-- DropEnum
DROP TYPE "AcademicYear";
