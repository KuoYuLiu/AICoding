-- AlterEnum: system administrators and teaching assistants. Accounts that were teachers stay teachers;
-- the first administrator comes from ADMIN_EMAILS, or from TEACHER_EMAILS while no administrator exists (see lib/auth/roles.ts).
ALTER TYPE "Role" ADD VALUE 'ADMIN' BEFORE 'TEACHER';
ALTER TYPE "Role" ADD VALUE 'TA' AFTER 'TEACHER';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "lastSignInAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "CourseStaff" (
    "courseId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CourseStaff_pkey" PRIMARY KEY ("courseId","userId")
);

-- CreateTable
CREATE TABLE "AccountLog" (
    "id" TEXT NOT NULL,
    "actorEmail" TEXT NOT NULL,
    "targetEmail" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "detailJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AccountLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CourseStaff_userId_idx" ON "CourseStaff"("userId");

-- CreateIndex
CREATE INDEX "AccountLog_targetEmail_createdAt_idx" ON "AccountLog"("targetEmail", "createdAt");

-- AddForeignKey
ALTER TABLE "CourseStaff" ADD CONSTRAINT "CourseStaff_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CourseStaff" ADD CONSTRAINT "CourseStaff_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
