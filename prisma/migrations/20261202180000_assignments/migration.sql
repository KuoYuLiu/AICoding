-- Assignments: a named set of course problems with a start and end time. Exam settings move here.
CREATE TABLE "Assignment" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "mode" "AssignmentMode" NOT NULL DEFAULT 'HOMEWORK',
    "startsAt" TIMESTAMP(3),
    "endsAt" TIMESTAMP(3),
    "leaveLimit" INTEGER NOT NULL DEFAULT 3,
    "testWeight" INTEGER NOT NULL DEFAULT 30,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Assignment_courseId_idx" ON "Assignment"("courseId");

ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Each problem already in a course becomes its own assignment, named after the problem, keeping its settings.
ALTER TABLE "CourseProblem" ADD COLUMN "assignmentId" TEXT,
ADD COLUMN "order" INTEGER NOT NULL DEFAULT 0;

INSERT INTO "Assignment" ("id", "courseId", "title", "mode", "endsAt", "leaveLimit", "testWeight", "createdAt", "updatedAt")
SELECT 'mig' || md5(cp."courseId" || ':' || cp."problemId"), cp."courseId", p."title", cp."mode", cp."endsAt", cp."leaveLimit", cp."testWeight", cp."createdAt", CURRENT_TIMESTAMP
FROM "CourseProblem" cp JOIN "Problem" p ON p."id" = cp."problemId";

UPDATE "CourseProblem" SET "assignmentId" = 'mig' || md5("courseId" || ':' || "problemId");

ALTER TABLE "CourseProblem" ALTER COLUMN "assignmentId" SET NOT NULL,
DROP COLUMN "endsAt",
DROP COLUMN "leaveLimit",
DROP COLUMN "mode",
DROP COLUMN "testWeight";

CREATE INDEX "CourseProblem_assignmentId_idx" ON "CourseProblem"("assignmentId");

ALTER TABLE "CourseProblem" ADD CONSTRAINT "CourseProblem_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "Assignment"("id") ON DELETE CASCADE ON UPDATE CASCADE;
