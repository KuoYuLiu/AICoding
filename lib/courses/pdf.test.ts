import { describe, expect, it } from "vitest";
import { looksLikePdf, pdfToText } from "./pdf";

function makePdf(text: string): Uint8Array {
  const stream = `BT /F1 18 Tf 20 100 Td (${text}) Tj ET`;
  const pdf = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 144]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length ${stream.length}>>stream
${stream}
endstream endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`;
  return new TextEncoder().encode(pdf);
}

describe("pdfToText", () => {
  it("returns the text page by page", async () => {
    expect(await pdfToText(makePdf("for i in range"))).toEqual({ ok: true, text: "--- 第 1 頁 ---\nfor i in range", pages: 1 });
  });

  it("tells the teacher when a PDF has no text", async () => {
    expect(await pdfToText(makePdf(""))).toMatchObject({ ok: false, error: expect.stringContaining("掃描檔") });
  });

  it("rejects files that are not PDFs or are broken", async () => {
    expect(looksLikePdf(new TextEncoder().encode("hello"))).toBe(false);
    expect(await pdfToText(new TextEncoder().encode("hello"))).toEqual({ ok: false, error: "這不是 PDF 檔" });
    expect(await pdfToText(new TextEncoder().encode("%PDF-1.4 broken"))).toMatchObject({ ok: false });
  });
});
