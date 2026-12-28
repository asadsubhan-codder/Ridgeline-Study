import { Component, lazy, Suspense, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { useLiveQuery } from 'dexie-react-hooks';
import '@fontsource-variable/overpass';
import './styles.css';
import { lessonCatalog } from './data/content';
import { readStudy, updateActivity } from './data/db';
import { secondsLeft } from './domain/activity';
import { subjects } from './domain/subjects';
import { Learn } from './screens/Learn';
import { Train } from './screens/Train';
import { Focus } from './screens/Focus';
import { Climb } from './screens/Climb';
import { Settings } from './screens/Settings';
import { Icon, type IconName } from './ui/icons';
import { Home } from './path/Home';
import { More } from './path/More';
import { Library } from './path/Library';
import { Plan } from './path/Plan';
import './claude.css';
import './path/path.css';

const Lesson = lazy(() => import('./screens/Lesson').then(({ Lesson: screen }) => ({ default: screen })));
const Session = lazy(() => import('./path/Session').then(({ Session: screen }) => ({ default: screen })));
const PaperScreen = lazy(() => import('./path/PaperScreen').then(({ PaperScreen: screen }) => ({ default: screen })));
// Sample settings for every model, only while developing.
const Models = import.meta.env.DEV ? lazy(() => import('./path/Models')) : undefined;
const KeeperScreen = lazy(() => import('./path/KeeperScreen').then(({ KeeperScreen: screen }) => ({ default: screen })));
const Timed = lazy(() => import('./path/Timed').then(({ Timed: screen }) => ({ default: screen })));
const WeakScreen = lazy(() => import('./path/WeakScreen').then(({ WeakScreen: screen }) => ({ default: screen })));
const Questions = lazy(() => import('./path/Questions').then(({ Questions: screen }) => ({ default: screen })));

const observeHash = (changed: () => void) => {
  window.addEventListener('hashchange', changed);
  return () => window.removeEventListener('hashchange', changed);
};
const readHash = () => window.location.hash;
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const observeMotion = (changed: () => void) => {
  motion.addEventListener('change', changed);
  return () => motion.removeEventListener('change', changed);
};
const readMotion = () => motion.matches;

function useClock(deadline: number) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const refresh = () => setNow(new Date());
    let timer = 0;
    const tick = () => {
      refresh();
      const remaining = deadline - Date.now();
      timer = window.setTimeout(tick, remaining > 0 ? Math.min(remaining, 1000) : 30_000);
    };
    tick();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [deadline]);
  return now;
}

function App() {
  const hash = useSyncExternalStore(observeHash, readHash);
  const deviceReduced = useSyncExternalStore(observeMotion, readMotion);
  const [, page, key] = hash.split('/');
  const saved = useLiveQuery(readStudy);
  const nav = [{ id: 'today', label: 'Today', icon: 'today' }, { id: 'plan', label: 'Plan', icon: 'calendar' }, { id: 'library', label: 'Library', icon: 'learn' }, { id: 'more', label: 'More', icon: 'more' }] as const;
  const active = page === 'lesson' || page === 'learn' || page === 'library' ? 'library' : page === 'plan' ? 'plan' : ['more', 'train', 'focus', 'climb', 'settings'].includes(page) ? 'more' : 'today';
  const focus = saved?.data.activity?.focus;
  const reduced = deviceReduced || !!saved?.data.activity?.reduceMotion;
  const now = useClock(Math.max(focus?.endsAt ?? 0, saved?.data.activity?.restUntil ?? 0));
  const focusDone = !!focus && secondsLeft(focus.endsAt, now) === 0;

  useEffect(() => {
    if (focus && focusDone) void updateActivity({ kind: 'focusFinish', id: focus.id }, now).catch(() => {});
  }, [focus, focusDone, now]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [hash]);

  const lessons = saved ? lessonCatalog(saved.data.personal) : [];
  const lesson = page === 'lesson' ? lessons.find(({ id }) => id === key) : undefined;
  const full = (page === 'models' && !!Models) || page === 'go' || page === 'paper' || page === 'keeper' || page === 'timer' || page === 'weak' || page === 'fix' || page === 'unit1' || page === 'one' || page === 'old';
  const selected = subjects.find((subject) => subject.id === key)?.id ?? 'math';

  if (full) return <div className="app" data-reduced={reduced ? 'true' : undefined}>
    {!saved ? <p role="status" className="opening">Opening…</p> : <Suspense fallback={<p role="status" className="opening">Opening…</p>}>
      {page === 'models' && Models ? <Models /> : page === 'go' ? <Session id={key} state={saved.data} now={now} /> : page === 'unit1' ? <Questions key="unit1" count={3} first state={saved.data} /> : page === 'fix' ? <Questions key="fix" count={3} fix state={saved.data} /> : page === 'weak' ? <WeakScreen state={saved.data} /> : page === 'timer' ? <Timed /> : page === 'keeper' ? <KeeperScreen state={saved.data} now={now} /> : page === 'paper' ? <PaperScreen id={key} state={saved.data} now={now} /> : <Questions key={page} count={page === 'one' ? 1 : 3} state={saved.data} />}
    </Suspense>}
  </div>;

  // Old lesson screens wear the colour of their subject.
  const shellWorld = (page === 'learn' && selected === 'engineering') || lesson?.subject === 'engineering' ? 'eng' : undefined;

  return <div className="app shell" data-world={shellWorld} data-reduced={reduced ? 'true' : undefined}>
    <a className="skip-link" href="#main-content" onClick={(event) => {
      event.preventDefault();
      document.getElementById('main-content')?.focus();
    }}>Skip to content</a>
    <header className="topbar">
      <a className="brand" href="#/today" aria-label="Ridgeline, today"><span className="brand-ball" />Ridgeline</a>
      <nav aria-label="Main navigation">
        {nav.map(({ id, label, icon }) => <a key={id} href={`#/${id}`} aria-current={active === id ? 'page' : undefined}><Icon name={icon satisfies IconName} />{label}</a>)}
      </nav>
    </header>
    <div className="content">
      {!saved ? <main id="main-content" tabIndex={-1} className="screen inner-screen"><p role="status" className="quiet">Opening your study plan…</p></main>
        : page === 'lesson' ? lesson ? <Suspense fallback={<main className="screen inner-screen"><p role="status">Opening lesson…</p></main>}><Lesson key={lesson.id} lesson={lesson} lessons={lessons} state={saved.data} revision={saved.revision} now={now} /></Suspense>
          : <main id="main-content" tabIndex={-1} className="screen inner-screen"><h1>Lesson unavailable</h1><a className="primary" href="#/library">Open Library</a></main>
        : page === 'library' || (page === 'learn' && selected !== 'english' && selected !== 'cooking') ? <Library lessons={lessons} state={saved.data} now={now} />
        : page === 'learn' ? <Learn selected={selected} lessons={lessons} state={saved.data} now={now} />
        : page === 'train' ? <Train state={saved.data} now={now} />
        : page === 'focus' ? <Focus lessons={lessons} state={saved.data} now={now} />
        : page === 'climb' ? <Climb state={saved.data} />
        : page === 'settings' ? <Settings state={saved.data} />
        : page === 'plan' ? <Plan state={saved.data} now={now} />
        : page === 'more' ? <More />
        : <Home state={saved.data} now={now} />}
    </div>
  </div>;
}

class StorageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <main className="inner-screen screen"><h1>Ridgeline couldn’t open</h1><p>Check that this browser allows local storage for this site, then reload.</p><button className="primary" onClick={() => window.location.reload()}>Reload</button></main>;
    return this.props.children;
  }
}

// Asks the browser not to clear saved progress when the device runs low on space.
void navigator.storage?.persist?.().catch(() => undefined);
createRoot(document.getElementById('root')!).render(<StorageBoundary><App /></StorageBoundary>);
