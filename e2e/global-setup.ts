import { assignSumToN, withDb } from "./db";
import { E2E_COURSE, E2E_NEW_STUDENT, E2E_STUDENT, E2E_STUDENT_NUMBER, E2E_TEACHER } from "./users";

/**
 * A known student with no attempts (so every run starts from a blank editor) who is already bound to
 * the e2e teacher's course, a second student who is not, and a known teacher. The course has sum-to-n assigned.
 */
export default async function globalSetup() {
  await withDb(async (db) => {
    const { rowCount } = await db.query(`SELECT 1 FROM "Problem" WHERE slug = 'sum-to-n'`);
    if (!rowCount) throw new Error("Problem sum-to-n is missing: run `npm run seed` first");
    await db.query(
      `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now())
       ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name, role = 'STUDENT'`,
      [E2E_STUDENT.id, E2E_STUDENT.email, E2E_STUDENT.name],
    );
    await db.query(
      `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'TEACHER', now())
       ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name, role = 'TEACHER'`,
      [E2E_TEACHER.id, E2E_TEACHER.email, E2E_TEACHER.name],
    );
    await db.query(
      `INSERT INTO "User" (id, email, name, role, "updatedAt") VALUES ($1, $2, $3, 'STUDENT', now())
       ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name, role = 'STUDENT'`,
      [E2E_NEW_STUDENT.id, E2E_NEW_STUDENT.email, E2E_NEW_STUDENT.name],
    );
    // Courses the e2e teacher opened in earlier runs go away with their rosters; then one course
    // where the e2e student is already bound.
    await db.query(`DELETE FROM "RosterEntry" WHERE "userId" IN ($1, $2)`, [E2E_STUDENT.id, E2E_NEW_STUDENT.id]);
    // The new student has not taken the placement test (roster.spec.ts meets it after joining); the known
    // student skipped it, so other tests see the home page without the invitation.
    await db.query(`DELETE FROM "PlacementTest" WHERE "userId" IN ($1, $2)`, [E2E_STUDENT.id, E2E_NEW_STUDENT.id]);
    await db.query(
      `INSERT INTO "PlacementTest" (id, "userId", "languageId", status, level, "finishedAt", "updatedAt") VALUES ('e2e-student-placement', $1, 'python-3', 'SKIPPED', 'BEGINNER', now(), now())`,
      [E2E_STUDENT.id],
    );
    // Attempts keep a course from being deleted, so clear the ones in these courses first.
    await db.query(`DELETE FROM "Attempt" WHERE "courseId" IN (SELECT id FROM "Course" WHERE "ownerId" IN ($1, $2))`, [E2E_TEACHER.id, E2E_NEW_STUDENT.id]);
    await db.query(`DELETE FROM "Course" WHERE "ownerId" IN ($1, $2)`, [E2E_TEACHER.id, E2E_NEW_STUDENT.id]);
    await db.query(
      `INSERT INTO "Course" (id, name, term, "languageId", "ownerId", "updatedAt") VALUES ($1, $2, '115-1', 'python-3', $3, now())`,
      [E2E_COURSE.id, E2E_COURSE.name, E2E_TEACHER.id],
    );
    await assignSumToN(db, E2E_COURSE.id);
    await db.query(
      `INSERT INTO "RosterEntry" (id, "courseId", "studentNumber", name, "userId", "boundAt", "updatedAt") VALUES ('e2e-roster-1', $1, $2, $3, $4, now(), now())`,
      [E2E_COURSE.id, E2E_STUDENT_NUMBER, E2E_STUDENT.name, E2E_STUDENT.id],
    );
    await db.query(`DELETE FROM "RosterLog" WHERE "actorEmail" = $1`, [E2E_NEW_STUDENT.email]);
    await db.query(`DELETE FROM "Attempt" WHERE "userId" IN ($1, $2)`, [E2E_STUDENT.id, E2E_NEW_STUDENT.id]);
  });
}
