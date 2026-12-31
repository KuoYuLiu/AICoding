import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { HTML_LANG, MATERIAL_TEXT, type ShownMaterial } from "@/lib/materials/localized";

/**
 * Platform reference materials (預設教材): each note expands in place, with its official links below.
 * The labels follow the language each note is written in (Chinese unless it was localized).
 * `externalLinks` false (a guarded attempt, where leaving the page counts): the links are listed as
 * text to read later instead of opening a new tab.
 */
export function BuiltinMaterialItems({
  materials,
  className = "",
  size = "compact",
  externalLinks = true,
}: {
  materials: ShownMaterial[];
  className?: string;
  size?: "compact" | "large";
  externalLinks?: boolean;
}) {
  const large = size === "large";
  const pad = large ? "px-4 py-3" : "px-3 py-2.5";
  return (
    <ul className={`space-y-2 ${className}`}>
      {materials.map((material) => (
        <li
          key={material.conceptId}
          data-testid="builtin-material"
          data-concept={material.conceptId}
          lang={HTML_LANG[material.language ?? "zh"]}
          className={`rounded-lg border border-zinc-200 dark:border-zinc-800 ${large ? "bg-white shadow-sm dark:bg-zinc-900" : ""}`}
        >
          <details className="group">
            <summary className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 ${pad}`}>
              <span className="min-w-0">
                <span className={`block font-medium ${large ? "text-base" : "text-sm"}`}>{material.title}</span>
                <span className="mt-0.5 block text-xs leading-5 text-zinc-500 dark:text-zinc-400">{material.summary}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <span className="text-xs text-zinc-500 group-open:hidden">{MATERIAL_TEXT[material.language ?? "zh"].open}</span>
                <span aria-hidden className="text-zinc-400 transition group-open:rotate-90">
                  ›
                </span>
              </span>
            </summary>
            <div className={`border-t border-zinc-200 dark:border-zinc-800 ${large ? "px-4 py-4" : "px-3 py-3"}`}>
              <MaterialNote material={material} externalLinks={externalLinks} large={large} />
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}

/** One material's note and links; also shown in the dialog the assistant's link opens. */
export function MaterialNote({ material, externalLinks = true, large = false }: { material: ShownMaterial; externalLinks?: boolean; large?: boolean }) {
  const text = MATERIAL_TEXT[material.language ?? "zh"];
  return (
    <>
      <article className={`prose prose-zinc max-w-none dark:prose-invert prose-h2:mt-5 prose-h2:mb-2 prose-h2:text-base prose-table:text-sm prose-code:before:content-none prose-code:after:content-none ${large ? "prose-sm sm:prose-base" : "prose-sm"}`}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{material.content}</ReactMarkdown>
      </article>
      {material.links.length > 0 && (
        <section className="mt-4 rounded-lg bg-zinc-50 px-3 py-2.5 dark:bg-zinc-800/60">
          <h3 className="text-xs font-semibold text-zinc-600 dark:text-zinc-300">{text.further}</h3>
          {!externalLinks && <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">{text.readLater}</p>}
          <ul className="mt-1.5 space-y-1 text-sm">
            {material.links.map((link) => (
              <li key={link.url}>
                {externalLinks ? (
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="inline-flex items-center gap-1 text-indigo-700 underline-offset-2 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-indigo-300"
                  >
                    {link.title}
                    <span aria-hidden>↗</span>
                    <span className="sr-only">{text.newTab}</span>
                  </a>
                ) : (
                  <span className="text-zinc-700 dark:text-zinc-300">{link.title}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
