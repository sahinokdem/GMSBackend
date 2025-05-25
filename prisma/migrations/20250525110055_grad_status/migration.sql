/*
  Warnings:

  - The values [UNDER_REVIEW] on the enum `ApplicationStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ApplicationStatus_new" AS ENUM ('PENDING', 'UNDER_REVIEW_BY_ADVISOR', 'APPROVED_BY_ADVISOR', 'UNDER_REVIEW_BY_DEPSEC', 'APPROVED_BY_DEPSEC', 'REJECTED', 'APPROVED', 'RETURNED_FOR_REVISION');
ALTER TABLE "GraduationApplication" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "GraduationApplication" ALTER COLUMN "status" TYPE "ApplicationStatus_new" USING ("status"::text::"ApplicationStatus_new");
ALTER TYPE "ApplicationStatus" RENAME TO "ApplicationStatus_old";
ALTER TYPE "ApplicationStatus_new" RENAME TO "ApplicationStatus";
DROP TYPE "ApplicationStatus_old";
ALTER TABLE "GraduationApplication" ALTER COLUMN "status" SET DEFAULT 'PENDING';
COMMIT;
