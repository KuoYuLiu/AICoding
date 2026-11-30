import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { auth } from "@/auth";
import { ProblemScreen } from "@/components/workspace/problem-screen";
import { WorkspaceSkeleton } from "@/components/workspace/workspace-skeleton";
import { findStudentCourseProblem } from "@/lib/courses/problems";

/** A student solves a problem assigned to one of their courses. */
export default function CourseProblemPage({ params }: PageProps<"/courses/[courseId]/problems/[slug]">) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <CourseProblem params={params} />
    </Suspense>
  );
}

async function CourseProblem({ params }: { params: Promise<{ courseId: string; slug: string }> }) {
  // Auth.js generates random tokens; mark this subtree as request-time before calling it.
  await connection();
  const session = await auth();
  if (!session?.user?.id) redirect("/");
  const { courseId, slug } = await params;
  // Teachers preview problems outside courses.
  if (session.user.role === "TEACHER") redirect(`/problems/${slug}`);

  const found = await findStudentCourseProblem(session.user.id, courseId, slug);
  if (!found) notFound();
  return <ProblemScreen user={{ id: session.user.id, displayName: session.user.name ?? session.user.email, role: session.user.role }} slug={slug} course={{ id: courseId, name: found.courseName }} />;
}
