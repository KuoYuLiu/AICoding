import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireStaff } from "@/lib/auth/teacher";
import { PageLoading } from "@/components/ui/loading-progress";

/**
 * Reviewing attempts lives in each course now (the course page's「審核作答」tab). Old links to this page
 * go to the course list, or straight to the course's review tab when they named a course.
 */
export default function TeacherPage({ searchParams }: PageProps<"/teacher">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <Forward searchParams={searchParams} />
    </Suspense>
  );
}

async function Forward({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<never> {
  await requireStaff();
  const course = (await searchParams).course;
  redirect(typeof course === "string" && /^[\w-]+$/.test(course) ? `/teacher/courses/${course}?tab=review` : "/teacher/courses");
}
