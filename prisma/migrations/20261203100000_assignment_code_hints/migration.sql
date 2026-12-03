-- Editor suggestions per assignment: on for homework, off for exams that already exist.
ALTER TABLE "Assignment" ADD COLUMN "codeHints" BOOLEAN NOT NULL DEFAULT true;
UPDATE "Assignment" SET "codeHints" = false WHERE "mode" = 'EXAM';
