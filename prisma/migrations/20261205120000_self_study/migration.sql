-- AlterTable
ALTER TABLE "Course" ADD COLUMN "selfStudy" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Problem" ADD COLUMN "aiGenerated" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "aiReviewPending" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Attempt" ADD COLUMN "reviewOfId" TEXT,
ADD COLUMN "reviewConceptId" TEXT;

-- CreateIndex
CREATE INDEX "Attempt_reviewOfId_idx" ON "Attempt"("reviewOfId");

-- AddForeignKey
ALTER TABLE "Attempt" ADD CONSTRAINT "Attempt_reviewOfId_fkey" FOREIGN KEY ("reviewOfId") REFERENCES "Attempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;
