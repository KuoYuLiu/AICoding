import { getDb } from "@/lib/db";
import { bootstrapListsFromEnv, bootstrapRole } from "@/lib/auth/roles";
import type { Role } from "@/lib/generated/prisma/enums";
import { logAccount } from "./log";

/**
 * Creates the account on first Google sign-in, or finds the one an administrator imported. A name the
 * administrator typed is kept over the Google profile name.
 */
export async function recordSignIn(profile: { email: string; name: string | null; image: string | null }): Promise<string> {
  const email = profile.email.trim().toLowerCase();
  const now = new Date();
  const user = await getDb().user.upsert({
    where: { email },
    create: { email, name: profile.name, image: profile.image, lastSignInAt: now },
    update: { image: profile.image, lastSignInAt: now },
    select: { id: true, name: true },
  });
  if (!user.name && profile.name) await getDb().user.update({ where: { id: user.id }, data: { name: profile.name } });
  return user.id;
}

/** The account's role, lifted by ADMIN_EMAILS / TEACHER_EMAILS when they apply; null when the account is gone. */
export async function currentRole(userId: string): Promise<Role | null> {
  const db = getDb();
  const user = await db.user.findUnique({ where: { id: userId }, select: { email: true, role: true } });
  if (!user) return null;
  const role = await bootstrapRole(user.email, user.role, bootstrapListsFromEnv(), async () => (await db.user.count({ where: { role: "ADMIN" } })) > 0);
  if (role === user.role) return role;
  await db.$transaction(async (tx) => {
    await tx.user.update({ where: { id: userId }, data: { role } });
    await logAccount(tx, { actorEmail: "environment", targetEmail: user.email, action: "role_changed", detail: { from: user.role, to: role } });
  });
  return role;
}
