import { around, cast, turned } from './cast';
import { boxIds, type BoxState } from './engine';

const stateNames: Record<BoxState, string> = { empty: 'not started', pencil: 'in pencil', solid: 'solid' };

const tilt = 9, far = 96;
const sheet = turned(0, 0, 390, 500, tilt);
const view = around(sheet, far);

/** Five boxes to a row. */
const across = 5, wide = 57, high = 78, mid = wide / 2;
/** Pencil hatching: straight diagonals cut to fit the box. */
const hatch = [28, 49, 70, 91, 112].map((c) => `M${Math.max(6, c - high + 6)} ${Math.min(high - 6, c - 6)}L${Math.min(wide - 6, c - 6)} ${Math.max(6, c - wide + 6)}`).join('');

/** The Math exam paper lying on the table, one box for each kind of question. */
export function Paper({ boxes, today }: { boxes: Record<string, BoxState>; today?: string }) {
  const count = (state: BoxState) => boxIds.filter((id) => boxes[id] === state).length;
  const label = `Your Math paper: ${boxIds.length} boxes. ${count('solid')} solid, ${count('pencil')} in pencil, ${count('empty')} empty.${today ? ` Today’s box is number ${boxIds.indexOf(today) + 1}.` : ''}`;
  return <svg className="exam-paper" viewBox={view} role="img" aria-label={label}>
    <path className="paper-shadow cast" d={cast(sheet, far)} />
    <g className="settle">
      <g transform={`rotate(${tilt})`}>
        <rect className="paper-sheet" width="390" height="500" />
        <text className="paper-title" x="32" y="62">Math</text>
        <text className="paper-date" x="32" y="91">Practice paper</text>
        {boxIds.map((id, i) => {
          const x = 32 + (i % across) * 67.25, y = 118 + Math.floor(i / across) * 90;
          const done = boxes[id] !== 'empty';
          return <g key={id} transform={`translate(${x} ${y})`}>
            {/* Finished today: the box presses onto the table and its shadow snaps in. */}
            {id === today && done && <rect className="box-shadow snap" x="7" y="7" width={wide} height={high} rx="4" />}
            <g className={`paper-box ${boxes[id]}${id === today ? ' today' : ''}${id === today && done ? ' press' : ''}`}>
              <title>{`Box ${i + 1}: ${stateNames[boxes[id]]}`}</title>
              <rect width={wide} height={high} rx="4" />
              {boxes[id] === 'pencil' && <path className="scribble" d={hatch} />}
              {boxes[id] === 'solid' && <path className="box-tick" d={`M${mid - 17} 40l12 12 22-27`} />}
              {boxes[id] === 'empty' && <text x={mid} y="49">{i + 1}</text>}
              {id === today && <rect className="box-ring" x="-6" y="-6" width={wide + 12} height={high + 12} rx="9" />}
            </g>
          </g>;
        })}
      </g>
    </g>
  </svg>;
}
