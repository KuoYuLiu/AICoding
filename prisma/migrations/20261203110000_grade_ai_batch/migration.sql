-- AI grading through the Message Batches API: the batch a pending grade waits on.
ALTER TABLE "Grade" ADD COLUMN "aiBatchId" TEXT;
CREATE INDEX "Grade_aiBatchId_idx" ON "Grade"("aiBatchId");
