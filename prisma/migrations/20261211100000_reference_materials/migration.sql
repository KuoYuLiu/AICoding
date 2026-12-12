-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "referenceConcepts" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "ChatMessage" ADD COLUMN     "referenceId" TEXT;

-- Existing homework starts with the knowledge points of its problems as references; exams start with none.
UPDATE "Assignment" AS a
SET "referenceConcepts" = COALESCE((
  SELECT array_agg(DISTINCT c)
  FROM "CourseProblem" cp
  JOIN "Problem" p ON p."id" = cp."problemId"
  CROSS JOIN LATERAL unnest(p."concepts") AS c
  WHERE cp."assignmentId" = a."id"
), ARRAY[]::TEXT[])
WHERE a."mode" = 'HOMEWORK';
