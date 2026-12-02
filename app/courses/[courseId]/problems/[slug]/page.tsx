import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { auth } from "@/auth";
import { ProblemScreen } from "@/components/workspace/problem-screen";
import { WorkspaceSkeleton } from "@/components/workspace/workspace-skeleton";
import { findStudentCourseProblem } from "@/lib/courses/problems";
import { formatTaipeiShort } from "@/lib/format/time";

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
  if (!found.ok && found.reason === "not_started") return <NotStarted title={found.assignmentTitle} startsAt={found.startsAt} />;
  if (!found.ok) notFound();
  return <ProblemScreen user={{ id: session.user.id, displayName: session.user.name ?? session.user.email, role: session.user.role }} slug={slug} course={{ id: courseId, name: found.courseName }} />;
}

function NotStarted({ title, startsAt }: { title: string; startsAt: Date }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-xl font-semibold">「{title}」還沒開始</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">開始時間是 {formatTaipeiShort(startsAt)}，到時候再回來作答。</p>
      <Link href="/" className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
        回到我的作業
      </Link>
    </main>
  );
}
