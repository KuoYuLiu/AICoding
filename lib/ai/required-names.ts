/** Words before a backticked name that make it something the student must write, not something to avoid or a given built-in. */
const NAMED = /(類別|函式|函數|結構|介面)\s*`([^`\n]+)`/g;
const NOT_REQUIRED = /內建|不要|不能|不可|不得|不用|不使用|禁止|同學/;

/** The name in a declaration as statements write it: `Dog`, `area()`, `int isPrime(int n)`, `class Stack(list)`, `struct Point { … };`. */
function declaredName(text: string): string | null {
  const head = text.split(/[({:;]/)[0].trim();
  return /([A-Za-z_]\w*)$/.exec(head.replace(/<.*$/, "").trim())?.[1] ?? null;
}

/**
 * Classes, functions and structs the statement tells the student to define, by name. A hint for the assistant
 * only: it finds the common 「定義類別 `Dog`」 wording, and the statement itself stays the authority.
 */
export function requiredNames(statement: string): { kind: string; name: string }[] {
  const found = new Map<string, { kind: string; name: string }>();
  for (const match of statement.matchAll(NAMED)) {
    const clause = statement.slice(0, match.index).split(/[，。；：、（）\n]/).at(-1) ?? "";
    const name = declaredName(match[2]);
    if (!name || NOT_REQUIRED.test(clause)) continue;
    if (!found.has(name)) found.set(name, { kind: match[1], name });
  }
  return [...found.values()];
}

/** The required names that do not appear in the code (comments count as absent only when the name is nowhere). */
export function missingRequiredNames(statement: string, code: string): { kind: string; name: string }[] {
  return requiredNames(statement).filter(({ name }) => !new RegExp(`\\b${name}\\b`).test(code));
}
