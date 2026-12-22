/**
 * The AI 問思學院 family marks (from the logo proposal): a Q-shaped speech ring and tail in navy,
 * with each site's symbol in the middle. The ring follows the text colour (currentColor), so it
 * turns cream in dark mode.
 */

type MarkProps = { size?: number; label?: string; className?: string };

function Ring() {
  return (
    <>
      <circle cx="58" cy="58" r="38" fill="none" stroke="currentColor" strokeWidth="18" />
      <path d="M74 96 L108 110 L96 74 Z" fill="currentColor" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
    </>
  );
}

function svgProps(size: number, label: string | undefined, className: string | undefined) {
  return {
    viewBox: "0 0 120 120",
    width: size,
    height: size,
    className,
    ...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true }),
  } as const;
}

/** 問思學院: a coral dot in the middle. */
export function AskWiseMark({ size = 40, label, className }: MarkProps) {
  return (
    <svg {...svgProps(size, label, className)}>
      <Ring />
      <circle cx="58" cy="58" r="11" fill="#F26B4F" />
    </svg>
  );
}

/** 程式問思: a green </> in the middle. */
export function CodingMark({ size = 40, label, className }: MarkProps) {
  return (
    <svg {...svgProps(size, label, className)}>
      <Ring />
      <path
        d="M49 48 L40 58 L49 68 M67 48 L76 58 L67 68 M61 45 L55 71"
        fill="none"
        stroke="#14865F"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 邏輯問思: a gold three-node tree in the middle (as on logic.ai-learning.com.tw). */
export function LogicMark({ size = 40, label, className }: MarkProps) {
  return (
    <svg {...svgProps(size, label, className)}>
      <Ring />
      <path d="M58 50 V57 M58 57 L48 67 M58 57 L68 67" fill="none" stroke="#A86A0C" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <g fill="#A86A0C">
        <circle cx="58" cy="45" r="5.5" />
        <circle cx="46" cy="69" r="5.5" />
        <circle cx="70" cy="69" r="5.5" />
      </g>
    </svg>
  );
}

/** 思辨問思: a blue question mark in the middle (as on think.ai-learning.com.tw). */
export function ThinkMark({ size = 40, label, className }: MarkProps) {
  return (
    <svg {...svgProps(size, label, className)}>
      <Ring />
      <path
        d="M49 50 q0-11 10-11 t10 10 q0 6-6 9 q-4 2-4 7"
        fill="none"
        stroke="#2446E0"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="59" cy="76" r="4.6" fill="#2446E0" />
    </svg>
  );
}
