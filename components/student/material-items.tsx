import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { MaterialView } from "@/lib/courses/materials";

/**
 * A course's reference materials: links open in a new tab, notes expand in place.
 * Used beside a problem and on the student's course page (`size="large"`).
 */
export function MaterialItems({ materials, className = "", size = "compact" }: { materials: MaterialView[]; className?: string; size?: "compact" | "large" }) {
  const large = size === "large";
  const pad = large ? "px-4 py-3" : "px-3 py-2.5";
  return (
    <ul className={`space-y-2 ${className}`}>
      {materials.map((material) => (
        <li
          key={material.id}
          data-testid="material-item"
          className={`rounded-lg border border-zinc-200 dark:border-zinc-800 ${large ? "bg-white shadow-sm dark:bg-zinc-900" : ""}`}
        >
          {material.kind === "LINK" && material.url ? (
            <div className={pad}>
              {large && <KindLabel kind="LINK" />}
              <a
                href={material.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={`inline-flex items-center gap-1.5 font-medium text-indigo-700 underline-offset-2 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-300 ${large ? "text-base" : "text-sm"}`}
              >
                {material.title}
                <span aria-hidden>↗</span>
                <span className="sr-only">（在新分頁開啟）</span>
              </a>
              {material.content && <p className={`mt-1 whitespace-pre-wrap text-zinc-600 dark:text-zinc-400 ${large ? "text-sm leading-6" : "text-xs leading-5"}`}>{material.content}</p>}
            </div>
          ) : (
            <details className="group">
              <summary className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg font-medium outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${pad} ${large ? "text-base" : "text-sm"}`}>
                <span className="min-w-0">
                  {large && <KindLabel kind="TEXT" />}
                  <span className="block">{material.title}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {large && <span className="text-xs font-normal text-zinc-500 group-open:hidden">點開閱讀</span>}
                  <span aria-hidden className="text-zinc-400 transition group-open:rotate-90">›</span>
                </span>
              </summary>
              <article className={`prose prose-zinc max-w-none border-t border-zinc-200 dark:prose-invert dark:border-zinc-800 ${large ? "prose-sm px-4 py-4 sm:prose-base" : "prose-sm px-3 py-3"}`}>
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{material.content}</ReactMarkdown>
              </article>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}

function KindLabel({ kind }: { kind: "TEXT" | "LINK" }) {
  return <span className="mb-0.5 block text-xs font-normal text-zinc-500">{kind === "LINK" ? "影片／網頁連結" : "講義"}</span>;
}
