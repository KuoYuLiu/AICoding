import { auth } from "@/auth";
import { parseIntegrityReport } from "@/lib/attempts/integrity";
import { closeEndedAssignmentsAndGrade } from "@/lib/exam/close-ended";
import { recordIntegrity } from "@/lib/exam/repository";
import { checkSebRequest } from "@/lib/exam/seb-request";

// An exam whose time is up is graded by AI after the response.
export const maxDuration = 120;

/**
 * The solving screen reports what an integrity check found: the paste/copy blocks were switched off,
 * or the page is driven by an automated browser. Kept for the teacher; counts as a violation where
 * leaving the screen is limited.
 */
export async function POST(request: Request, context: RouteContext<"/api/attempts/[id]/integrity">) {
  const session = await auth();
  if (!session?.user?.id) return Response.json({ error: "請先登入" }, { status: 401 });
  const report = parseIntegrityReport(await request.json().catch(() => null));
  if (!report) return Response.json({ error: "資料格式錯誤" }, { status: 400 });
  const { id } = await context.params;
  const seb = await checkSebRequest(request, id);
  if (seb) return seb;
  await closeEndedAssignmentsAndGrade({ attemptId: id });
  const outcome = await recordIntegrity(id, session.user.id, report.kind, report.detail);
  if (!outcome.ok) {
    if (outcome.reason === "not_found") return Response.json({ error: "找不到這份作答" }, { status: 404 });
    return Response.json({ error: "這份作答已經結束", locked: true }, { status: 409 });
  }
  if (!outcome.counted) return Response.json({ recorded: true });
  return Response.json({ recorded: true, leaveCount: outcome.leaveCount, leaveLimit: outcome.leaveLimit, locked: outcome.locked });
}
