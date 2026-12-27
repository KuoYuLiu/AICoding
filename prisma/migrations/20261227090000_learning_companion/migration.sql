-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "mythicWeight" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "plannedProblems" INTEGER;

-- CreateTable
CREATE TABLE "Companion" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "species" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "stage" INTEGER NOT NULL DEFAULT 0,
    "stageSeen" INTEGER NOT NULL DEFAULT 0,
    "mythicAt" TIMESTAMP(3),
    "mythicPublic" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Companion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompanionXpEvent" (
    "id" TEXT NOT NULL,
    "companionId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "ref" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "attemptId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CompanionXpEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MythicSettlement" (
    "id" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "actorEmail" TEXT NOT NULL,
    "students" INTEGER NOT NULL,
    "quotaMin" INTEGER NOT NULL,
    "quotaMax" INTEGER NOT NULL,
    "cutoffXp" INTEGER NOT NULL,
    "resultJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MythicSettlement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Companion_courseId_idx" ON "Companion"("courseId");

-- CreateIndex
CREATE UNIQUE INDEX "Companion_userId_courseId_key" ON "Companion"("userId", "courseId");

-- CreateIndex
CREATE INDEX "CompanionXpEvent_attemptId_idx" ON "CompanionXpEvent"("attemptId");

-- CreateIndex
CREATE UNIQUE INDEX "CompanionXpEvent_companionId_kind_ref_key" ON "CompanionXpEvent"("companionId", "kind", "ref");

-- CreateIndex
CREATE UNIQUE INDEX "MythicSettlement_courseId_key" ON "MythicSettlement"("courseId");

-- AddForeignKey
ALTER TABLE "Companion" ADD CONSTRAINT "Companion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Companion" ADD CONSTRAINT "Companion_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompanionXpEvent" ADD CONSTRAINT "CompanionXpEvent_companionId_fkey" FOREIGN KEY ("companionId") REFERENCES "Companion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MythicSettlement" ADD CONSTRAINT "MythicSettlement_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE CASCADE ON UPDATE CASCADE;

