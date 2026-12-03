import { redirect } from "next/navigation";
import { connection } from "next/server";
import { canTeach, isStaff } from "./roles";
import { homeFor } from "./view-as";
import { getViewer, type Viewer } from "./viewer";

async function viewerOrHome(): Promise<Viewer> {
  // Auth.js generates random tokens; mark the subtree as request-time first.
  await connection();
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  return viewer;
}

/** Pages for administrators, teachers and assistants; students go home. */
export async function requireStaff(): Promise<Viewer> {
  const viewer = await viewerOrHome();
  if (!isStaff(viewer.role)) redirect("/");
  return viewer;
}

/** Pages for administrators and teachers (opening courses, the problem bank, usage); assistants go to grading. */
export async function requireTeacher(): Promise<Viewer> {
  const viewer = await viewerOrHome();
  if (!canTeach(viewer.role)) redirect(homeFor(viewer.role));
  return viewer;
}

/** The accounts page: administrators only (not while viewing as another role). */
export async function requireAdmin(): Promise<Viewer> {
  const viewer = await viewerOrHome();
  if (viewer.role !== "ADMIN") redirect(homeFor(viewer.role));
  return viewer;
}
