/** One sun, top left: a solid thing throws one hard-edged shadow down and to the right. */
export type Point = readonly [number, number];

/** The corners of a box after turning it `deg` degrees about (cx, cy). */
export function turned(x: number, y: number, width: number, height: number, deg = 0, cx = 0, cy = 0): Point[] {
  const a = deg * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  return ([[x, y], [x + width, y], [x + width, y + height], [x, y + height]] as const)
    .map(([px, py]) => [cx + (px - cx) * cos - (py - cy) * sin, cy + (px - cx) * sin + (py - cy) * cos] as const);
}

const cross = (o: Point, a: Point, b: Point) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

/** The outline swept `d` to the right and `d` down, in screen directions, as path data. */
export function cast(points: readonly Point[], d: number): string {
  const all = [...points, ...points.map(([x, y]) => [x + d, y + d] as const)].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: readonly Point[]) => {
    const out: Point[] = [];
    for (const point of list) {
      while (out.length > 1 && cross(out[out.length - 2], out[out.length - 1], point) <= 0) out.pop();
      out.push(point);
    }
    return out.slice(0, -1);
  };
  return `M${[...half(all), ...half([...all].reverse())].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}

/** A viewBox that holds the corners and their whole shadow. */
export function around(points: readonly Point[], d: number, pad = 4): string {
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  const left = Math.min(...xs) - pad, top = Math.min(...ys) - pad;
  return `${left.toFixed(0)} ${top.toFixed(0)} ${(Math.max(...xs) + d + pad - left).toFixed(0)} ${(Math.max(...ys) + d + pad - top).toFixed(0)}`;
}
