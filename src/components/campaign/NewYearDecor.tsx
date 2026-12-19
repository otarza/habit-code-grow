import { type CSSProperties } from "react";

// Decorative New Year / Christmas layer for the AI Starter promo page (Dec 2026).
// Own SVG artwork, CSS-only animation, pointer-events none, hidden from assistive tech; motion stops under prefers-reduced-motion.

// Deterministic pseudo-random numbers, so prerendered and client markup match.
const rand = (i: number) => {
  const x = Math.sin(i * 91.7 + 47.3) * 24634.6345;
  return x - Math.floor(x);
};
const f = (n: number) => Number(n.toFixed(1));

const SEGMENT = 480;
const PER_SEGMENT = 9;

/** One thin string of small warm lights along the top edge; repeats, so it fits any width. */
export function NewYearLights() {
  const segments = 6;
  return <svg className="ny-lights" aria-hidden="true" focusable="false" width={segments * SEGMENT} height="40" viewBox={`0 0 ${segments * SEGMENT} 40`}>
    <path d={`M0 0${Array.from({ length: segments }, (_, i) => `Q${(i + 0.5) * SEGMENT} 44 ${(i + 1) * SEGMENT} 0`).join("")}`} fill="none" stroke="#fff" strokeOpacity="0.22" />
    {Array.from({ length: segments * PER_SEGMENT }, (_, n) => {
      const u = ((n % PER_SEGMENT) + 0.5) / PER_SEGMENT;
      return <g key={n} transform={`translate(${f((Math.floor(n / PER_SEGMENT) + u) * SEGMENT)} ${f(88 * u * (1 - u) + 3)})`} fill="#ffe3a8">
        <circle r="8" opacity="0.14" /><circle r="2.6" opacity="0.9" />
      </g>;
    })}
  </svg>;
}

/** Falling snow inside the nearest positioned section. */
export function NewYearSnow({ count = 14 }: { count?: number }) {
  return <div className="ny-snow" aria-hidden="true">
    {Array.from({ length: count }, (_, i) => <i key={i} style={{
      left: `${f(rand(i) * 100)}%`,
      "--s": `${f(2 + rand(i + 300) * 2)}px`,
      "--o": f(0.2 + rand(i + 400) * 0.25),
      "--d": `${f(16 + rand(i + 100) * 14)}s`,
      "--w": `-${f(rand(i + 200) * 30)}s`,
      "--x": `${f((rand(i + 500) - 0.5) * 90)}px`,
    } as CSSProperties} />)}
  </div>;
}
