import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { isStaff } from "@/lib/auth/roles";
import { getViewer } from "@/lib/auth/viewer";
import { ProblemScreen } from "@/components/workspace/problem-screen";
import { WorkspaceSkeleton } from "@/components/workspace/workspace-skeleton";
import { getReviewAttempt } from "@/lib/self-study/reviews";

/** A self-study review problem the assistant gave the student while they worked on an assigned one. */
export default function PracticePage({ params }: PageProps<"/courses/[courseId]/practice/[attemptId]">) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <Practice params={params} />
    </Suspense>
  );
}

async function Practice({ params }: { params: Promise<{ courseId: string; attemptId: string }> }) {
  await connection();
  const viewer = await getViewer();
  if (!viewer) redirect("/");
  if (isStaff(viewer.role)) redirect("/teacher");
  const { courseId, attemptId } = await params;
  const review = await getReviewAttempt(attemptId, viewer.id);
  if (!review || review.courseId !== courseId) notFound();
  return (
    <ProblemScreen
      user={{ ...viewer, displayName: viewer.name ?? viewer.email }}
      slug={review.problemSlug}
      course={{ id: review.courseId, name: review.courseName }}
      review={review}
    />
  );
}
