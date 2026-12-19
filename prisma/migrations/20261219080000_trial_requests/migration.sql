-- CreateTable
CREATE TABLE "TrialRequest" (
    "id" TEXT NOT NULL,
    "school" TEXT NOT NULL,
    "department" TEXT,
    "contactName" TEXT NOT NULL,
    "jobTitle" TEXT,
    "email" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "studentCount" TEXT NOT NULL,
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrialRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TrialRequest_createdAt_idx" ON "TrialRequest"("createdAt");

-- CreateIndex
CREATE INDEX "TrialRequest_email_createdAt_idx" ON "TrialRequest"("email", "createdAt");
