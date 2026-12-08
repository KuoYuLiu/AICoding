-- AlterTable
ALTER TABLE "EditEvent" ADD COLUMN     "snippet" TEXT,
ADD COLUMN     "source" TEXT NOT NULL DEFAULT 'editor';
