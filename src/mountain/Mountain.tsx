import { lazy, Suspense, useState, type ComponentType } from 'react';
import { subjects } from '../domain/subjects';
import { formatDay } from '../domain/time';
import { climberAt, descents, facets, height, lanternsOn, stars, summits, trailPart, trails, width, type Point } from './terrain';

/** `before` is what the ridge looked like the last time it was seen. When it is set, the new piece is walked once. */
export interface MountainProps { progress: readonly number[]; lanterns: readonly number[]; position: number; before?: { progress: readonly number[]; position: number }; reduced: boolean }
export type SceneProps = MountainProps & { onReady: (value: boolean) => void; onWalk: (value: boolean) => void };
const Mountain3D = lazy<ComponentType<SceneProps>>(() => import('./Mountain3D').catch(() => ({ default: () => null })));
const coords = (points: readonly Point[]) => points.map(([x, y]) => `${x},${y}`).join(' ');

function Still({ progress, lanterns, position }: Pick<MountainProps, 'progress' | 'lanterns' | 'position'>) {
  const [x, y] = climberAt(position);
  return <svg className="ridge-layer" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <radialGradient id="lantern-haze">
        <stop stopColor="#ffc283" stopOpacity=".8" /><stop offset="1" stopColor="#ff8a5c" stopOpacity="0" />
      </radialGradient>
    </defs>
    {facets.map(({ points, color }, i) => <polygon key={i} points={coords(points)} fill={color} stroke={color} strokeWidth=".65" />)}
    {descents.map((points, i) => <polyline key={`down-${i}`} points={coords(points)} fill="none" stroke="#738cac" strokeOpacity=".62" strokeWidth="1.8" strokeDasharray="3 5" />)}
    {trails.map((trail, index) => <g key={index} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <polyline points={coords(trail)} stroke="#738cac" strokeOpacity=".62" strokeWidth="1.8" strokeDasharray="3 5" />
      <polyline points={coords(trailPart(index, progress[index]))} stroke={subjects[index].tint} strokeWidth="2.7" />
      {lanternsOn(index, progress[index], lanterns[index]).map(([lx, ly], i) => <circle key={i} cx={lx} cy={ly} r="2.3" fill="#ffd9a0" stroke="none" />)}
      <circle cx={trail.at(-1)![0]} cy={trail.at(-1)![1]} r="4" fill={progress[index] === 1 ? '#ffc857' : '#192f52'} stroke={progress[index] === 1 ? '#ffe5a7' : subjects[index].tint} strokeWidth="1.5" />
    </g>)}
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="4" cy="0" rx="36" ry="19" fill="url(#lantern-haze)" opacity=".6" />
      <circle cx="6" cy="-11" r="25" fill="url(#lantern-haze)" />
      <path d="M0 -11 -2 -6 -5 -1 M0 -10 1 -5 4 -1" fill="none" stroke="#192844" strokeWidth="3" strokeLinecap="round" />
      <path d="M-1 -14 Q-5 -11 -3 -7 L2 -7 4 -12Z" fill="#e38d55" stroke="#472d30" strokeWidth="1" />
      <circle cx="1" cy="-16" r="3.2" fill="#ffe1ae" />
      <circle cx="6" cy="-11" r="2" fill="#fff1c4" />
    </g>
  </svg>;
}

export function Mountain(props: MountainProps) {
  const [ready, setReady] = useState(false);
  const [walking, setWalking] = useState(false);
  return <div className={walking ? 'mountain is-walking' : 'mountain'} aria-hidden="true">
    <svg className="ridge-layer stars" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      {stars.map(({ x, y, r, opacity }, i) => <circle key={i} cx={x} cy={y} r={r} opacity={opacity} fill={i % 5 ? '#d0e3ff' : '#ffe3cf'} />)}
    </svg>
    <div className={ready ? 'ridge-fallback is-covered' : 'ridge-fallback'}><Still {...props} /></div>
    <Suspense fallback={null}><Mountain3D {...props} onReady={setReady} onWalk={setWalking} /></Suspense>
    <div className="summit-labels">{subjects.map((subject, i) => {
      const [x, y] = summits[i];
      return <span key={subject.id} className={props.progress[i] === 1 ? 'summit-label summit-earned' : 'summit-label'} style={{ left: `${x / width * 100}%`, top: `${y / height * 100}%` }}>
        <strong>{subject.id === 'engineering' ? <><span className="summit-full-name">{subject.name}</span><span className="summit-short-name">Comp eng</span></> : subject.name}</strong>
      </span>;
    })}</div>
  </div>;
}
