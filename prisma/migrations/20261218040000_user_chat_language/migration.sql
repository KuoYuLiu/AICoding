-- CreateEnum
CREATE TYPE "ChatLanguage" AS ENUM ('ZH', 'EN');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "chatLanguage" "ChatLanguage" NOT NULL DEFAULT 'ZH';
