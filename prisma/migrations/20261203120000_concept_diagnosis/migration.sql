-- CreateEnum
CREATE TYPE "ConceptSignal" AS ENUM ('STRUGGLING', 'UNDERSTOOD');

-- AlterTable
ALTER TABLE "Problem" ADD COLUMN     "concepts" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "ConceptObservation" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "messageId" TEXT,
    "conceptId" TEXT NOT NULL,
    "signal" "ConceptSignal" NOT NULL,
    "evidence" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConceptObservation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ConceptObservation_attemptId_createdAt_idx" ON "ConceptObservation"("attemptId", "createdAt");

-- AddForeignKey
ALTER TABLE "ConceptObservation" ADD CONSTRAINT "ConceptObservation_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "Attempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
