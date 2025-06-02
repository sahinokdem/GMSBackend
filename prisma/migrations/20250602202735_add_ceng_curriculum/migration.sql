-- CreateTable
CREATE TABLE "CengCurriculum" (
    "id" UUID NOT NULL,
    "CourseName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CengCurriculum_pkey" PRIMARY KEY ("id")
);
