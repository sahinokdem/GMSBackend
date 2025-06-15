-- AlterTable
ALTER TABLE "GraduationApplication" ALTER COLUMN "departmentName" DROP NOT NULL,
ALTER COLUMN "departmentId" DROP NOT NULL,
ALTER COLUMN "facultyId" DROP NOT NULL,
ALTER COLUMN "facultyName" DROP NOT NULL;

-- CreateTable
CREATE TABLE "Relationship" (
    "id" SERIAL NOT NULL,
    "leftId" TEXT NOT NULL,
    "rightId" TEXT NOT NULL,
    "typeId" INTEGER NOT NULL,

    CONSTRAINT "Relationship_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RelationshipType" (
    "id" SERIAL NOT NULL,
    "leftType" TEXT NOT NULL,
    "rightType" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "RelationshipType_pkey" PRIMARY KEY ("id")
);
