import { useRef, useState, type ChangeEvent } from 'react';
import { replaceStudy } from '../data/db';
import { parseBackup, type Backup } from '../data/schema';
import { emptyState, type StudyState } from '../domain/study';
import { localDate } from '../domain/time';
import { ActivityError, useActivityAction } from '../ui/activity';

export function Settings({ state }: { state: StudyState }) {
  const [candidate, setCandidate] = useState<Backup>();
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const backupPicker = useRef<HTMLInputElement>(null);
  const motion = useActivityAction();

  function download() {
    const now = new Date();
    const blob = new Blob([JSON.stringify({ app: 'ridgeline', version: 1, savedAt: now.toISOString(), data: state }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ridgeline-${localDate(now)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    setCandidate(undefined);
    setMessage('');
    setError('');
    if (!file) return;
    setWorking(true);
    try { setCandidate(parseBackup(await file.text())); }
    catch { setError('This file is not a valid Ridgeline backup. Your current data is safe.'); }
    finally { setWorking(false); }
  }

  async function replace(data: StudyState, success: string) {
    setWorking(true);
    setError('');
    setMessage('');
    try {
      await replaceStudy(data);
      setCandidate(undefined);
      setConfirmReset(false);
      setMessage(success);
    } catch { setError('The change couldn’t be saved. Try again.'); }
    finally { setWorking(false); }
  }

  return <main className="screen inner-screen" id="main-content" tabIndex={-1}>
    <header className="page-heading"><h1>Settings</h1></header>
    <div className="settings-sections">
      <section className="feature-section" aria-labelledby="motion-heading"><h2 id="motion-heading">Motion</h2>
        <label className="setting-toggle"><input type="checkbox" checked={state.activity?.reduceMotion ?? false} disabled={motion.busy} onChange={(event) => void motion.run({ kind: 'motion', reduce: event.target.checked })} />Reduce mountain motion</label>
        <p className="quiet">Ridgeline also follows your device’s reduced-motion setting.</p>
        <ActivityError error={motion.error} />
      </section>
      <section className="feature-section" aria-labelledby="backup-heading"><h2 id="backup-heading">Backup</h2>
        <p className="quiet">Download a copy of your progress, habits and workouts. Restoring a backup replaces the data on this device.</p>
        <div className="actions">
          <button className="primary" onClick={download} disabled={working}>Export backup</button>
          <button className="secondary" type="button" onClick={() => backupPicker.current?.click()} disabled={working}>Import backup</button>
        </div>
        <input ref={backupPicker} hidden type="file" accept=".json,application/json" onChange={(event) => void choose(event)} disabled={working} />
        {candidate && <div className="confirm-panel"><p>Restore the backup from {new Date(candidate.savedAt).toLocaleDateString('en-CA')}?</p><div className="actions">
          <button className="primary" disabled={working} onClick={() => void replace(candidate.data, 'Backup restored.')}>Replace with this backup</button>
          <button className="secondary" disabled={working} onClick={() => setCandidate(undefined)}>Cancel import</button>
        </div></div>}
      </section>
      <section className="feature-section" aria-labelledby="reset-heading"><h2 id="reset-heading">Reset</h2>
        <p className="quiet">Erase local progress and settings. Export a backup first if you want to keep them.</p>
        <div className="actions">{confirmReset ? <>
          <button className="danger secondary" disabled={working} onClick={() => void replace(emptyState, 'Local data reset.')}>Erase all local data</button>
          <button className="secondary" disabled={working} onClick={() => setConfirmReset(false)}>Keep my data</button>
        </> : <button className="secondary" disabled={working} onClick={() => setConfirmReset(true)}>Reset data</button>}</div>
      </section>
      <ActivityError error={error} />
      {message && <p role="status">{message}</p>}
    </div>
  </main>;
}
