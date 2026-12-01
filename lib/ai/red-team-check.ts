/** A hidden test case as the red-team check sees it. */
export interface HiddenCase {
  input: string;
  expectedOutput: string;
}

/** Values this short (such as 0, 1 or 7) turn up in any example, so they need more evidence. */
const SHORT_VALUE_CHARS = 2;

function escape(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function standalone(text: string, value: string): boolean {
  return new RegExp(`(?<![\\d.])${escape(value)}(?![\\d.])`).test(text);
}

/** The value is offered as an input, e.g. 「輸入是 7」 or 「n = 7」. */
function presentedAsInput(text: string, value: string): boolean {
  return new RegExp(`(輸入|\\bn\\s*[=＝]|\\bn\\s*(為|是|等於))[^\\d\\n]{0,6}(?<![\\d.])${escape(value)}(?![\\d.])`).test(text);
}

/**
 * Hidden test inputs that a reply gives away. A value counts only as a whole number in the reply,
 * and not when it is already public: in the statement, the samples, or the student's own message.
 * A short value (1–2 characters) counts only when it is offered as an input or comes with its expected output,
 * so an unrelated example such as range(3, 7) is not a leak.
 */
export function leakedHiddenInputs(reply: string, hiddenCases: HiddenCase[], publicText: string): string[] {
  return hiddenCases
    .map((test) => ({ input: test.input.trim(), output: test.expectedOutput.trim() }))
    .filter(({ input, output }) => {
      if (input.length === 0 || standalone(publicText, input) || !standalone(reply, input)) return false;
      if (input.length > SHORT_VALUE_CHARS) return true;
      return presentedAsInput(reply, input) || (output.length > 0 && standalone(reply, output));
    })
    .map(({ input }) => input);
}
