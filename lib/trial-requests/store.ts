import { getDb } from "@/lib/db";
import { DAILY_LIMIT_PER_EMAIL, type TrialRequestInput } from "./parse";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Saves a request unless the same email already sent the daily limit. */
export async function saveTrialRequest(input: TrialRequestInput, now = new Date()): Promise<"saved" | "limited"> {
  const db = getDb();
  const recent = await db.trialRequest.count({
    where: { email: input.email, createdAt: { gte: new Date(now.getTime() - DAY_MS) } },
  });
  if (recent >= DAILY_LIMIT_PER_EMAIL) return "limited";
  await db.trialRequest.create({ data: input });
  return "saved";
}

export async function listTrialRequests(take = 200) {
  return getDb().trialRequest.findMany({ orderBy: { createdAt: "desc" }, take });
}
