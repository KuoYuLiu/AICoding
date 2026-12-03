import type { Concept } from "@/lib/concepts/catalog";
import { MASTERY_LABELS, type MasteryLevel } from "@/lib/concepts/mastery";
import { LEVEL_CELL, LEVEL_NODE } from "./levels";

export interface MapNode {
  level: MasteryLevel;
  /** Second line, e.g. 「75% · 2 人需加強」. */
  detail: string;
  /** Hover text. */
  hint?: string;
}

const NODE_W = 156;
const NODE_H = 50;
const COL_GAP = 44;
const ROW_GAP = 14;
const PAD = 8;

/**
 * The learning map: every concept in the language's catalog, laid out in columns by prerequisite depth
 * (basic on the left), with arrows from each prerequisite. Concepts the course has not covered are dashed.
 */
export function ConceptMap({ catalog, depths, covered, nodes, label }: { catalog: Concept[]; depths: Map<string, number>; covered: Set<string>; nodes: Map<string, MapNode>; label: string }) {
  const columns: Concept[][] = [];
  for (const concept of catalog) {
    const depth = depths.get(concept.id) ?? 0;
    (columns[depth] ??= []).push(concept);
  }
  const position = new Map<string, { x: number; y: number }>();
  columns.forEach((column, col) => column.forEach((concept, row) => position.set(concept.id, { x: PAD + col * (NODE_W + COL_GAP), y: PAD + row * (NODE_H + ROW_GAP) })));
  const width = PAD * 2 + columns.length * NODE_W + (columns.length - 1) * COL_GAP;
  const height = PAD * 2 + Math.max(...columns.map((column) => column.length)) * (NODE_H + ROW_GAP) - ROW_GAP;

  return (
    <div className="space-y-3">
      <p className="text-xs text-zinc-500 sm:hidden">左右滑動可看完整地圖。</p>
      <div className="overflow-x-auto">
        <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} width={width} height={height} className="max-w-none" data-testid="concept-map">
          <defs>
            <marker id="concept-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M0,0 L8,4 L0,8 z" className="fill-zinc-300 dark:fill-zinc-600" />
            </marker>
          </defs>
          {catalog.flatMap((concept) =>
            concept.prerequisites.map((id) => {
              const from = position.get(id);
              const to = position.get(concept.id);
              if (!from || !to) return null;
              const x1 = from.x + NODE_W;
              const y1 = from.y + NODE_H / 2;
              const x2 = to.x - 2;
              const y2 = to.y + NODE_H / 2;
              const mid = (x1 + x2) / 2;
              return (
                <path
                  key={`${id}-${concept.id}`}
                  d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`}
                  fill="none"
                  strokeWidth={1.5}
                  className="stroke-zinc-300 dark:stroke-zinc-600"
                  markerEnd="url(#concept-arrow)"
                />
              );
            }),
          )}
          {catalog.map((concept) => {
            const at = position.get(concept.id);
            if (!at) return null;
            const isCovered = covered.has(concept.id);
            const node = nodes.get(concept.id);
            const level = isCovered && node ? node.level : "UNPRACTICED";
            const style = LEVEL_NODE[level];
            const detail = isCovered ? (node?.detail ?? MASTERY_LABELS[level]) : "本課程尚未涵蓋";
            return (
              <g key={concept.id} data-testid={`map-node-${concept.id}`} data-level={isCovered ? level : "NOT_COVERED"} opacity={isCovered ? 1 : 0.6}>
                <title>{`${concept.name}：${concept.description}${node?.hint ? `\n${node.hint}` : ""}`}</title>
                <rect x={at.x} y={at.y} width={NODE_W} height={NODE_H} rx={8} strokeWidth={1.5} strokeDasharray={isCovered ? undefined : "4 3"} className={style.box} />
                <text x={at.x + 10} y={at.y + 20} fontSize={13} fontWeight={600} className={style.title}>
                  {concept.name}
                </text>
                <text x={at.x + 10} y={at.y + 38} fontSize={11} className={style.sub}>
                  {detail}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <MasteryLegend />
    </div>
  );
}

export function MasteryLegend() {
  const levels: MasteryLevel[] = ["NEEDS_WORK", "DEVELOPING", "MASTERED", "UNPRACTICED"];
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400" aria-label="圖例">
      {levels.map((level) => (
        <li key={level} className="flex items-center gap-1.5">
          <span aria-hidden className={`inline-block h-3 w-5 rounded ${LEVEL_CELL[level]}`} />
          {MASTERY_LABELS[level]}
        </li>
      ))}
      <li className="text-zinc-500">箭頭：先學左邊的觀念，再學右邊的</li>
    </ul>
  );
}

export function LevelBadge({ level, children }: { level: MasteryLevel; children?: React.ReactNode }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium ${LEVEL_CELL[level]}`}>{children ?? MASTERY_LABELS[level]}</span>;
}

