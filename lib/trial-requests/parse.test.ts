import { describe, expect, it } from "vitest";
import { MESSAGE_LIMIT, parseTrialRequest, platformLabel, studentCountLabel } from "./parse";

const valid = {
  school: " 測試大學 ",
  department: "資訊系",
  contactName: "王老師",
  jobTitle: "",
  email: "Teacher@Example.edu.tw",
  platform: "coding",
  studentCount: "50to200",
  message: "大一程式設計",
  website: "",
};

describe("parseTrialRequest", () => {
  it("accepts a filled form, trims text, lower-cases the email and drops empty optional fields", () => {
    expect(parseTrialRequest(valid)).toEqual({
      ok: true,
      value: {
        school: "測試大學",
        department: "資訊系",
        contactName: "王老師",
        jobTitle: null,
        email: "teacher@example.edu.tw",
        platform: "coding",
        studentCount: "50to200",
        message: "大一程式設計",
      },
    });
  });

  it("asks for the required fields", () => {
    expect(parseTrialRequest({ ...valid, school: " " })).toEqual({ ok: false, error: "請填寫學校名稱" });
    expect(parseTrialRequest({ ...valid, contactName: undefined })).toEqual({ ok: false, error: "請填寫聯絡人姓名" });
    expect(parseTrialRequest({ ...valid, email: "not-an-email" })).toEqual({ ok: false, error: "請填寫正確的 Email" });
    expect(parseTrialRequest({ ...valid, platform: "math" })).toEqual({ ok: false, error: "請選擇想使用的平台" });
    expect(parseTrialRequest({ ...valid, studentCount: 30 })).toEqual({ ok: false, error: "請選擇預計學生人數" });
  });

  it("refuses text that is too long", () => {
    expect(parseTrialRequest({ ...valid, school: "大".repeat(101) }).ok).toBe(false);
    expect(parseTrialRequest({ ...valid, message: "字".repeat(MESSAGE_LIMIT + 1) }).ok).toBe(false);
  });

  it("treats a filled hidden field as spam, and anything that is not an object as an error", () => {
    expect(parseTrialRequest({ ...valid, website: "http://spam" })).toEqual({ ok: "spam" });
    expect(parseTrialRequest(null)).toEqual({ ok: false, error: "資料格式錯誤" });
  });

  it("labels the options in Chinese", () => {
    expect(platformLabel("think")).toBe("思辨問思");
    expect(platformLabel("nihongo")).toBe("日語問思");
    expect(platformLabel("both")).toBe("程式問思與邏輯問思");
    expect(studentCountLabel("over200")).toBe("200 人以上");
    expect(platformLabel("unknown")).toBe("unknown");
  });
});
