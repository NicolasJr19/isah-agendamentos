/*
  Warnings:

  - A unique constraint covering the columns `[authUserId]` on the table `Cliente` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Cliente" ADD COLUMN     "authUserId" TEXT,
ALTER COLUMN "telefone" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_authUserId_key" ON "Cliente"("authUserId");
