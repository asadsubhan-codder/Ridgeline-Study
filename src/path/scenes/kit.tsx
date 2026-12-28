import { useRef, type PointerEvent, type ReactNode } from 'react';
import type { Scene } from '../types';

export interface SceneProps { scene: Scene; onSeen: () => void }

export const num = (value: unknown, fallback: number) => typeof value === 'number' && Number.isFinite(value) ? value : fallback;
export const nums = (value: unknown, fallback: readonly number[]) => Array.isArray(value) && value.every((item) => typeof item === 'number') ? value as number[] : fallback;
export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
/** Short numbers with a real minus sign. */
export const say = (value: number, places = 2) => String(Number(value.toFixed(places)) || 0).replace('-', '−');

export function Slider({ label, value, min, max, step = 1, show, onChange }: { label: string; value: number; min: number; max: number; step?: number; show?: string; onChange: (value: number) => void }) {
  return <label className="slider">
    <span>{label}{show !== undefined && <b>{show}</b>}</span>
    <input type="range" min={min} max={max} step={step} value={value} aria-valuetext={show} onChange={(event) => onChange(Number(event.target.value))} />
  </label>;
}

/**
 * A drawing in a 480 wide box, its controls underneath and a spoken summary.
 * The drawing can be dragged with a mouse or a finger; the controls do the same job from the keyboard.
 */
export function Model({ height = 340, boxed, onDrag, controls, says, over, children }: { height?: number; /** Cut off whatever reaches past the drawing. */ boxed?: boolean; onDrag?: (x: number, y: number) => void; controls?: ReactNode; says: string; /** Buttons laid over spots in the drawing, placed with `spot`. */ over?: ReactNode; children?: ReactNode }) {
  const dragging = useRef(false);
  function drag(event: PointerEvent<SVGSVGElement>) {
    if (!dragging.current || !onDrag) return;
    const box = event.currentTarget.getBoundingClientRect();
    const scale = Math.min(box.width / 480, box.height / height);
    onDrag((event.clientX - box.left - (box.width - 480 * scale) / 2) / scale, (event.clientY - box.top - (box.height - height * scale) / 2) / scale);
  }
  return <div className="model">
    {children && (() => {
      const drawing = <svg className={[onDrag && 'draggable', boxed && 'boxed'].filter(Boolean).join(' ') || undefined} viewBox={`0 0 480 ${height}`} aria-hidden="true"
        onPointerDown={(event) => { if (!onDrag) return; dragging.current = true; event.currentTarget.setPointerCapture(event.pointerId); drag(event); }}
        onPointerMove={drag} onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }}>{children}</svg>;
      return over ? <div className="spots" style={{ aspectRatio: `480 / ${height}` }}>{drawing}{over}</div> : drawing;
    })()}
    {controls && <div className="controls">{controls}</div>}
    <p className="visually-hidden" role="status">{says}</p>
  </div>;
}

/** Where a button sits over a drawing, from its place in the 480 wide box. */
export const spot = (x: number, y: number, height: number) => ({ left: `${x / 4.8}%`, top: `${y / height * 100}%` });

export interface View { x: (value: number) => number; y: (value: number) => number; backX: (px: number) => number; backY: (py: number) => number }

/** A plain graph area: axes through zero and a faint grid. */
export function frame(x0: number, x1: number, y0: number, y1: number, height = 340): View {
  return {
    x: (value) => 20 + (value - x0) / (x1 - x0) * 440, y: (value) => height - 16 - (value - y0) / (y1 - y0) * (height - 32),
    backX: (px) => x0 + (px - 20) / 440 * (x1 - x0), backY: (py) => y0 + (height - 16 - py) / (height - 32) * (y1 - y0),
  };
}

const ticks = (low: number, high: number) => {
  const step = [1, 2, 5, 10, 20, 50, 100].find((item) => (high - low) / item <= 14) ?? 200;
  return Array.from({ length: Math.floor(high / step) - Math.ceil(low / step) + 1 }, (_, i) => (Math.ceil(low / step) + i) * step);
};

export function Grid({ view, x0, x1, y0, y1 }: { view: View; x0: number; x1: number; y0: number; y1: number }) {
  return <g>
    {ticks(x0, x1).map((value) => <path key={`x${value}`} className="grid" d={`M${view.x(value)} ${view.y(y0)}V${view.y(y1)}`} />)}
    {ticks(y0, y1).map((value) => <path key={`y${value}`} className="grid" d={`M${view.x(x0)} ${view.y(value)}H${view.x(x1)}`} />)}
    <path className="axis" d={`M${view.x(x0)} ${view.y(clamp(0, y0, y1))}H${view.x(x1)}M${view.x(clamp(0, x0, x1))} ${view.y(y0)}V${view.y(y1)}`} />
  </g>;
}

/** A curve, cut where it leaves the box or jumps. */
export function curve(view: View, f: (x: number) => number, x0: number, x1: number, y0: number, y1: number): string {
  let path = '', down = false;
  for (let i = 0; i <= 240; i++) {
    const x = x0 + (x1 - x0) * i / 240, y = f(x);
    if (!Number.isFinite(y) || y < y0 || y > y1) { down = false; continue; }
    path += `${down ? 'L' : 'M'}${view.x(x).toFixed(1)} ${view.y(y).toFixed(1)}`;
    down = true;
  }
  return path;
}
