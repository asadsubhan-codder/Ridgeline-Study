import type { StudyState } from '../domain/study';
import { rankFor, ranks, totalXp, xpBySource } from '../domain/xp';
import { Icon } from '../ui/icons';

const ridge = [
  'M4 27h22l-9-7H9Z', 'M5 27h22L16 7Zm5-7h12M8 24h16', 'M5 27 16 9l11 18Zm7-5 4-6 4 6Z',
  'M3 26 12 13l5 6 5-10 7 17Z', 'M4 27 16 6l12 21ZM12 13l4 4 4-4', 'M4 27 16 8l12 19ZM16 8V2h9l-3 3H16',
];

const sources = [
  ['fresh', 'Solved unaided'], ['return2', 'First return'], ['return7', 'Second return'], ['sheet', 'Lesson worksheet'],
  ['habit', 'Habits'], ['workout', 'Workouts'], ['focus', 'Focus blocks'],
] as const;

export function Climb({ state }: { state: StudyState }) {
  const xp = totalXp(state.events);
  const { current, next } = rankFor(xp);
  const earned = xpBySource(state.events);
  return <main className="screen inner-screen" id="main-content" tabIndex={-1}>
    <header className="page-heading"><h1>Climb</h1></header>
    <div className="feature-grid">
      <section className="feature-section" aria-labelledby="ranks-heading"><h2 id="ranks-heading">Rank ladder</h2>
        <p className="quiet">{xp} XP earned{next ? `. ${next.xp - xp} XP to ${next.name}.` : '.'}</p>
        <ol className="plain-list ranks">{ranks.map((rank, index) => <li key={rank.name} className={xp >= rank.xp ? 'rank-earned' : ''} aria-current={rank.name === current.name ? 'step' : undefined}>
          <span className="rank-emblem"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" aria-hidden="true"><path d={ridge[index]} /></svg></span>
          <div><h3>{rank.name}</h3>{rank.name === current.name && <p className="quiet">Current rank</p>}</div>
          <span>{rank.xp} XP{xp >= rank.xp && <Icon name="check" />}</span>
        </li>)}</ol>
      </section>
      <section className="feature-section" aria-labelledby="xp-heading"><h2 id="xp-heading">Where your XP came from</h2>
        <dl className="xp-sources">{sources.map(([kind, label]) => <div key={kind}><dt>{label}</dt><dd>{earned[kind]} XP</dd></div>)}</dl>
      </section>
    </div>
  </main>;
}
