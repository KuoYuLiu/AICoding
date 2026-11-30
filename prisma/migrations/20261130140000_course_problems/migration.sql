-- Problems are assigned to courses, and each attempt belongs to a course (null for a teacher's preview).

-- AlterTable
ALTER TABLE "Attempt" ADD COLUMN     "courseId" TEXT;

-- CreateTable
CREATE TABLE "CourseProblem" (
    "courseId" TEXT NOT NULL,
    "problemId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CourseProblem_pkey" PRIMARY KEY ("courseId","problemId")
);

-- CreateIndex
CREATE INDEX "CourseProblem_problemId_idx" ON "CourseProblem"("problemId");

-- CreateIndex
CREATE INDEX "Attempt_courseId_idx" ON "Attempt"("courseId");

-- AddForeignKey
ALTER TABLE "CourseProblem" ADD CONSTRAINT "CourseProblem_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CourseProblem" ADD CONSTRAINT "CourseProblem_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Attempt" ADD CONSTRAINT "Attempt_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Keep what students saw before courses existed: a first course created by the courses migration
-- gets every problem, and each student attempt moves into the course of its student when there is
-- exactly one.
INSERT INTO "CourseProblem" ("courseId", "problemId")
SELECT 'course-default', p."id" FROM "Problem" p WHERE EXISTS (SELECT 1 FROM "Course" WHERE "id" = 'course-default');

UPDATE "Attempt" a SET "courseId" = r."courseId"
FROM "RosterEntry" r
WHERE r."userId" = a."userId" AND a."courseId" IS NULL
  AND (SELECT COUNT(*) FROM "RosterEntry" x WHERE x."userId" = a."userId") = 1;
