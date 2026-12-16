-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "selfStudy" BOOLEAN NOT NULL DEFAULT false;

-- Self-study moves from the course to each assignment: homework in a course that had it on keeps it.
UPDATE "Assignment" AS a SET "selfStudy" = true
FROM "Course" AS c
WHERE a."courseId" = c."id" AND c."selfStudy" = true AND a."mode" = 'HOMEWORK';
