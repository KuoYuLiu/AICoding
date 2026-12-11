/**
 * Parses one built-in material file (config/materials/<language>/<concept>.md): a small header
 * between `---` lines (title, summary, links), then the note in Markdown. No dependencies, so the
 * build script and the tests read the files the same way.
 */
export interface MaterialLink {
  title: string;
  url: string;
}

export interface BuiltinMaterial {
  /** The knowledge point (config/concepts/<language>.json) the material teaches; also its id. */
  conceptId: string;
  title: string;
  /** One sentence for lists and the assistant prompt. */
  summary: string;
  /** The note shown to students, in Markdown. */
  content: string;
  /** Further reading, opened in a new tab. */
  links: MaterialLink[];
}

export function parseMaterialFile(conceptId: string, source: string): BuiltinMaterial {
  const text = source.replace(/\r\n?/g, "\n");
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!match) throw new Error(`${conceptId}: missing the --- header`);
  const [, header, body] = match;
  let title = "";
  let summary = "";
  const links: MaterialLink[] = [];
  let inLinks = false;
  for (const line of header.split("\n")) {
    if (!line.trim()) continue;
    const top = /^(title|summary|links):\s*(.*)$/.exec(line);
    if (top) {
      inLinks = top[1] === "links";
      if (top[1] === "title") title = top[2].trim();
      if (top[1] === "summary") summary = top[2].trim();
      continue;
    }
    const linkTitle = /^\s+-\s+title:\s*(.+)$/.exec(line);
    const linkUrl = /^\s+url:\s*(\S+)\s*$/.exec(line);
    if (inLinks && linkTitle) links.push({ title: linkTitle[1].trim(), url: "" });
    else if (inLinks && linkUrl && links.length > 0 && !links.at(-1)!.url) links.at(-1)!.url = linkUrl[1];
    else throw new Error(`${conceptId}: cannot read header line "${line}"`);
  }
  if (!title || !summary) throw new Error(`${conceptId}: title and summary are required`);
  for (const link of links) {
    if (!/^https:\/\/[^\s]+$/.test(link.url)) throw new Error(`${conceptId}: link "${link.title}" needs an https URL`);
  }
  return { conceptId, title, summary, content: body.trim(), links };
}
