/**
 * One picture for each step, lying on the Today table beside the paper or the scorekeeper. No words, letters or numbers,
 * and hidden from screen readers. Drawn in a 480 by 360 box in white, tint, sun yellow, ink and the ball's orange.
 */
import type { ReactNode } from 'react';

const white = '#fff', ink = '#0e1b3d', sun = '#ffc531', orange = '#ff7a1f';

const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const box = (x: number, y: number, w: number, h: number, r = 8) => `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;

/** A solid thing and the one hard shadow it throws down and to the right. */
function Solid({ d, fill = white, far = 27 }: { d: string; fill?: string; far?: number }) {
  return <g>
    <g className="prop-shadow">{Array.from({ length: Math.ceil(far / 3) }, (_, i) => <path key={i} d={d} transform={`translate(${(i + 1) * 3} ${(i + 1) * 3})`} />)}</g>
    <path d={d} fill={fill} />
  </g>;
}
const Ball = ({ x, y, r, fill = orange }: { x: number; y: number; r: number; fill?: string }) => <Solid d={circle(x, y, r)} fill={fill} far={Math.round(r * .9)} />;
const Line = ({ d, color = white, width = 6, dash, faint }: { d: string; color?: string; width?: number; dash?: string; faint?: number }) =>
  <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" opacity={faint} />;

/** The path of y = f(x), sampled. */
const plot = (f: (x: number) => number, from: number, to: number) =>
  Array.from({ length: 121 }, (_, i) => { const x = from + (to - from) * i / 120; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${f(x).toFixed(1)}`; }).join('');

const hand = 'M44 196V150L8 110C-4 96 14 78 28 90L48 108V34C48 14 76 14 76 34V92H80V16C80-4 108-4 108 16V92H112V28C112 8 140 8 140 28V96H144V54C144 36 170 36 170 54V146C170 180 146 196 130 196V236H56Z';
const palm = 'M8 116C-4 102 12 86 26 96L44 112V26C44 8 68 8 68 26V84H72V8C72-10 96-10 96 8V84H100V20C100 2 124 2 124 20V88H128V46C128 30 152 30 152 46V130C152 168 128 186 92 186C62 186 46 172 32 150Z';

/** A wave from a sensor: it dips under the level twice. */
const wave = plot((x) => 170 + 100 * Math.sin((x - 20) / 440 * Math.PI * 4), 20, 460);

/** y = x / (x² − 1) in its three pieces, cut before it reaches a wall. */
const piece = (from: number, to: number) => plot((x) => { const u = (x - 240) / 80; return 180 - u / (u * u - 1) * 50; }, from, to);

const bar = (x: number, y: number, w: number, h: number) => `M${x} ${y + h / 2}l${h / 2} ${-h / 2}h${w - h}l${h / 2} ${h / 2}l${-h / 2} ${h / 2}h${h - w}Z`;
const post = (x: number, y: number, w: number, h: number) => `M${x + w / 2} ${y}l${w / 2} ${w / 2}v${h - w}l${-w / 2} ${w / 2}l${-w / 2} ${-w / 2}v${w - h}Z`;

const pictures: Record<string, () => ReactNode> = {
  // A hand halfway across a sunbeam that points at the eye.
  e1: () => <>
    <path d="M70 32 640 204 614 300 40 86Z" fill={sun} />
    <Solid d={circle(56, 58, 38)} fill={sun} far={21} />
    <Line d="M56 4v-1M10 58H2M22 24l-8-8M22 92l-8 8M92 22l7-8" color={sun} width={6} />
    <g transform="translate(190 134)">
      <Solid d={hand} />
      <path d={hand} fill="none" stroke={ink} strokeWidth="5" strokeLinejoin="round" />
      <Line d="M76 92v44M108 92v44M140 96v40" color={ink} width={5} />
    </g>
  </>,
  // A thin wire into a chunky switch, a thick wire and a lit lamp out of it.
  e2: () => <>
    <Line d="M0 224H90" width={4} />
    <Line d="M240 224H380" width={20} />
    <Line d="M404 80V44M326 108l-26-26M478 108l18-20" color={sun} width={6} />
    <Solid d={box(76, 164, 170, 122, 20)} />
    <path d={box(108, 208, 106, 34, 17)} fill={ink} />
    <path d="M161 224 208 128" fill="none" stroke={ink} strokeWidth="22" strokeLinecap="round" />
    <circle cx="208" cy="128" r="24" fill={orange} />
    <Solid d={box(372, 236, 64, 62, 10)} fill={ink} />
    <path d="M386 268h36M386 284h36" stroke={white} strokeWidth="5" strokeLinecap="round" />
    <Solid d={circle(404, 184, 68)} fill={sun} />
  </>,
  // The signal dips under the level: those parts are thick and orange.
  e3: () => <>
    <clipPath id="prop-low"><rect x="0" y="210" width="480" height="150" /></clipPath>
    <Line d={wave} />
    <g clipPath="url(#prop-low)"><Line d={wave} color={orange} width={18} /></g>
    <Line d="M14 210H466" color={sun} width={5} dash="16 14" />
  </>,
  // One ball, on the rising edge only.
  e4: () => <>
    <Line d="M20 270H170V100H340V270H462" />
    <Ball x={170} y={185} r={36} />
  </>,
  // Four rockers: on, off, on, off.
  e5: () => <>
    {[0, 1, 2, 3].map((i) => {
      const x = 30 + i * 112, on = i % 2 === 0;
      return <g key={i}>
        <Solid d={box(x, 84, 84, 188, 20)} fill={ink} far={24} />
        <path d={box(x + 12, on ? 96 : 156, 60, 104, 12)} fill={on ? sun : white} opacity={on ? 1 : .55} />
        <path d={on ? `M${x + 26} 128h32` : `M${x + 26} 228h32`} stroke={ink} strokeWidth="6" strokeLinecap="round" />
      </g>;
    })}
  </>,
  // Two balls above the other side's level, and the referee's hand up.
  e6: () => <>
    {[292, 232].map((y) => <Ball key={y} x={36} y={y} r={27} fill={white} />)}
    {[292, 232].map((y) => <Ball key={y} x={150} y={y} r={27} fill={white} />)}
    {[172, 112].map((y) => <Ball key={y} x={150} y={y} r={27} />)}
    <Line d="M2 202H194" color={sun} width={5} dash="14 12" />
    <g transform="translate(276 40) scale(1.02)">
      <Solid d="M42 176H122V300H42Z" fill={ink} far={24} />
      <path d="M58 176h16v124H58ZM90 176h16v124H90Z" fill={white} />
      <Solid d={palm} />
    </g>
  </>,
  // A two by four map with one block of four joined into a single tile.
  e7: () => <>
    {[14, 374].flatMap((x) => [70, 186].map((y) => <Solid key={`${x}-${y}`} d={box(x, y, 92, 92, 12)} far={15} />))}
    <Solid d={box(134, 70, 212, 208, 22)} fill={sun} far={15} />
  </>,
  // A loose seven-segment digit showing a seven.
  e8: () => <>
    <g opacity=".34" fill={ink}>
      <path d={bar(160, 294, 132, 30)} /><path d={post(128, 188, 30, 104)} /><path d={post(128, 68, 30, 104)} /><path d={bar(160, 172, 132, 30)} />
    </g>
    <Solid d={bar(160, 40, 132, 32)} fill={orange} />
    <Solid d={post(304, 64, 32, 108)} fill={orange} />
    <Solid d={post(302, 194, 32, 108)} fill={orange} />
  </>,
  // Two bats leaning in, one ball between them.
  e9: () => <>
    {[{ x: 116, turn: 48 }, { x: 384, turn: -48 }].map(({ x, turn }) => <g key={x} transform={`rotate(${turn} ${x} 190)`}>
      <Solid d={`M${x - 20} 246h40l-4 26v92a16 16 0 0 1-32 0v-92Z`} fill={sun} far={18} />
      <Solid d={`M${x} 98c48 0 80 36 80 84 0 40-28 62-52 72H${x - 28}c-24-10-52-32-52-72 0-48 32-84 80-84Z`} fill={ink} />
      <path d={`M${x - 28} 254h56`} stroke={sun} strokeWidth="12" />
    </g>)}
    <Ball x={250} y={96} r={32} />
  </>,
  // A throw, with the ball at its very top.
  m1: () => <>
    {[22, 58, 96, 138, 184, 362, 408, 446].map((x) => <circle key={x} cx={x} cy={84 + (x - 272) ** 2 * .0042} r="10" fill={white} />)}
    <Ball x={272} y={84} r={38} />
  </>,
  // Coming down to the ground: one ball just touching it.
  m2: () => <>
    {[36, 90, 144, 196, 246, 292].map((x) => <circle key={x} cx={x} cy={60 + (x - 40) ** 2 * (220 / 300 ** 2)} r="10" fill={white} />)}
    <Line d="M16 314H466" width={10} />
    <Ball x={340} y={280} r={30} />
    <Line d="M390 292l30-14M378 260l18-24M290 298l-24-8" color={sun} width={6} />
  </>,
  // One square cut into four, one piece pulled away.
  m3: () => <>
    <Solid d={box(72, 82, 128, 128, 4)} />
    <Solid d={box(72, 216, 128, 128, 4)} />
    <Solid d={box(206, 216, 128, 128, 4)} />
    <Solid d={box(246, 40, 128, 128, 4)} fill={sun} />
  </>,
  // A parabola folded down its middle.
  m4: () => <>
    <Line d="M240 36V336" color={sun} width={4} dash="6 14" />
    <Line d={plot((x) => 310 - (x - 240) ** 2 * .0077, 60, 240)} width={6} />
    <Line d={plot((x) => 310 - (x - 240) ** 2 * .0077, 240, 420)} width={6} dash="6 16" faint={.7} />
    <Ball x={100} y={159} r={24} />
    <Ball x={380} y={159} r={24} />
  </>,
  // One line cuts twice, one touches once, one misses.
  m5: () => <>
    <Line d="M34 150H446M34 270H446M34 328H446" color={sun} width={5} />
    <Line d={plot((x) => 270 - (x - 240) ** 2 * .008, 84, 396)} />
    <Ball x={240 - Math.sqrt(120 / .008)} y={150} r={15} />
    <Ball x={240 + Math.sqrt(120 / .008)} y={150} r={15} />
    <Ball x={240} y={270} r={15} />
  </>,
  // Each block half the height of the one before, going down past the line.
  m6: () => <>
    {[0, 1, 2, 3, 4].map((i) => <Solid key={i} d={box(34 + i * 84, 320 - 248 * .5 ** i, 68, 248 * .5 ** i, 4)} far={21} />)}
    <Line d="M14 274H466" color={sun} width={5} dash="14 12" />
  </>,
  // Tea going cold: the curve flattens above room temperature.
  m7: () => <>
    <Line d="M184 312H466" color={sun} width={5} dash="14 12" />
    <Line d={plot((x) => 294 - 224 * Math.exp(-(x - 196) / 76), 196, 462)} color={orange} width={7} />
    <Line d="M60 176c-22-28 20-44 0-78M108 176c-22-28 20-44 0-78" />
    <path d="M134 218c70-10 70 68-12 66" fill="none" stroke={white} strokeWidth="17" strokeLinecap="round" />
    <Solid d="M28 198H140V254C140 290 118 306 84 306S28 290 28 254Z" />
    <path d="M28 212H140" stroke={orange} strokeWidth="6" />
  </>,
  // Two equal stacks, level on a balance.
  m8: () => <>
    {[58, 318].flatMap((x) => [100, 160, 220].map((y) => <Solid key={`${x}-${y}`} d={box(x, y, 104, 54, 6)} fill={y === 100 ? sun : white} far={18} />))}
    <Solid d="M240 290 276 346H204Z" far={18} />
    <Solid d={box(30, 276, 420, 16, 8)} far={12} />
  </>,
  // Five bars, each 0.8 of the one before.
  m9: () => <>
    {[0, 1, 2, 3, 4].map((i) => <Solid key={i} d={box(34 + i * 86, 320 - 250 * .8 ** i, 64, 250 * .8 ** i, 4)} fill={i ? white : sun} far={21} />)}
  </>,
  // The same factor above and below, both struck through.
  m10: () => <>
    {[34, 214].map((y) => <g key={y}>
      <Solid d={box(150, y, 180, 112, 14)} />
      <circle cx="204" cy={y + 56} r="23" fill={ink} />
      <path d={`M276 ${y + 32}l28 46h-56Z`} fill={ink} />
    </g>)}
    <Line d="M108 180H372" width={12} />
    <Line d="M142 134 340 46M142 314l198-88" color={orange} width={13} />
  </>,
  // A radius into the upper left, and its drop to the axis.
  m11: () => <>
    <Line d="M54 190H426M240 4V356" width={3} />
    <circle cx="240" cy="190" r="140" fill="none" stroke={white} strokeWidth="6" />
    <Line d={`M240 190L${240 + 140 * Math.cos(140 * Math.PI / 180)} ${190 - 140 * Math.sin(140 * Math.PI / 180)}`} color={sun} width={8} />
    <Line d={`M${240 + 140 * Math.cos(140 * Math.PI / 180)} ${190 - 140 * Math.sin(140 * Math.PI / 180)}V190`} color={orange} width={9} />
    <Ball x={240 + 140 * Math.cos(140 * Math.PI / 180)} y={190 - 140 * Math.sin(140 * Math.PI / 180)} r={18} fill={white} />
  </>,
  // One height, two angles.
  m12: () => <>
    <circle cx="240" cy="200" r="140" fill="none" stroke={white} strokeWidth="6" />
    <Line d={`M${240 - 140 * Math.sqrt(3) / 2} 130L240 200L${240 + 140 * Math.sqrt(3) / 2} 130`} color={sun} />
    <Line d="M46 130H434" />
    <Ball x={240 - 140 * Math.sqrt(3) / 2} y={130} r={20} />
    <Ball x={240 + 140 * Math.sqrt(3) / 2} y={130} r={20} />
  </>,
  // A level balance: a round weight and a square one.
  m13: () => <>
    <Solid d={box(230, 80, 20, 238, 6)} far={18} />
    <Solid d="M178 338 208 308H272L302 338Z" far={15} />
    <Line d="M90 88 40 232M90 88l50 144M390 88l-50 144M390 88l50 144" width={4} />
    <Solid d={box(76, 76, 328, 20, 10)} far={15} />
    <Ball x={90} y={192} r={42} fill={sun} />
    <Solid d={box(352, 156, 76, 76, 6)} fill={orange} far={24} />
    <Solid d={box(26, 232, 128, 16, 8)} far={15} />
    <Solid d={box(326, 232, 128, 16, 8)} far={15} />
  </>,
  // A river, a tree on the far bank, a baseline on the near one and two sight lines.
  m14: () => <>
    <path d="M0 150C80 132 160 168 240 150S400 134 480 152V246C400 228 320 262 240 244S80 228 0 246Z" className="prop-tint" />
    <Line d="M82 320 258 74M410 320 258 74" color={sun} width={5} dash="12 12" />
    <Solid d={box(248, 100, 20, 60, 4)} fill={ink} far={18} />
    <Solid d="M258 -18 298 44H280L312 104H204L236 44H218Z" fill={sun} />
    <Line d="M82 320H410" width={8} />
    <Ball x={82} y={320} r={15} />
    <Ball x={410} y={320} r={15} />
  </>,
  // The swinging side reaches the ground in two places.
  m15: () => <>
    <Line d="M14 300H466" width={6} />
    <Line d={`M240 100L${240 - Math.sqrt(230 ** 2 - 200 ** 2)} 300`} color={sun} width={8} dash="12 16" />
    <Line d={`M60 300 240 100`} width={10} />
    <Line d={`M240 100L${240 + Math.sqrt(230 ** 2 - 200 ** 2)} 300`} color={sun} width={10} />
    <Ball x={240 + Math.sqrt(230 ** 2 - 200 ** 2)} y={300} r={17} />
    <circle cx={240 - Math.sqrt(230 ** 2 - 200 ** 2)} cy="300" r="15" fill="none" stroke={orange} strokeWidth="6" />
    <Ball x={240} y={100} r={15} fill={white} />
  </>,
  // Three separate pieces that never touch the two walls.
  m16: () => <>
    <Line d="M160 14V346M320 14V346" color={sun} width={5} dash="14 14" />
    <Line d={piece(14, 240 - 80 * (1 + Math.sqrt(37)) / 6)} width={7} />
    <Line d={piece(240 - 80 * (-1 + Math.sqrt(37)) / 6, 240 + 80 * (-1 + Math.sqrt(37)) / 6)} width={7} />
    <Line d={piece(240 + 80 * (1 + Math.sqrt(37)) / 6, 466)} width={7} />
  </>,
  // A ball goes into a box and a different one comes out.
  m17: () => <>
    <Line d="M20 190H120M360 190H458M430 162l28 28-28 28" width={8} />
    <Solid d={box(132, 76, 216, 216, 18)} far={30} />
    <circle cx="240" cy="184" r="62" fill={sun} />
    <path d="M206 184h68M240 150v68" stroke={ink} strokeWidth="12" strokeLinecap="round" />
    <Ball x={60} y={190} r={28} />
    <Solid d={box(376, 164, 50, 50, 6)} fill={sun} far={15} />
  </>,
  // A wheel, and the wave its rim draws.
  m18: () => <>
    <circle cx="110" cy="180" r="92" fill="none" stroke={white} strokeWidth="8" />
    <Line d={`M110 180L${110 + 92 * Math.cos(Math.PI / 4)} ${180 - 92 * Math.sin(Math.PI / 4)}`} color={sun} width={8} />
    <Line d={plot((x) => 180 - 92 * Math.sin((x - 226) / 240 * Math.PI * 2 + Math.PI / 4), 226, 470)} width={10} />
    <Line d={`M${110 + 92 * Math.cos(Math.PI / 4)} ${180 - 92 * Math.sin(Math.PI / 4)}H226`} color={sun} width={5} dash="12 12" />
    <Ball x={110 + 92 * Math.cos(Math.PI / 4)} y={180 - 92 * Math.sin(Math.PI / 4)} r={19} />
    <Ball x={226} y={180 - 92 * Math.sin(Math.PI / 4)} r={19} />
  </>,
  // The plain wave, and the same one squeezed and stretched.
  m19: () => <>
    <Line d="M14 190H466" width={3} />
    <Line d={plot((x) => 190 - 54 * Math.sin((x - 20) / 440 * Math.PI * 2), 20, 460)} width={7} dash="16 16" />
    <Line d={plot((x) => 190 - 140 * Math.sin((x - 20) / 440 * Math.PI * 4), 20, 460)} color={sun} width={11} />
    <Ball x={75} y={50} r={19} />
  </>,
  // A big wheel on its stand, with one seat at the bottom.
  m20: () => <>
    <Line d="M240 160 150 344H330Z" width={9} />
    <circle cx="240" cy="160" r="138" fill="none" stroke={white} strokeWidth="9" />
    <Line d={Array.from({ length: 4 }, (_, i) => { const t = i * Math.PI / 4, c = 138 * Math.cos(t), s = 138 * Math.sin(t); return `M${240 - c} ${160 - s}L${240 + c} ${160 + s}`; }).join('')} width={4} />
    {[1, 2, 3, 4, 5, 6, 7].map((i) => { const t = Math.PI / 2 + i * Math.PI / 4; return <Solid key={i} d={circle(240 + 138 * Math.cos(t), 160 + 138 * Math.sin(t), 17)} fill={sun} far={12} />; })}
    <Ball x={240} y={298} r={26} />
  </>,
  // A two-row screen with one lit block still sitting where it shouldn't.
  e10: () => <>
    <Solid d={box(22, 86, 436, 190, 16)} fill={ink} />
    {[0, 1].map((row) => Array.from({ length: 8 }, (_, i) => <path key={`${row}${i}`} d={box(48 + i * 49, 112 + row * 72, 40, 60, 4)} fill={row === 0 && i < 5 ? white : row === 0 && i === 5 ? orange : '#2b3c6e'} />))}
  </>,
  // Two dice, one still in the air.
  e11: () => <>
    <Solid d={box(60, 166, 164, 164, 24)} />
    {[[104, 210], [180, 210], [142, 248], [104, 286], [180, 286]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="15" fill={ink} />)}
    <g transform="rotate(18 340 130)">
      <Solid d={box(268, 58, 144, 144, 22)} fill={sun} />
      {[[306, 96], [340, 130], [374, 164]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="14" fill={ink} />)}
    </g>
    <Line d="M232 44l-22-18M222 86H192" width={6} />
  </>,
  // One loop: a battery, a resistor and a lit lamp.
  e13: () => <>
    <Line d="M110 84H370V286H110Z" width={11} />
    <Solid d={box(58, 118, 104, 134, 12)} />
    <Solid d={box(88, 92, 44, 26, 4)} fill={ink} />
    <Solid d={box(182, 52, 124, 62, 10)} fill={sun} />
    {[210, 238, 266].map((x) => <path key={x} d={box(x, 52, 11, 62, 0)} fill={ink} />)}
    <Solid d={circle(370, 190, 48)} fill={orange} />
  </>,
  // Two buttons, one pressed, under a light made of three colours.
  e14: () => <>
    {[[190, 112, orange], [290, 112, sun], [240, 62, white]].map(([x, y, fill]) => <Solid key={String(x)} d={circle(Number(x), Number(y), 50)} fill={String(fill)} />)}
    {[96, 268].map((x, i) => <g key={x}>
      <Solid d={box(x, 218, 116, 100, 14)} />
      <circle cx={x + 58} cy="268" r={i ? 34 : 26} fill={i ? orange : ink} />
    </g>)}
  </>,
  // Two knobs turned to different places, and one lit lamp.
  e12: () => <>
    {[124, 356].map((x, i) => <g key={x}>
      <Solid d={circle(x, 236, 88)} />
      <path d={`M${x} 236L${x + (i ? 58 : -44)} ${236 - (i ? 20 : 48)}`} stroke={ink} strokeWidth="18" strokeLinecap="round" />
      <Solid d={circle(x, 74, 32)} fill={i ? sun : ink} far={15} />
    </g>)}
    <Line d="M356 24V8M404 50l14-10M308 50l-14-10" color={sun} width={7} />
  </>,
};

export function DayPicture({ id }: { id: string }) {
  const draw = pictures[id];
  return draw ? <svg className={`day-picture picture-${id}`} viewBox="0 0 480 360" aria-hidden="true" focusable="false">{draw()}</svg> : null;
}
