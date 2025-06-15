/*
  Warnings:

  - Changed the type of `leftId` on the `Relationship` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `rightId` on the `Relationship` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "Relationship" DROP COLUMN "leftId",
ADD COLUMN     "leftId" UUID NOT NULL,
DROP COLUMN "rightId",
ADD COLUMN     "rightId" UUID NOT NULL;
