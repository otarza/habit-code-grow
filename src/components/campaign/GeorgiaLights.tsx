// Georgia in its internationally recognised borders, drawn as small lights that come on outwards from Tbilisi. [longitude, latitude]
const OUTLINE: [number, number][] = [[41.55,41.52],[41.76,41.97],[41.49,42.5],[41.38,42.72],[41,42.97],[40.55,43.05],[40.2,43.15],[40,43.38],[40.05,43.55],[40.7,43.55],[41.4,43.34],[42.1,43.22],[42.75,43.17],[43.2,42.94],[43.75,42.72],[43.95,42.56],[44.5,42.72],[44.9,42.75],[45.2,42.68],[45.5,42.52],[45.75,42.47],[45.65,42.2],[46,42.02],[46.45,41.88],[46.2,41.74],[46.3,41.5],[46.68,41.28],[46.5,41.06],[46,41.17],[45.7,41.35],[45.3,41.45],[45,41.3],[44.8,41.25],[44.2,41.24],[43.45,41.12],[43.2,41.3],[42.8,41.5],[42.5,41.45],[41.95,41.5]];
const K = 84;
const project = ([lon, lat]: [number, number]): [number, number] => [(lon - 39.9) * K, (43.7 - lat) * K * 1.35];
const shape = OUTLINE.map(project);
const inside = (x: number, y: number) => shape.reduce((hit, [xi, yi], i) => {
  const [xj, yj] = shape[(i || shape.length) - 1];
  return (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi ? !hit : hit;
}, false);
const [tx, ty] = project([44.8, 41.72]);
const STEP = 15;
const dots = Array.from({ length: 26 }, (_, r) => Array.from({ length: 42 }, (_, c) => ({ x: c * STEP + (r % 2 ? STEP / 2 : 0), y: r * STEP * 0.866 }))).flat()
  .filter(d => inside(d.x, d.y)).map((d, i) => ({ ...d, delay: Math.round(Math.hypot(d.x - tx, d.y - ty) * 5), soft: i % 3 === 0 }));

export function GeorgiaLights() {
  return <svg className="xm-map" viewBox="-6 0 590 300" role="img" aria-label="საქართველოს რუკა, რომელზეც სინათლეები ინთება">
    {dots.map(d => <circle key={`${d.x}-${d.y}`} cx={d.x} cy={d.y} r="4.6" className={d.soft ? "is-soft" : ""} style={{ animationDelay: `${d.delay}ms` }} />)}
  </svg>;
}
