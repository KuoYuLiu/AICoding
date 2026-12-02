import { teacherFromRequest } from "@/lib/auth/teacher-api";
import { readDomjudgeZip, ZIP_LIMITS } from "@/lib/problems/domjudge-zip";

/**
 * Reads an uploaded DOMjudge problem package (.zip) and returns a draft for the problem form.
 * Nothing is saved and the file is not stored: the teacher reviews the draft and saves it as usual.
 */
export async function POST(request: Request) {
  const check = await teacherFromRequest();
  if (!check.ok) return check.response;

  const tooLarge = () => Response.json({ error: `壓縮檔最大 ${ZIP_LIMITS.zipBytes / 1024 / 1024} MB` }, { status: 413 });
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > ZIP_LIMITS.zipBytes + 64 * 1024) return tooLarge();
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "請選擇 zip 檔" }, { status: 400 });
  if (file.size > ZIP_LIMITS.zipBytes) return tooLarge();

  const result = await readDomjudgeZip(new Uint8Array(await file.arrayBuffer()), file.name);
  return result.ok ? Response.json({ draft: result.draft, notes: result.notes }) : Response.json({ error: result.error }, { status: 400 });
}
