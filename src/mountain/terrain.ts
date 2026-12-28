export const width = 1200;
export const height = 460;
export type Point = readonly [x: number, y: number, z?: number];
export interface Facet { points: readonly [Point, Point, Point]; color: string }
const point = (x: number, y: number, z = 0): Point => [x, y, z];

const crest: Point[] = [
  [-50, 427], [17, 372], [76, 356], [130, 304], [183, 273], [233, 194], [264, 152], [288, 178], [325, 238],
  [371, 268], [402, 236], [443, 176], [476, 175], [519, 122], [542, 143], [570, 203], [611, 251],
  [651, 269], [705, 211], [758, 163], [789, 171], [814, 207], [856, 247], [894, 227], [941, 166],
  [976, 111], [1000, 131], [1041, 205], [1092, 230], [1143, 279], [1212, 304], [1255, 352],
];

const tones = ['#21375d', '#2c4771', '#203451', '#385781', '#284263', '#314d76', '#1b304f', '#42638c'];
const lower = ['#152640', '#192d49', '#1c3353', '#223a5a', '#294566', '#182c48', '#2c4867'];
const snow = ['#b5cee2', '#7f9dbd', '#94b0ca', '#6587ac', '#d2deeb'];
const sample = (n: number) => (Math.sin(n * 143.79 + 83.6) * 8021.31) % 1 + 1;
const pick = (palette: string[], n: number) => palette[Math.floor(sample(n) * palette.length) % palette.length];

function band(top: readonly Point[], bottom: readonly Point[], palette: string[], seed: number): Facet[] {
  return top.slice(1).flatMap((next, i): Facet[] => {
    const previous = top[i];
    const a = bottom[i];
    const b = bottom[i + 1];
    return [
      { points: [previous, a, next], color: pick(palette, seed + i * 2) },
      { points: [next, a, b], color: pick(palette, seed + i * 2 + 1) },
    ];
  });
}

const high = crest.map(([x, y], i) => point(x, y, 14 + (sample(i + 2) - 1) * 12));
const slope = high.map(([x, y], i) => point(x + (sample(i + 14) - 1) * 31, y + (436 - y) * (.42 + (sample(i + 39) - 1) * .15), 45 + (sample(i + 10) - 1) * 16));
const foothill = high.map(([x], i) => point(x + (sample(i + 51) - 1) * 36, 416 + (sample(i + 63) - 1) * 25, 67 + (sample(i + 74) - 1) * 14));
const floor = high.map(([x]) => point(x, 487, 106));

function farRange(y: number, seed: number, palette: string[]): Facet[] {
  const top = Array.from({ length: 31 }, (_, i) => {
    const x = -80 + i * 46;
    const profile = Math.sin(i * .62 + seed) * 36 + Math.sin(i * 1.51) * 24;
    return point(x, y + profile + (sample(i + seed) - 1) * 36, y - 550);
  });
  const mids = top.map(([x, peak], i) => point(x + (sample(i + seed + 5) - 1) * 30, peak + 66, y - 528));
  return [...band(top, mids, palette, seed), ...band(mids, top.map(([x]) => point(x, 500, y - 519)), palette.slice(0, 2), seed + 23)];
}

const ice = [6, 13, 19, 25].flatMap((i): Facet[] => {
  const summit = high[i];
  const left = high[i - 1];
  const right = high[i + 1];
  // Pull the snow down different faces instead of capping the mountains with solid triangles.
  const lip = (to: Point, amount: number) => point(summit[0] + (to[0] - summit[0]) * amount, summit[1] + (to[1] - summit[1]) * amount, 35);
  const spine = point(summit[0] - 9, summit[1] + 47, 37);
  return [
    { points: [summit, lip(left, .75), spine], color: pick(snow, i) },
    { points: [summit, spine, lip(right, .9)], color: pick(snow, i + 5) },
    { points: [lip(right, .9), spine, point(summit[0] + 14, summit[1] + 58, 43)], color: '#6284a8' },
  ];
});

export const facets = [
  ...farRange(264, 42, ['#1a2c4d', '#20365b', '#253b61', '#293f65']),
  ...farRange(316, 68, ['#1c3154', '#243c61', '#274266', '#2b486e']),
  ...band(high, slope, tones, 2), ...band(slope, foothill, lower, 92), ...band(foothill, floor, lower.slice(0, 4), 56), ...ice,
];

const waypoints: Point[][] = [
  [[39, 405], [85, 395], [128, 371], [172, 352], [206, 340], [186, 322], [214, 307], [242, 295], [222, 277], [246, 261], [264, 247], [246, 230], [260, 213], [268, 194], [264, 170]],
  [[264, 170], [280, 208], [308, 248], [344, 278], [372, 283], [400, 269], [426, 255], [406, 238], [434, 224], [464, 212], [446, 196], [474, 183], [502, 172], [512, 157], [520, 140]],
  [[520, 140], [538, 178], [562, 218], [598, 260], [636, 286], [668, 286], [698, 271], [724, 257], [704, 240], [730, 227], [754, 214], [738, 201], [756, 192], [762, 181]],
  [[762, 181], [786, 206], [820, 240], [854, 264], [886, 264], [914, 249], [938, 236], [918, 220], [944, 206], [966, 192], [950, 176], [968, 162], [979, 146], [977, 129]],
];

// Cut every corner a few times so the switchbacks bend instead of snapping. The end points stay put.
function rounded(points: readonly Point[], times = 3): Point[] {
  let line = [...points];
  for (let n = 0; n < times; n++) {
    line = [line[0], ...line.slice(1).flatMap(([x, y], i): Point[] => {
      const [fromX, fromY] = line[i];
      return [[fromX * .75 + x * .25, fromY * .75 + y * .25], [fromX * .25 + x * .75, fromY * .25 + y * .75]];
    }), line.at(-1)!];
  }
  return line;
}

// Each subject's trail starts in the valley below its own mountain, so progress never stands on another subject's summit.
const valleys = waypoints.map((points, i) => i ? points.reduce((low, [, y], at) => y > points[low][1] ? at : low, 0) : 0);
export const trails: readonly Point[][] = waypoints.map((points, i) => rounded(points.slice(valleys[i])));
/** The way down from one summit to the next valley. It is only ever a dashed guide. */
export const descents: readonly Point[][] = waypoints.slice(1).map((points, i) => rounded(points.slice(0, valleys[i + 1] + 1)));

/** The tip of each exam mountain, where its label sits. The trail ends a little lower, on the snow. */
export const summits: readonly Point[] = [6, 13, 19, 25].map((i) => crest[i]);

export function trailPart(index: number, progress: number): Point[] {
  const trail: Point[] = trails[index];
  const distances = trail.slice(1).map(([x, y], i) => Math.hypot(x - trail[i][0], y - trail[i][1]));
  let left = Math.max(0, Math.min(1, progress)) * distances.reduce((sum, n) => sum + n, 0);
  const result = [trail[0]];
  for (let i = 0; i < distances.length && left > 0; i++) {
    const [x, y] = trail[i];
    const [endX, endY] = trail[i + 1];
    const fraction = Math.min(1, left / distances[i]);
    result.push(point(x + (endX - x) * fraction, y + (endY - y) * fraction, 155));
    left -= distances[i];
  }
  return result;
}

/** The piece of a trail between two amounts of progress. */
export function trailBetween(index: number, from: number, to: number): Point[] {
  const before = trailPart(index, from);
  const after = trailPart(index, to);
  return [before.at(-1)!, ...after.slice(Math.max(1, before.length - 1))];
}

/** One lantern for each lesson passed, spread along the lit part of the trail. */
export const lanternsOn = (index: number, progress: number, count: number): Point[] =>
  Array.from({ length: count }, (_, i) => trailPart(index, progress * (i + 1) / count).at(-1)!);

export function climberAt(progress: number): Point {
  const at = Math.max(0, Math.min(1, progress)) * trails.length;
  const index = Math.min(trails.length - 1, Math.floor(at));
  return trailPart(index, at - index).at(-1)!;
}

export const stars = Array.from({ length: 74 }, (_, i) => ({
  x: ((i * 373.27) + 23) % width, y: ((i * 117.54) + 15) % 291, r: i % 11 === 0 ? 1.48 : .55 + (i % 3) * .21,
  opacity: .24 + (i % 7) * .09,
}));
