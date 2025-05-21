/*
  Warnings:

  - Added the required column `role` to the `AllowedUser` table without a default value. This is not possible if the table is not empty.
  - Added the required column `role` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('STUDENT', 'ADVISOR', 'DEPARTMENT_SECRETARY', 'DEPARTMENT_CHAIR', 'FACULTY_SECRETARY', 'STUDENT_AFFAIRS', 'ADMIN');

-- AlterTable
ALTER TABLE "AllowedUser" ADD COLUMN     "role" "Role" NOT NULL;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "role" "Role" NOT NULL;
