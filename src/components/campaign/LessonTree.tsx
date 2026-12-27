import { aiStarterCurriculum } from "@/data/aiStarterCurriculum";

// The course drawn as a Christmas tree that is also a neural network: 31 lights = 31 lessons, three tiers = three modules
// (module 1 at the bottom, 3 at the top). Rows are listed bottom-up as [lights, half-width, y].
const ROWS: [number, number, number][] = [
  [5, 196, 520], [5, 158, 466], [4, 112, 414],
  [4, 148, 360], [4, 108, 308], [3, 64, 258],
  [3, 92, 204], [2, 36, 156], [1, 0, 108],
];
const TIER_OF_ROW = [0, 0, 0, 1, 1, 1, 2, 2, 2];
const lessons = aiStarterCurriculum.topics.flatMap(t => t.lessons);

const nodes = ROWS.flatMap(([count, half, y], row) => Array.from({ length: count }, (_, i) => ({
  row, tier: TIER_OF_ROW[row],
  x: 220 + (count === 1 ? 0 : -half + (2 * half * i) / (count - 1)),
  // Branches hang: the ends of each row sit a little lower.
  y: y + (count === 1 ? 0 : Math.abs(i / (count - 1) - 0.5) * 26),
})));
const edges = nodes.flatMap((a, i) => nodes
  .map((b, j) => ({ i, j, a, b, d: Math.abs(a.x - b.x) }))
  .filter(e => e.b.row === a.row + 1)
  .sort((m, n) => m.d - n.d).slice(0, 2));

// `tier`: light only that module's lights (small tree beside each module); without it every light comes on, bottom to top.
export function LessonTree({ tier, className = "" }: { tier?: number; className?: string }) {
  const lit = (t: number) => tier === undefined || t === tier;
  return <svg className={`xm-tree ${tier === undefined ? "xm-tree--full" : ""} ${className}`} viewBox="0 0 440 600"
    role="img" aria-label={tier === undefined ? "ნაძვის ხე 31 ნათურით — თითო ნათურა თითო გაკვეთილია" : `მოდული ${tier + 1}`}>
    <path className="xm-tree__trunk" d="M220 546v40M186 588h68" />
    {edges.map(e => <line key={`${e.i}-${e.j}`} x1={e.a.x} y1={e.a.y} x2={e.b.x} y2={e.b.y}
      className={lit(e.a.tier) && lit(e.b.tier) ? "is-lit" : ""} style={{ animationDelay: `${e.i * 55}ms` }} />)}
    <line x1="220" y1="108" x2="220" y2="66" className={tier === undefined ? "is-lit" : ""} style={{ animationDelay: "1700ms" }} />
    {nodes.map((n, i) => <g key={i} className={`xm-light${lit(n.tier) ? " is-lit" : ""}`} style={{ animationDelay: `${i * 55}ms` }}>
      <circle className="xm-light__glow" cx={n.x} cy={n.y} r="17" /><circle className="xm-light__core" cx={n.x} cy={n.y} r="5.5" />
      {tier === undefined && <title>{lessons[i]?.title}</title>}
    </g>)}
    <path className="xm-tree__star" d="M220 22l7.5 25.5L253 55l-25.5 7.5L220 88l-7.5-25.5L187 55l25.5-7.5z" />
  </svg>;
}
