import { readFileSync } from "node:fs";

/**
 * Reads a UTF-8 text file with Unix line endings. Git for Windows may check files out with CRLF,
 * which would break prompt parsing and make test data differ from the student's output.
 */
export function readTextFile(filePath: string): string {
  return normalizeLineEndings(readFileSync(filePath, "utf8"));
}

export function normalizeLineEndings(text: string): string {
  return text.replace(/\r\n?/g, "\n");
}
