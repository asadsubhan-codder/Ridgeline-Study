import type { ReactNode } from 'react';
const links = [
  ['keeper', 'Scorekeeper', 'Play with what you’ve built so far.'],
  ['train', 'Train', 'Dumbbell workouts and daily habits.'],
  ['focus', 'Focus', 'A timer for one thing at a time.'],
  ['climb', 'Climb', 'The mountain, and the XP you’ve earned.'],
  ['settings', 'Settings', 'Backup, restore and motion.'],
] as const;

/** One drawn thing for each block. */
const objects: Record<(typeof links)[number][0], ReactNode> = {
  // The scorekeeper.
  keeper: <><rect className="solid" x="10" y="14" width="100" height="76" rx="10" /><path className="ink" d="M30 30h22v40H30ZM68 30h22v40H68Z" /><path className="ball-line" d="M36 36h10v28M74 36h10v28" /></>,
  // A dumbbell.
  train: <><rect className="solid" x="12" y="30" width="18" height="44" rx="5" /><rect className="solid" x="90" y="30" width="18" height="44" rx="5" /><rect className="solid" x="30" y="20" width="14" height="64" rx="5" /><rect className="solid" x="76" y="20" width="14" height="64" rx="5" /><rect className="solid" x="44" y="45" width="32" height="14" /></>,
  // A kitchen timer.
  focus: <><rect className="solid" x="49" y="4" width="22" height="14" rx="3" /><circle className="solid" cx="60" cy="58" r="40" /><path className="ball-fill" d="M60 58V26a32 32 0 0 1 28 48Z" /><circle className="ink" cx="60" cy="58" r="6" /></>,
  // The mountain.
  climb: <><path className="solid" d="M6 92 48 22l18 28 14-20 34 62Z" /><path className="ink" d="M48 22 62 44 54 41 46 49 40 38Z" /><circle className="ball-fill" cx="94" cy="18" r="12" /></>,
  // Three sliders.
  settings: <><rect className="solid" x="10" y="20" width="100" height="10" rx="5" /><rect className="solid" x="10" y="47" width="100" height="10" rx="5" /><rect className="solid" x="10" y="74" width="100" height="10" rx="5" /><circle className="ball-fill" cx="80" cy="25" r="13" /><circle className="ball-fill" cx="36" cy="52" r="13" /><circle className="ball-fill" cx="66" cy="79" r="13" /></>,
};

export function More() {
  return <main className="court-page" id="main-content" tabIndex={-1}><div className="court plain">
    <h1>More</h1>
    <ul className="more-links">{links.map(([id, name, about]) => <li key={id}><a href={`#/${id}`}><strong>{name}</strong><span>{about}</span><svg viewBox="0 0 120 100" aria-hidden="true">{objects[id]}</svg></a></li>)}</ul>
  </div></main>;
}
