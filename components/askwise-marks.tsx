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

/** 日語問思 NihongoWise: purple あ in the ring, taken from nihongo.ai-learning.com.tw's icon. */
export function NihongoMark({ size = 40, label, className }: MarkProps) {
  return (
    <svg {...svgProps(size, label, className)}>
      <Ring />
      <path d="M64.92 76.4Q63.69 76.69 62.53 76.16Q61.37 75.62 61.04 74.4Q60.71 73.22 61.37 72.16Q62.02 71.09 63.2 70.77Q66.35 69.83 67.82 68.16Q69.29 66.48 69.29 63.75Q69.29 61.83 68.2 60.36Q67.12 58.89 64.96 58.11Q64.31 61.01 63.06 63.62Q61.82 66.24 60.14 68.4Q60.22 68.52 60.31 68.64Q60.39 68.77 60.43 68.89Q61.12 69.91 60.9 71.16Q60.67 72.4 59.61 73.09Q58.71 73.67 57.65 73.54Q56.59 73.42 55.86 72.69Q53.98 74.07 51.98 74.85Q49.98 75.62 47.94 75.62Q44.8 75.62 42.84 73.91Q40.88 72.2 40.88 68.28Q40.88 65.22 42.18 62.56Q43.49 59.91 45.75 57.83Q48.02 55.75 50.84 54.36Q50.84 52.52 50.96 50.56Q47.57 50.77 44.71 50.69Q43.53 50.69 42.71 49.77Q41.9 48.85 41.94 47.67Q42.02 46.44 42.92 45.64Q43.82 44.85 45 44.89Q46.55 44.93 48.2 44.89Q49.86 44.85 51.57 44.81Q51.69 44.07 51.84 43.36Q51.98 42.64 52.14 41.91Q52.39 40.69 53.41 39.99Q54.43 39.3 55.65 39.58Q56.92 39.83 57.57 40.89Q58.22 41.95 57.94 43.18Q57.9 43.46 57.84 43.75Q57.78 44.03 57.69 44.36Q59.24 44.2 60.69 44.01Q62.14 43.83 63.41 43.67Q64.59 43.46 65.59 44.13Q66.59 44.81 66.8 45.99Q67 47.18 66.31 48.2Q65.61 49.22 64.43 49.38Q60.96 49.87 56.8 50.2Q56.76 50.77 56.71 51.32Q56.67 51.87 56.63 52.44Q58.55 52.07 60.51 52.07Q65.33 52.07 68.57 53.56Q71.82 55.05 73.47 57.69Q75.12 60.32 75.12 63.75Q75.12 68.6 72.67 71.91Q70.22 75.22 64.92 76.4ZM48.51 69.99Q49.57 69.99 50.8 69.38Q52.02 68.77 53.24 67.71Q52.59 66.03 52.12 64.15Q51.65 62.28 51.33 60.28Q49.16 61.79 47.9 63.87Q46.63 65.95 46.63 68.11Q46.67 69.26 47.08 69.62Q47.49 69.99 48.51 69.99ZM57.49 62.24Q58.76 59.99 59.41 57.5Q58.71 57.54 58.04 57.64Q57.37 57.75 56.71 57.91Q56.84 59.05 57.02 60.11Q57.2 61.18 57.49 62.24Z" fill="#7A4FB5" />
    </svg>
  );
}
