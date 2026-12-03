import { cookies } from "next/headers";
import { auth } from "@/auth";
import type { Role } from "@/lib/generated/prisma/enums";
import { effectiveRole, VIEW_AS_COOKIE, type ViewAsRole } from "./view-as";

export interface Viewer {
  id: string;
  email: string;
  name: string | null;
  /** The role pages and APIs act on (the switched role while an administrator views as another role). */
  role: Role;
  /** The account's own role. */
  actualRole: Role;
  viewingAs: ViewAsRole | null;
}

/** The signed-in user with the role switch applied, or null when signed out. */
export async function getViewer(): Promise<Viewer | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  const actualRole = session.user.role;
  const { role, viewingAs } = effectiveRole(actualRole, actualRole === "ADMIN" ? (await cookies()).get(VIEW_AS_COOKIE)?.value : undefined);
  return { id: session.user.id, email: session.user.email, name: session.user.name ?? null, role, actualRole, viewingAs };
}
