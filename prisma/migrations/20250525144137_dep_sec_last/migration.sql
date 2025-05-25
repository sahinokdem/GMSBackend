-- AlterTable
ALTER TABLE "GraduationApplication" ADD COLUMN     "totalCredits" INTEGER;

-- AlterTable
ALTER TABLE "GraduationEntry" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "Student" ALTER COLUMN "updatedAt" SET DEFAULT CURRENT_TIMESTAMP;
