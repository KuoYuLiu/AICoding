-- CreateEnum
CREATE TYPE "AssignmentMode" AS ENUM ('HOMEWORK', 'EXAM');

-- AlterEnum
ALTER TYPE "AttemptStatus" ADD VALUE 'LOCKED';

-- AlterTable
ALTER TABLE "Attempt" ADD COLUMN     "leaveCount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "CourseProblem" ADD COLUMN     "leaveLimit" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN     "mode" "AssignmentMode" NOT NULL DEFAULT 'HOMEWORK';

-- CreateTable
CREATE TABLE "ExamEvent" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "actor" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ExamEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ExamEvent_attemptId_createdAt_idx" ON "ExamEvent"("attemptId", "createdAt");

-- AddForeignKey
ALTER TABLE "ExamEvent" ADD CONSTRAINT "ExamEvent_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "Attempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

