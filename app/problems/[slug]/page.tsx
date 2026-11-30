import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { auth } from "@/auth";
import { ProblemScreen } from "@/components/workspace/problem-screen";
import { WorkspaceSkeleton } from "@/components/workspace/workspace-skeleton";

/** A teacher's preview of a problem, outside any course. Students solve problems inside their courses. */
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
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "TEACHER") redirect("/");
  const { slug } = await params;
  return <ProblemScreen user={{ id: session.user.id, displayName: session.user.name ?? session.user.email, role: session.user.role }} slug={slug} course={null} />;
}
