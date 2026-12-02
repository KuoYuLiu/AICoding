-- A course's own AI assistant and grader prompts; NULL uses the defaults in prompts/.
ALTER TABLE "Course" ADD COLUMN "assistantPrompt" TEXT,
ADD COLUMN "graderPrompt" TEXT;
