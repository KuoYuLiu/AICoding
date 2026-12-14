/** Column order of the course import (lib/courses/import-parse.ts); kept apart so the page does not load the language configs. */
export const COURSE_IMPORT_HEADER = ["課程名稱", "學期", "程式語言", "授課教師Gmail", "教師姓名", "助教Gmail", "自學模式"] as const;

/** The template the import section offers for download (opened in Excel, so it gets a BOM there). */
export const COURSE_IMPORT_TEMPLATE = [
  COURSE_IMPORT_HEADER.join(","),
  "程式設計（一）甲班,115-1,Python,wang.teacher@gmail.com,王小明,chen.ta@gmail.com,否",
  "程式設計（一）乙班,115-1,Python,lin.teacher@gmail.com,林美華,\"chen.ta@gmail.com;huang.ta@gmail.com\",是",
  "資料結構,115-1,C++,wang.teacher@gmail.com,王小明,,否",
].join("\n");
