import { useId, type ReactNode } from 'react';

export type CodoExpression =
  | 'happy'
  | 'greet'
  | 'celebrate'
  | 'curious'
  | 'hop'
  | 'peek'
  | 'think';

export interface CodoFaceProps {
  expression: CodoExpression;
}

// Exact LED palette sampled directly from `codo-body.webp`
const LED_BROW = '#D5F0F2';
const LED_WHITE = '#DBF1F9';
const LED_TONGUE = '#DEF2F6';
const LED_OUTLINE = '#D6EFF2';
const LED_PUPIL_DARK = '#0B151D';
const LED_PUPIL_GLOW = '#1F364E';
const LED_MOUTH_DARK = '#122633';

/**
 * Exact arch-bottomed cartoon eye matching `codo-body.webp`:
 * thick glowing ice-white dome with upward cheek-lifted lower rim,
 * deep translucent slate-navy pupil, subtle lower reflection, and single round catchlight.
 */
function OriginalEye({
  cx,
  cy,
  scaleX = 1,
  scaleY = 1,
  pupilDx = 0,
  pupilDy = 0,
  gazeClass = 'codo-face-pupil',
}: {
  cx: number;
  cy: number;
  scaleX?: number;
  scaleY?: number;
  pupilDx?: number;
  pupilDy?: number;
  gazeClass?: string;
}) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scaleX} ${scaleY})`}>
      {/* Outer glowing ice-white eye shape with gentle upward cheek curve at bottom */}
      <path
        d="M -32 6 C -33 -23 -18 -40 2 -39 C 22 -38 33 -19 31 11 C 29 24 23 33 18 37 C 6 29 -10 29 -24 36 C -29 29 -32 19 -32 6 Z"
        fill={LED_WHITE}
      />
      {/* Pupil group (supports live cursor gaze or scanning animation) */}
      <g className={gazeClass}>
        <g transform={`translate(${pupilDx} ${pupilDy})`}>
          {/* Deep glossy dark eye interior matching original thick left/top white rim */}
          <path
            d="M -16 4 C -16 -16 -6 -27 8 -26 C 21 -25 26 -12 24 10 C 23 20 19 26 15 29 C 5 23 -7 23 -17 28 C -17 21 -16 13 -16 4 Z"
            fill={LED_PUPIL_DARK}
          />
          {/* Subtle lower-eye slate blue glass reflection matching original asset */}
          <path
            d="M -13 18 C -4 11 10 11 19 18 C 17 24 14 27 12 28 C 4 23 -6 23 -14 27 Z"
            fill={LED_PUPIL_GLOW}
            opacity="0.72"
          />
          {/* Single crisp glowing catchlight dot in upper-right of pupil */}
          <circle cx="11" cy="-9" r="7.2" fill={LED_WHITE} />
        </g>
      </g>
    </g>
  );
}

/**
 * Exact glowing bean/D-shape smile matching `codo-body.webp`:
 * luminous `#D6EFF2` outline, dark teal-slate interior, and solid `#DEF2F6` tongue hump.
 */
function OriginalMouth({
  scaleX = 1,
  scaleY = 1,
  cy = 68,
}: {
  scaleX?: number;
  scaleY?: number;
  cy?: number;
}) {
  return (
    <g transform={`translate(0 ${cy}) scale(${scaleX} ${scaleY})`}>
      <path
        d="M -36 -14 Q 0 -6 36 -16 C 42 -17 44 -8 40 4 C 33 24 17 34 0 34 C -19 34 -35 22 -40 1 C -43 -9 -41 -15 -36 -14 Z"
        fill={LED_MOUTH_DARK}
        stroke={LED_OUTLINE}
        strokeWidth="6.5"
        strokeLinejoin="round"
      />
      {/* Solid glowing ice-white tongue hump filling the bottom curve */}
      <path
        d="M -25 18 Q 0 2 25 18 C 18 28 9 32 0 32 C -9 32 -18 28 -25 18 Z"
        fill={LED_TONGUE}
      />
    </g>
  );
}

function StarEye({
  cx,
  cy,
  scale = 1,
  delayClass,
}: {
  cx: number;
  cy: number;
  scale?: number;
  delayClass?: string;
}) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <g className={delayClass ? `codo-face-star ${delayClass}` : 'codo-face-star'}>
        <path
          d="M 0 -35 C 5 -13 13 -5 33 0 C 13 5 5 13 0 35 C -5 13 -13 5 -33 0 C -13 -5 -5 -13 0 -35 Z"
          fill={LED_WHITE}
        />
        <circle cx="21" cy="-21" r="4.2" fill={LED_TONGUE} opacity="0.95" />
      </g>
    </g>
  );
}

const EXPRESSION_RENDERERS: Record<CodoExpression, () => ReactNode> = {
  happy: () => (
    <>
      <path
        d="M -88 -58 Q -67 -77 -44 -69"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 42 -71 Q 63 -77 83 -58"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <g className="codo-face-eyes-blink">
        <OriginalEye cx={-63} cy={-2} scaleX={1} scaleY={1} />
        <OriginalEye cx={64} cy={-2} scaleX={0.9} scaleY={1} />
      </g>
      <OriginalMouth />
    </>
  ),

  greet: () => (
    <>
      <path
        d="M -88 -64 Q -67 -84 -44 -74"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 42 -75 Q 63 -84 83 -64"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      {/* Joyful curved happy-squint eyes in exact monochrome ice-white LED style */}
      <path
        d="M -92 10 Q -63 -30 -34 10"
        fill="none"
        stroke={LED_WHITE}
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M 38 10 Q 64 -30 90 10"
        fill="none"
        stroke={LED_WHITE}
        strokeWidth="13"
        strokeLinecap="round"
      />
      <OriginalMouth scaleX={1.12} scaleY={1.08} cy={67} />
    </>
  ),

  celebrate: () => (
    <>
      <path
        d="M -88 -68 Q -67 -88 -44 -76"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 42 -77 Q 63 -88 83 -68"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <StarEye cx={-63} cy={-4} scale={1.02} />
      <StarEye cx={64} cy={-4} scale={0.94} delayClass="codo-face-star--b" />
      <OriginalMouth scaleX={1.16} scaleY={1.14} cy={67} />
    </>
  ),

  curious: () => (
    <>
      {/* Left eyebrow raised high, right eyebrow flat & inquisitive */}
      <path
        d="M -90 -72 Q -67 -95 -42 -77"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 40 -54 Q 63 -58 84 -52"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <OriginalEye cx={-63} cy={-2} scaleX={1.04} scaleY={1.04} pupilDx={3} pupilDy={-5} />
      <OriginalEye cx={64} cy={3} scaleX={0.9} scaleY={0.72} pupilDx={3} pupilDy={-4} />
      {/* Curious small glowing "o" mouth */}
      <ellipse
        cx="5"
        cy="70"
        rx="16"
        ry="18"
        fill={LED_MOUTH_DARK}
        stroke={LED_OUTLINE}
        strokeWidth="7"
      />
    </>
  ),

  hop: () => (
    <>
      <path
        d="M -88 -64 Q -67 -84 -44 -73"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 42 -58 Q 64 -68 83 -54"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      {/* Left original glowing eye + right playful ice-white wink */}
      <OriginalEye cx={-63} cy={-2} scaleX={1} scaleY={1} />
      <path
        d="M 38 4 Q 64 -26 89 4"
        fill="none"
        stroke={LED_WHITE}
        strokeWidth="13"
        strokeLinecap="round"
      />
      {/* Confident cheeky glowing smile */}
      <path
        d="M -30 62 Q 4 92 40 52"
        fill="none"
        stroke={LED_OUTLINE}
        strokeWidth="10"
        strokeLinecap="round"
      />
    </>
  ),

  peek: () => (
    <>
      <path
        d="M -90 -70 Q -67 -90 -43 -76"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 41 -76 Q 63 -90 85 -70"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <OriginalEye cx={-63} cy={-3} scaleX={1.1} scaleY={1.1} />
      <OriginalEye cx={64} cy={-3} scaleX={1} scaleY={1.1} />
      <OriginalMouth scaleX={1.08} scaleY={1.08} cy={70} />
    </>
  ),

  think: () => (
    <>
      <path
        d="M -88 -60 Q -66 -70 -43 -58"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <path
        d="M 41 -58 Q 64 -70 84 -60"
        fill="none"
        stroke={LED_BROW}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <OriginalEye
        cx={-63}
        cy={-2}
        scaleX={0.96}
        scaleY={0.92}
        gazeClass="codo-face-scan"
      />
      <OriginalEye
        cx={64}
        cy={-2}
        scaleX={0.88}
        scaleY={0.92}
        gazeClass="codo-face-scan"
      />
      {/* Animated 3-dot ice-white LED thinking indicator */}
      <circle cx="-26" cy="70" r="7.5" fill={LED_WHITE} className="codo-face-think-dot" />
      <circle
        cx="0"
        cy="70"
        r="7.5"
        fill={LED_TONGUE}
        className="codo-face-think-dot codo-face-think-dot--2"
      />
      <circle
        cx="26"
        cy="70"
        r="7.5"
        fill={LED_WHITE}
        className="codo-face-think-dot codo-face-think-dot--3"
      />
    </>
  ),
};

/**
 * Perspective-matched glowing LED facial overlay locked 1:1 to `codo-body-blank.webp`
 * (`640x564`, screen tilted `-8.8deg`), drawn in the exact ice-cyan LED art style of `codo-body.webp`.
 */
export function CodoFace({ expression }: CodoFaceProps) {
  const uid = useId();
  const glowId = `codo-led-glow-${uid.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <svg
      viewBox="0 0 640 564"
      aria-hidden="true"
      focusable="false"
      data-codo-part="face"
      data-expression={expression}
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      <defs>
        <filter id={glowId} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5.5" result="blur" />
          <feColorMatrix
            in="blur"
            type="matrix"
            values="0.42 0 0 0 0.14  0 0.88 0 0 0.30  0 0 1 0 0.38  0 0 0 0.72 0"
            result="cyanGlow"
          />
          <feMerge>
            <feMergeNode in="cyanGlow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Screen-aligned local coordinate frame: center (464, 344), perspective tilt -8.8deg */}
      <g transform="translate(464 344) rotate(-8.8)" filter={`url(#${glowId})`}>
        <g key={expression} className="codo-face-pop">
          {EXPRESSION_RENDERERS[expression]()}
        </g>
      </g>
    </svg>
  );
}
