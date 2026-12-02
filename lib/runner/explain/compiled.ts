import type { ErrorExplanation } from "./types";

type Explanation = Omit<ErrorExplanation, "line">;

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The first line in the student's file that the compiler reports an error on. */
function firstErrorLine(stderr: string, fileName: string): number | null {
  // gcc/g++: "main.c:3:5: error: ..."; javac: "Main.java:3: error: ..."
  const match = new RegExp(`${escape(fileName)}:(\\d+)(?::\\d+)?: (?:fatal )?error`).exec(stderr);
  return match ? Number(match[1]) : null;
}

const COMPILE: Explanation = {
  title: "編譯錯誤",
  detail: "程式還沒開始執行，編譯器就看不懂某些寫法。看看下方錯誤訊息第一個 error 指的那一行，檢查分號、括號、拼字和型別。",
};

const C_RUNTIME: { pattern: RegExp; explanation: Explanation }[] = [
  { pattern: /Segmentation fault|SIGSEGV|core dumped/i, explanation: { title: "記憶體存取錯誤", detail: "程式存取了不該存取的記憶體，常見原因是陣列索引超出範圍、指標沒有指向有效的位置，或 scanf 忘了加 &。" } },
  { pattern: /Floating point exception|SIGFPE/i, explanation: { title: "除以零", detail: "程式做了整數除以 0（或對 0 取餘數）的運算。想想看什麼情況下除數會變成 0。" } },
  { pattern: /std::out_of_range/, explanation: { title: "索引超出範圍", detail: "用 at() 取了不存在的位置。記得索引從 0 開始，最後一個是長度減 1。" } },
  { pattern: /std::bad_alloc/, explanation: { title: "記憶體不足", detail: "程式要求了太多記憶體，例如建立了非常大的陣列或 vector。" } },
];

const JAVA_EXCEPTIONS: Record<string, Explanation> = {
  ArithmeticException: { title: "除以零", detail: "程式做了整數除以 0 的運算。想想看什麼情況下除數會變成 0。" },
  ArrayIndexOutOfBoundsException: { title: "索引超出範圍", detail: "用了不存在的位置去取陣列元素。記得索引從 0 開始，最後一個是長度減 1。" },
  StringIndexOutOfBoundsException: { title: "索引超出範圍", detail: "用了不存在的位置去取字串的字元。記得索引從 0 開始，最後一個是長度減 1。" },
  IndexOutOfBoundsException: { title: "索引超出範圍", detail: "用了不存在的位置去取清單的元素。記得索引從 0 開始，最後一個是長度減 1。" },
  NullPointerException: { title: "使用了空的物件", detail: "某個變數是 null（還沒有指向物件）就被拿來用。檢查它在使用之前有沒有被建立或指定。" },
  NumberFormatException: { title: "數字格式錯誤", detail: "要把文字轉成數字，但內容不是數字，例如 Integer.parseInt 讀到空白或文字。" },
  InputMismatchException: { title: "輸入格式不符", detail: "Scanner 讀到的資料型別和你要讀的不一樣，例如用 nextInt() 讀到文字。對照題目的輸入格式。" },
  NoSuchElementException: { title: "讀不到更多輸入", detail: "程式要讀的資料比輸入的還多。對照題目的輸入格式，看看要讀幾個值。" },
  StackOverflowError: { title: "遞迴太深", detail: "函式一直呼叫自己停不下來。檢查遞迴有沒有正確的結束條件。" },
  OutOfMemoryError: { title: "記憶體不足", detail: "程式用了太多記憶體，例如建立了非常大的陣列。" },
};

const FALLBACK: Explanation = { title: "執行時發生錯誤", detail: "程式在執行途中停止了。看看下方的原始錯誤訊息，它通常會說明原因。" };

const CSHARP_EXCEPTIONS: Record<string, Explanation> = {
  DivideByZeroException: { title: "除以零", detail: "程式做了整數除以 0 的運算。想想看什麼情況下除數會變成 0。" },
  IndexOutOfRangeException: { title: "索引超出範圍", detail: "用了不存在的位置去取陣列元素。記得索引從 0 開始，最後一個是長度減 1。" },
  ArgumentOutOfRangeException: { title: "索引超出範圍", detail: "用了不存在的位置去取字串或清單的內容。記得索引從 0 開始，最後一個是長度減 1。" },
  NullReferenceException: { title: "使用了空的物件", detail: "某個變數是 null（還沒有指向物件）就被拿來用，例如 Console.ReadLine() 已經讀不到輸入。檢查它在使用之前有沒有值。" },
  ArgumentNullException: { title: "讀不到更多輸入", detail: "要轉換的文字是 null，通常是 Console.ReadLine() 已經讀不到輸入。對照題目的輸入格式，看看要讀幾行。" },
  FormatException: { title: "數字格式錯誤", detail: "要把文字轉成數字，但內容不是數字，例如 int.Parse 讀到空白、文字或一整行好幾個數字。" },
  OverflowException: { title: "數值超出範圍", detail: "數字太大，超出這個型別能存的範圍。想想看要不要改用 long。" },
  StackOverflowException: { title: "遞迴太深", detail: "函式一直呼叫自己停不下來。檢查遞迴有沒有正確的結束條件。" },
  OutOfMemoryException: { title: "記憶體不足", detail: "程式用了太多記憶體，例如建立了非常大的陣列。" },
};

/** C# (Mono mcs): "Main.cs(6,3): error CS1002: ; expected"; a runtime stack trace has "Main.cs:N" when built with -debug. */
export function explainCSharpError(status: "compile_error" | "runtime_error", stderr: string, fileName: string): ErrorExplanation {
  if (status === "compile_error") {
    const line = new RegExp(`${escape(fileName)}\\((\\d+),\\d+\\): error`).exec(stderr)?.[1];
    if (/error CS5001/.test(stderr)) return { title: "找不到 Main", detail: "程式要有一個 static void Main() 方法，執行時會從那裡開始。", line: null };
    return { ...COMPILE, line: line ? Number(line) : null };
  }
  const name = /System\.(\w+Exception)\b/.exec(stderr)?.[1] ?? "";
  const line = new RegExp(`${escape(fileName)}:(\\d+)`).exec(stderr)?.[1];
  return { ...(CSHARP_EXCEPTIONS[name] ?? FALLBACK), line: line ? Number(line) : null };
}

/** C and C++ (gcc / g++). */
export function explainCError(status: "compile_error" | "runtime_error", stderr: string, fileName: string): ErrorExplanation {
  if (status === "compile_error") return { ...COMPILE, line: firstErrorLine(stderr, fileName) };
  const known = C_RUNTIME.find((item) => item.pattern.test(stderr))?.explanation;
  return { ...(known ?? { title: "執行時發生錯誤", detail: "程式在執行途中停止了。常見原因是陣列索引超出範圍、除以零，或 main 沒有回傳 0。" }), line: null };
}

export function explainJavaError(status: "compile_error" | "runtime_error", stderr: string, fileName: string): ErrorExplanation {
  if (status === "compile_error") {
    if (/class \w+ is public, should be declared in a file named/.test(stderr)) {
      return { title: "類別名稱不對", detail: "放 main 的公開類別要叫 Main（檔名是 Main.java）。", line: firstErrorLine(stderr, fileName) };
    }
    return { ...COMPILE, line: firstErrorLine(stderr, fileName) };
  }
  const name = /(?:^|\s|\.)(\w+(?:Exception|Error))\b/m.exec(stderr)?.[1] ?? "";
  const line = new RegExp(`\\(${escape(fileName)}:(\\d+)\\)`).exec(stderr)?.[1];
  return { ...(JAVA_EXCEPTIONS[name] ?? FALLBACK), line: line ? Number(line) : null };
}
