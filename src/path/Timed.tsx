/** One timed answer: a clock and nothing else. */
import { useEffect, useState } from 'react';
import { updatePath } from '../data/db';
import { localDate } from '../domain/time';
import { Sheet } from './Ask';
import { timedEvent, timedMinutes } from './engine';

// The start time is kept so a reload doesn't hand the minutes back.
const key = 'ridgeline-general-timer';
function startedAt() {
  const saved = Number(localStorage.getItem(key));
  if (saved && localDate(new Date(saved)) === localDate(new Date())) return saved;
  localStorage.setItem(key, String(Date.now()));
  return Date.now();
}

export function Timed() {
  const [start] = useState(startedAt);
  const [now, setNow] = useState(() => Date.now());
  const [error, setError] = useState('');
  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(tick);
  }, []);
  const left = Math.max(0, timedMinutes * 60 - Math.floor((now - start) / 1000));

  async function done() {
    const day = localDate(new Date());
    try {
      await updatePath((state) => state.events.some((event) => event.id === timedEvent) ? state : { ...state, events: [...state.events, { id: timedEvent, kind: 'sheet', day }] });
      localStorage.removeItem(key);
      window.location.hash = '#/today';
    } catch { setError('That couldn’t be saved. Try the button again.'); }
  }

  return <Sheet view="timer"><div className="column-one timed">
    <h1 tabIndex={-1}>{left ? 'One timed answer' : 'Time’s up.'}</h1>
    <p className="timed-clock" role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
    <p className="prompt">Choose a format before you begin. Phone away.</p>
    <button className="ball-button foot" type="button" onClick={() => void done()}>Done</button>
    {error && <p className="problem-note" role="alert">{error}</p>}
  </div></Sheet>;
}
