/**
 * Self-study: before guiding the student through the problem, the assistant lists the problem's key
 * points (what to know, never code) and checks them one by one. The list is stored on the attempt;
 * the model may only tick points off, never rewrite or untick them.
 */

export interface KeyPoint {
  text: string;
  passed: boolean;
}

/** Points in one list. */
export const MIN_KEY_POINTS = 2;
export const MAX_KEY_POINTS = 4;
/** Longest point kept, in characters. */
export const MAX_KEY_POINT_CHARS = 40;

/** The stored list, or null when it is missing or not a list of points. */
export function parseKeyPoints(stored: unknown): KeyPoint[] | null {
  if (!Array.isArray(stored) || stored.length === 0) return null;
  const points: KeyPoint[] = [];
  for (const item of stored) {
    if (!item || typeof item !== "object") return null;
    const { text, passed } = item as { text?: unknown; passed?: unknown };
    if (typeof text !== "string" || !text.trim()) return null;
    points.push({ text: text.trim(), passed: passed === true });
  }
  return points;
}

/** The model's keyPoints field, cleaned: { point, passed } items with a usable point. */
function proposedItems(proposed: unknown): { point: string; passed: boolean }[] {
  if (!Array.isArray(proposed)) return [];
  return proposed.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const { point, passed } = item as { point?: unknown; passed?: unknown };
    if (typeof point !== "string") return [];
    const text = point.replace(/\s+/g, " ").trim();
    return text ? [{ point: text, passed: passed === true }] : [];
  });
}

/**
 * The list after this turn. With no list yet, the model's list is taken when it has 2–4 points
 * (cut to 4, each cut to 40 characters). Once there is a list, only its ticks change: a point
 * ticked by the model (by position) becomes passed, and a passed point stays passed.
 */
export function mergeKeyPoints(current: KeyPoint[] | null, proposed: unknown): KeyPoint[] | null {
  const items = proposedItems(proposed);
  if (!current) {
    if (items.length < MIN_KEY_POINTS) return null;
    return items.slice(0, MAX_KEY_POINTS).map((item) => ({
      text: [...item.point].slice(0, MAX_KEY_POINT_CHARS).join(""),
      passed: item.passed,
    }));
  }
  return current.map((point, index) => ({ text: point.text, passed: point.passed || items[index]?.passed === true }));
}

export function keyPointsDone(points: KeyPoint[] | null): boolean {
  return points !== null && points.every((point) => point.passed);
}

/**
 * The status message's part on the check. `testsPassed`: every hidden test passed, so the check no
 * longer matters.
 */
export function formatKeyPointStatus(points: KeyPoint[] | null, testsPassed = false): string {
  if (testsPassed) return "解題重點檢核：學生已通過所有測資，不再檢核。";
  if (!points) {
    return `解題重點檢核：還沒整理。這一輪先依自學模式第 0 條整理本題的解題重點（${MIN_KEY_POINTS} 到 ${MAX_KEY_POINTS} 點）寫進 keyPoints，並問第一個重點的檢核問題；還不要開始引導解題。`;
  }
  const list = points.map((point, index) => `${index + 1}. ${point.passed ? "［已確認］" : "［待確認］"}${point.text}`).join("\n");
  if (keyPointsDone(points)) {
    return `解題重點檢核：已完成，學生每個重點都會了。\n${list}\n現在照引導流程帶學生解題，不再重新檢核；keyPoints 照同樣順序回傳即可。`;
  }
  const next = points.findIndex((point) => !point.passed) + 1;
  return `解題重點檢核：進行中，還沒開始引導解題。\n${list}\n這一輪檢核第 ${next} 點（一次只問一點）。keyPoints 照同樣順序回傳這 ${points.length} 點，學生這一輪確認會了的點 passed 設為 true。`;
}
