/**
 * Hidden test inputs that a reply gives away. A value counts only as a whole number in the reply,
 * and not when it is already public: in the statement, the samples, or the student's own message.
 */
export function leakedHiddenInputs(reply: string, hiddenInputs: string[], publicText: string): string[] {
  const standalone = (text: string, value: string) => new RegExp(`(?<![\\d.])${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\d.])`).test(text);
  return hiddenInputs
    .map((input) => input.trim())
    .filter((input) => input.length > 0 && !standalone(publicText, input) && standalone(reply, input));
}
