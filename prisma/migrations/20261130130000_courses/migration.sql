-- Courses: each teacher opens courses with their own roster and join code.

-- CreateTable
CREATE TABLE "Course" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "term" TEXT,
    "languageId" TEXT NOT NULL,
    "joinCode" TEXT,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Course_pkey" PRIMARY KEY ("id")
);

-- Keep an existing single-course roster: move it and its join code into a first course owned by
-- the earliest teacher. Roster rows that cannot be kept (no teacher account yet) are dropped.
INSERT INTO "Course" ("id", "name", "languageId", "joinCode", "ownerId", "updatedAt")
SELECT 'course-default', '程式設計', 'python-3', (SELECT "value" FROM "CourseSetting" WHERE "key" = 'joinCode'), t."id", CURRENT_TIMESTAMP
FROM (SELECT "id" FROM "User" WHERE "role" = 'TEACHER' ORDER BY "createdAt" LIMIT 1) t
WHERE EXISTS (SELECT 1 FROM "RosterEntry") OR EXISTS (SELECT 1 FROM "CourseSetting");

-- AlterTable
ALTER TABLE "RosterEntry" ADD COLUMN "courseId" TEXT;
UPDATE "RosterEntry" SET "courseId" = 'course-default' WHERE EXISTS (SELECT 1 FROM "Course" WHERE "id" = 'course-default');
DELETE FROM "RosterEntry" WHERE "courseId" IS NULL;
ALTER TABLE "RosterEntry" ALTER COLUMN "courseId" SET NOT NULL;

-- AlterTable
ALTER TABLE "RosterLog" ADD COLUMN "courseId" TEXT;
UPDATE "RosterLog" SET "courseId" = 'course-default' WHERE EXISTS (SELECT 1 FROM "Course" WHERE "id" = 'course-default');

-- DropIndex
DROP INDEX "RosterEntry_studentNumber_key";

-- DropIndex
DROP INDEX "RosterEntry_userId_key";

-- DropTable
DROP TABLE "CourseSetting";

-- CreateIndex
CREATE UNIQUE INDEX "Course_joinCode_key" ON "Course"("joinCode");

-- CreateIndex
CREATE INDEX "Course_ownerId_idx" ON "Course"("ownerId");

-- CreateIndex
CREATE INDEX "RosterEntry_userId_idx" ON "RosterEntry"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "RosterEntry_courseId_studentNumber_key" ON "RosterEntry"("courseId", "studentNumber");

-- CreateIndex
CREATE UNIQUE INDEX "RosterEntry_courseId_userId_key" ON "RosterEntry"("courseId", "userId");

-- AddForeignKey
ALTER TABLE "Course" ADD CONSTRAINT "Course_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RosterEntry" ADD CONSTRAINT "RosterEntry_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;
