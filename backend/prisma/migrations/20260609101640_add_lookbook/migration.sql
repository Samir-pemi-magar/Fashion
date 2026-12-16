/*
  Warnings:

  - You are about to drop the column `categoryId` on the `Lookbook` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Lookbook" DROP CONSTRAINT "Lookbook_categoryId_fkey";

-- AlterTable
ALTER TABLE "Lookbook" DROP COLUMN "categoryId";

-- CreateTable
CREATE TABLE "LookbookProduct" (
    "lookbookId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "LookbookProduct_pkey" PRIMARY KEY ("lookbookId","productId")
);

-- CreateIndex
CREATE INDEX "LookbookProduct_lookbookId_idx" ON "LookbookProduct"("lookbookId");

-- CreateIndex
CREATE INDEX "LookbookProduct_productId_idx" ON "LookbookProduct"("productId");

-- AddForeignKey
ALTER TABLE "LookbookProduct" ADD CONSTRAINT "LookbookProduct_lookbookId_fkey" FOREIGN KEY ("lookbookId") REFERENCES "Lookbook"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LookbookProduct" ADD CONSTRAINT "LookbookProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
