-- AlterTable
ALTER TABLE "User" ADD COLUMN     "problemLanguage" "ChatLanguage";

-- CreateTable
CREATE TABLE "ProblemTranslation" (
    "id" TEXT NOT NULL,
    "problemId" TEXT NOT NULL,
    "language" "ChatLanguage" NOT NULL,
    "title" TEXT NOT NULL,
    "statement" TEXT NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProblemTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProblemTranslation_problemId_language_key" ON "ProblemTranslation"("problemId", "language");

-- AddForeignKey
ALTER TABLE "ProblemTranslation" ADD CONSTRAINT "ProblemTranslation_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

