import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { isStaff } from "@/lib/auth/roles";
import { getViewer } from "@/lib/auth/viewer";
import { ProblemScreen } from "@/components/workspace/problem-screen";
import { WorkspaceSkeleton } from "@/components/workspace/workspace-skeleton";

/** A teacher's (or assistant's) preview of a problem, outside any course. Students solve problems inside their courses. */
export default function ProblemPreviewPage({ params }: PageProps<"/problems/[slug]">) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <Preview params={params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: Promise<{ slug: string }> }) {
  // Auth.js generates random tokens; mark this subtree as request-time before calling it.
  await connection();
  const viewer = await getViewer();
  if (!viewer || !isStaff(viewer.role)) redirect("/");
  const { slug } = await params;
  return <ProblemScreen user={{ ...viewer, displayName: viewer.name ?? viewer.email }} slug={slug} course={null} />;
}
