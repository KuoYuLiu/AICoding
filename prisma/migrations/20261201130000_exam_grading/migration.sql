-- AlterTable
ALTER TABLE "CourseProblem" ADD COLUMN     "endsAt" TIMESTAMP(3),
ADD COLUMN     "testWeight" INTEGER NOT NULL DEFAULT 30;

