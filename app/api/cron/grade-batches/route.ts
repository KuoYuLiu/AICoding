import { collectGradeBatches } from "@/lib/ai/grade-batch";

// Reading a batch's results and saving the grades can take a moment.
export const maxDuration = 60;

/**
 * Collects finished AI grading batches on a schedule (vercel.json), so grades become AI_GRADED even when
 * no teacher opens the review pages. Vercel Cron sends `Authorization: Bearer $CRON_SECRET`.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const summary = await collectGradeBatches();
  return Response.json(summary);
}
