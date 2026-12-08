-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "sebConfigKey" TEXT,
ADD COLUMN     "sebOnly" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "EditEvent" ADD COLUMN     "offset" INTEGER,
ADD COLUMN     "text" TEXT;

-- AlterTable
ALTER TABLE "ExamEvent" ADD COLUMN     "detail" TEXT;
