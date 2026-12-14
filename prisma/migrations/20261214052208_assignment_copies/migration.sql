-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "sourceId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Assignment_sourceId_courseId_key" ON "Assignment"("sourceId", "courseId");

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Assignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

