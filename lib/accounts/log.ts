import type { Prisma } from "@/lib/generated/prisma/client";

type LogClient = Pick<Prisma.TransactionClient, "accountLog">;

/** Account changes go to an append-only log: imported, role_changed, ta_added, ta_removed. */
export async function logAccount(
  client: LogClient,
  entry: { actorEmail: string; targetEmail: string; action: "imported" | "role_changed" | "ta_added" | "ta_removed"; detail?: Prisma.InputJsonValue },
): Promise<void> {
  await client.accountLog.create({ data: { actorEmail: entry.actorEmail, targetEmail: entry.targetEmail, action: entry.action, detailJson: entry.detail } });
}
