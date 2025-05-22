-- CreateEnum
CREATE TYPE "Role" AS ENUM ('STUDENT', 'ADVISOR', 'DEPARTMENT_SECRETARY', 'DEPARTMENT_CHAIR', 'FACULTY_SECRETARY', 'STUDENT_AFFAIRS', 'ADMIN');

-- CreateEnum
CREATE TYPE "GraduationStatus" AS ENUM ('NEW', 'SUBMITTED', 'UNDER_REVIEW', 'PENDING_ISSUES', 'APPROVED', 'REJECTED', 'COMPLETED');

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "firstName" TEXT,
    "lastName" TEXT,
    "role" "Role" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AllowedUser" (
    "id" SERIAL NOT NULL,
    "email" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AllowedUser_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GraduationList" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdBy" UUID NOT NULL,

    CONSTRAINT "GraduationList_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GraduationEntry" (
    "id" UUID NOT NULL,
    "studentId" TEXT NOT NULL,
    "studentName" TEXT NOT NULL,
    "studentLastName" TEXT NOT NULL,
    "gpa" DOUBLE PRECISION NOT NULL,
    "graduationDate" TIMESTAMP(3) NOT NULL,
    "department" TEXT NOT NULL,
    "creditsEarned" INTEGER NOT NULL,
    "status" "GraduationStatus" NOT NULL DEFAULT 'NEW',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "graduationListId" UUID NOT NULL,

    CONSTRAINT "GraduationEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "AllowedUser_email_key" ON "AllowedUser"("email");

-- AddForeignKey
ALTER TABLE "GraduationEntry" ADD CONSTRAINT "GraduationEntry_graduationListId_fkey" FOREIGN KEY ("graduationListId") REFERENCES "GraduationList"("id") ON DELETE CASCADE ON UPDATE CASCADE;
