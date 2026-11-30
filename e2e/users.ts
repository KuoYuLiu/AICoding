export const E2E_STUDENT = { id: "e2e-student", email: "e2e-student@example.test", name: "測試學生" } as const;
/** Not on the roster until roster.spec.ts binds it. */
export const E2E_NEW_STUDENT = { id: "e2e-new-student", email: "e2e-new-student@example.test", name: "新同學" } as const;
export const E2E_STUDENT_NUMBER = "E2E0001";
export const E2E_NEW_STUDENT_NUMBER = "E2E0002";
export const E2E_TEACHER = { id: "e2e-teacher", email: "e2e-teacher@example.test", name: "測試老師" } as const;
export const E2E_COURSE = { id: "e2e-course", name: "E2E 程式設計" } as const;
export const STUDENT_PROBLEM_URL = `/courses/${E2E_COURSE.id}/problems/sum-to-n`;
