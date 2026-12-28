import { useSyncExternalStore, type ReactNode } from 'react';
import { around, cast, turned } from './cast';
import { partIds, type PartId } from './engine';
import { segmentsFor } from './scenes/Digit';

const narrowQuery = typeof window === 'undefined' ? undefined : window.matchMedia('(max-width: 650px)');
const useNarrow = () => useSyncExternalStore((changed) => {
  narrowQuery?.addEventListener('change', changed);
  return () => narrowQuery?.removeEventListener('change', changed);
}, () => !!narrowQuery?.matches);

export const partNames: Record<PartId, string> = { eye: 'Eye', switch: 'Switch', brain: 'Brain', memory: 'Memory', referee: 'Referee', face: 'Face' };

type Box = readonly [x: number, y: number, width: number, height: number];
/** One device seen from above: an eye at each side, the two faces between them, four modules underneath. */
const eyes = [[62, 110], [378, 110]] as const;
const faces: readonly Box[] = [[128, 28, 88, 164], [224, 28, 88, 164]];
const faceLabel = [220, 224] as const;
const modules: Record<'switch' | 'brain' | 'memory' | 'referee', Box> = { switch: [18, 242, 198, 88], brain: [224, 242, 198, 88], memory: [18, 346, 198, 88], referee: [224, 346, 198, 88] };
const chassis = { width: 440, height: 454 };
const wires = 'M106 110H128M312 110H334M117 192V242M323 192V242';

/** Segments a to g of a digit drawn in a 64 by 112 box. */
const segments = ['M12 6h40', 'M58 12v38', 'M58 62v38', 'M12 106h40', 'M6 62v38', 'M6 12v38', 'M12 56h40'];
const lit = (digit: number) => 'abcdefg'.split('').map((segment) => segmentsFor[digit].includes(segment));

const icons = {
  switch: <><circle cx="0" cy="0" r="21" /><path d="M-30 0h18M-12-14v28M-12-6 9-19v-11M-12 6 9 19v11M9 19l-10-1M9 19 4 10" /></>,
  brain: <><rect x="-17" y="-17" width="34" height="34" rx="3" /><path d="M-9-17v-9M0-17v-9M9-17v-9M-9 17v9M0 17v9M9 17v9M-17-9h-9M-17 0h-9M-17 9h-9M17-9h9M17 0h9M17 9h9" /></>,
  memory: <path d="M-28-14h14v28h-14zM-12-14h14v28h-14zM4-14h14v28H4zM20-14h14v28H20z" />,
  referee: <><circle cx="7" cy="6" r="18" /><circle cx="7" cy="6" r="5" /><path d="M7-12h-35v14h17M10-18l4-9M22-13l8-7" /></>,
};

const round = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

export function Keeper({ built: own, today, filling, compact, score, spare }: { built: readonly PartId[]; today?: readonly string[]; filling?: readonly string[]; compact?: boolean;
  /** Both scores, when the scorekeeper is running. */ score?: readonly [number, number]; /** Parts standing in for ones not built yet. */ spare?: readonly PartId[] }) {
  const small = useNarrow() || !!compact;
  // A spare works, so it is drawn solid, and says what it is.
  const built = spare ? [...own, ...spare] : own;
  const name = (part: PartId) => spare?.includes(part) ? `${partNames[part]} (spare)` : partNames[part];
  const state = (part: PartId) => `part ${built.includes(part) ? 'built' : 'plan'}${today?.includes(part) ? ' today' : ''}${filling?.includes(part) && built.includes(part) ? ' filling' : ''}${spare?.includes(part) ? ' spare' : ''}`;
  const label = `The scorekeeper. ${built.length ? `Built: ${built.map((part) => partNames[part]).join(', ')}.` : 'Nothing is built yet.'} ${partIds.filter((part) => today?.includes(part)).map((part) => `Today: the ${partNames[part]}.`).join(' ')}`;
  // It lies tilted on the table. While it is being played with, it sits square.
  const tilt = score ? 0 : 9, far = score ? 36 : small ? 56 : 92;
  const outline = turned(0, 0, chassis.width, chassis.height, tilt);
  // Today's part stands up off the board; a part finished just now presses down onto it.
  const lift = (part: PartId, shape: (className: string) => ReactNode) => {
    const isToday = today?.includes(part), pressing = filling?.includes(part) && built.includes(part);
    return <>{(isToday || pressing) && shape(pressing ? 'raise snap' : 'raise')}</>;
  };
  return <svg className={small ? 'keeper small' : 'keeper'} viewBox={around(outline, far)} role="img" aria-label={label}>
    <path className="keeper-shadow cast" d={cast(outline, far)} />
    <g className="settle"><g transform={`rotate(${tilt})`}>
      <rect className="chassis" width={chassis.width} height={chassis.height} rx="22" />
      <path className="keeper-wires" d={wires} />
      <g className={state('eye')}>{eyes.map(([x, y], i) => <g key={i}>
        {lift('eye', (kind) => <path className={kind} d={round(x + 9, y + 9, 46)} />)}
        <g className="top">
          <circle className="body" cx={x} cy={y} r="46" />
          <circle className="detail iris" cx={x} cy={y} r="24" />
          <circle className="lit" cx={x} cy={y} r="11" />
        </g>
        <text className="out" x={x} y={y + 84}>{name('eye')}</text>
      </g>)}</g>
      <g className={state('face')}>
        {faces.map(([x, y, width, height], i) => <g key={i}>
          {lift('face', (kind) => <rect className={kind} x={x + 9} y={y + 9} width={width} height={height} rx="10" />)}
          <g className="top">
            <rect className="body" x={x} y={y} width={width} height={height} rx="10" />
            {(() => {
              const digits = String(score?.[i] ?? 0).slice(-2).split('');
              const size = digits.length > 1 ? .56 : 1;
              return digits.map((digit, place) => <g key={place} transform={`translate(${x + width / 2 + (place - (digits.length - 1) / 2) * 72 * size} ${y + height / 2}) scale(${size}) translate(-32 -56)`}>
                {segments.map((d, at) => <path key={d} className={lit(Number(digit))[at] ? 'segment on' : 'segment'} d={d} />)}
              </g>);
            })()}
          </g>
        </g>)}
        <text className="out" x={faceLabel[0]} y={faceLabel[1]}>{name('face')}</text>
      </g>
      {(Object.keys(icons) as (keyof typeof icons)[]).map((part) => {
        const [x, y, width, height] = modules[part];
        return <g key={part} className={state(part)}>
          {lift(part, (kind) => <rect className={kind} x={x + 9} y={y + 9} width={width} height={height} rx="12" />)}
          <g className="top">
            <rect className="body" x={x} y={y} width={width} height={height} rx="12" />
            <g className="detail" transform={`translate(${x + (part === 'memory' ? 36 : 40)} ${y + height / 2}) scale(${part === 'memory' ? .74 : .95})`}>{icons[part]}</g>
            <text className="module-name" x={x + 76} y={y + height / 2 + (spare?.includes(part) ? -3 : 10)}>{partNames[part]}</text>
            {spare?.includes(part) && <text className="module-name spare-tag" x={x + 76} y={y + height / 2 + 26}>spare</text>}
          </g>
        </g>;
      })}
    </g></g>
  </svg>;
}
