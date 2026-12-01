import { extractText, getDocumentProxy } from "unpdf";

export type PdfTextResult = { ok: true; text: string; pages: number } | { ok: false; error: string };

/** True when the bytes start with the PDF signature. */
export function looksLikePdf(bytes: Uint8Array): boolean {
  return bytes.length > 4 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
}

/**
 * Pulls the text out of a PDF so the teacher can review it before saving.
 * Scanned PDFs (images only) have no text; the teacher is told to paste the text instead.
 */
export async function pdfToText(bytes: Uint8Array): Promise<PdfTextResult> {
  if (!looksLikePdf(bytes)) return { ok: false, error: "這不是 PDF 檔" };
  try {
    const document = await getDocumentProxy(bytes);
    const { totalPages, text } = await extractText(document, { mergePages: false });
    const pages = text.map((page, index) => `--- 第 ${index + 1} 頁 ---\n${page.replace(/[ \t]+\n/g, "\n").trim()}`);
    const joined = pages.join("\n\n").trim();
    if (text.every((page) => page.trim() === "")) {
      return { ok: false, error: "這個 PDF 讀不到文字（可能是掃描檔），請改用貼上文字" };
    }
    return { ok: true, text: joined, pages: totalPages };
  } catch {
    return { ok: false, error: "無法讀取這個 PDF，檔案可能已加密或損壞" };
  }
}
