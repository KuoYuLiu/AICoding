import { courseFromRequest } from "@/lib/auth/teacher-api";
import { MATERIAL_LIMITS } from "@/lib/courses/materials";
import { pdfToText } from "@/lib/courses/pdf";

/**
 * Returns the text of an uploaded PDF. Nothing is saved: the teacher reviews the text in the form
 * and saves it as a note. The file itself is never stored.
 */
export async function POST(request: Request, context: RouteContext<"/api/teacher/courses/[id]/materials/extract">) {
  const { id } = await context.params;
  const check = await courseFromRequest(id, "manage");
  if (!check.ok) return check.response;

  const tooLarge = () => Response.json({ error: `PDF 最大 ${MATERIAL_LIMITS.pdfBytes / 1024 / 1024} MB` }, { status: 413 });
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MATERIAL_LIMITS.pdfBytes + 64 * 1024) return tooLarge();
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "請選擇 PDF 檔" }, { status: 400 });
  if (file.size > MATERIAL_LIMITS.pdfBytes) return tooLarge();

  const result = await pdfToText(new Uint8Array(await file.arrayBuffer()));
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 });
  const truncated = result.text.length > MATERIAL_LIMITS.textChars;
  return Response.json({ text: truncated ? result.text.slice(0, MATERIAL_LIMITS.textChars) : result.text, pages: result.pages, truncated });
}
