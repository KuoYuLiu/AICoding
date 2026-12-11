import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { headers } from "next/headers";
import { connection } from "next/server";
import { SebRequired } from "@/components/workspace/seb-required";
import { isSebUserAgent, REQUEST_URL_HEADER, SEB_HASH_HEADER, verifySebRequest } from "@/lib/exam/seb";
import { sebRequirement } from "@/lib/exam/seb-request";
import { Suspense } from "react";
import { isStaff } from "@/lib/auth/roles";
import { getViewer } from "@/lib/auth/viewer";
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
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  const { courseId, slug } = await params;
  // Teachers and assistants preview problems outside courses.
  if (isStaff(viewer.role)) redirect(`/problems/${slug}`);

  const found = await findStudentCourseProblem(viewer.id, courseId, slug);
  if (!found.ok && found.reason === "not_started") return <NotStarted courseId={courseId} title={found.assignmentTitle} startsAt={found.startsAt} />;
  if (!found.ok && found.reason === "ended") return <Ended courseId={courseId} title={found.assignmentTitle} endsAt={found.endsAt} />;
  if (!found.ok) notFound();

  // An exam that allows only Safe Exam Browser: other browsers see why and how instead of the problem.
  // After the end only looking is left, which needs no exam browser.
  const seb = found.ended ? null : await sebRequirement(courseId, found.problemId);
  let sebChecked = false;
  if (seb) {
    const list = await headers();
    const userAgent = list.get("user-agent");
    if (!verifySebRequest({ url: list.get(REQUEST_URL_HEADER), hash: list.get(SEB_HASH_HEADER), userAgent, configKey: seb.configKey })) {
      return <SebRequired inSeb={isSebUserAgent(userAgent)} title={found.assignmentTitle} courseId={courseId} />;
    }
    sebChecked = seb.configKey !== null;
  }
  return <ProblemScreen user={{ ...viewer, displayName: viewer.name ?? viewer.email }} slug={slug} course={{ id: courseId, name: found.courseName }} sebChecked={sebChecked} />;
}

function NotStarted({ courseId, title, startsAt }: { courseId: string; title: string; startsAt: Date }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-xl font-semibold">「{title}」還沒開始</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">開始時間是 {formatTaipeiShort(startsAt)}，到時候再回來作答。</p>
      <Link href={`/courses/${courseId}`} className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
        回到課程
      </Link>
    </main>
  );
}

function Ended({ courseId, title, endsAt }: { courseId: string; title: string; endsAt: Date }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
      <h1 className="text-xl font-semibold">「{title}」已經截止</h1>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">截止時間是 {formatTaipeiShort(endsAt)}，已經不能作答。如有特殊狀況請找老師。</p>
      <Link href={`/courses/${courseId}`} className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
        回到課程
      </Link>
    </main>
  );
}
