/*
  Warnings:

  - A unique constraint covering the columns `[studentModelId]` on the table `GraduationApplication` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `studentModelId` to the `GraduationApplication` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "GraduationApplication" ADD COLUMN     "studentModelId" UUID NOT NULL,
ALTER COLUMN "updatedAt" SET DATA TYPE TIMESTAMP(6);

-- CreateTable
CREATE TABLE "Student" (
    "id" UUID NOT NULL,
    "studentId" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "gpa" DOUBLE PRECISION NOT NULL,
    "academicStatus" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Student_studentId_key" ON "Student"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "Student_userId_key" ON "Student"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "GraduationApplication_studentModelId_key" ON "GraduationApplication"("studentModelId");

-- AddForeignKey
ALTER TABLE "Student" ADD CONSTRAINT "Student_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GraduationApplication" ADD CONSTRAINT "GraduationApplication_studentModelId_fkey" FOREIGN KEY ("studentModelId") REFERENCES "Student"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
