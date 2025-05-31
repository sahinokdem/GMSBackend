-- CreateEnum
CREATE TYPE "CoverLetterStage" AS ENUM ('GENERATED', 'PENDING_DEPARTMENT_CHAIR', 'PENDING_FACULTY_SECRETARY', 'PENDING_STUDENT_AFFAIRS', 'FULLY_SIGNED');

-- AlterTable
ALTER TABLE "GraduationApplication" ALTER COLUMN "totalCredits" DROP NOT NULL;

-- CreateTable
CREATE TABLE "CoverLetter" (
    "id" UUID NOT NULL,
    "stage" "CoverLetterStage" NOT NULL DEFAULT 'GENERATED',
    "departmentChairSigned" BOOLEAN NOT NULL DEFAULT false,
    "departmentChairSignedBy" UUID,
    "departmentChairSignedAt" TIMESTAMP(3),
    "facultySecretary" BOOLEAN NOT NULL DEFAULT false,
    "facultySecretarySignedBy" UUID,
    "facultySecretarySignedAt" TIMESTAMP(3),
    "studentAffairsSigned" BOOLEAN NOT NULL DEFAULT false,
    "studentAffairsSignedBy" UUID,
    "studentAffairsSignedAt" TIMESTAMP(3),
    "isFullySigned" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "graduationEntryId" UUID NOT NULL,

    CONSTRAINT "CoverLetter_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CoverLetter_graduationEntryId_key" ON "CoverLetter"("graduationEntryId");

-- AddForeignKey
ALTER TABLE "CoverLetter" ADD CONSTRAINT "CoverLetter_graduationEntryId_fkey" FOREIGN KEY ("graduationEntryId") REFERENCES "GraduationEntry"("id") ON DELETE CASCADE ON UPDATE CASCADE;
