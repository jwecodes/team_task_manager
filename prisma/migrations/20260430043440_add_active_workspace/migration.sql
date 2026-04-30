/*
  Warnings:

  - You are about to drop the column `slug` on the `Workspace` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "Workspace_slug_key";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "activeWorkspaceId" TEXT;

-- AlterTable
ALTER TABLE "Workspace" DROP COLUMN "slug";

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_activeWorkspaceId_fkey" FOREIGN KEY ("activeWorkspaceId") REFERENCES "Workspace"("id") ON DELETE SET NULL ON UPDATE CASCADE;
