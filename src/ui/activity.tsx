import { useRef, useState } from 'react';
import { updateActivity } from '../data/db';
import type { ActivityAction } from '../domain/activity';

export function useActivityAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const locked = useRef(false);
  async function run(action: ActivityAction) {
    if (locked.current) return false;
    locked.current = true;
    setBusy(true);
    setError('');
    try { await updateActivity(action, new Date()); return true; }
    catch { setError('Your change couldn’t be saved. Try again.'); return false; }
    finally { locked.current = false; setBusy(false); }
  }
  return { busy, error, run };
}

export function timerText(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function ActivityError({ error }: { error: string }) {
  return error ? <p role="alert" className="error">{error}</p> : null;
}
