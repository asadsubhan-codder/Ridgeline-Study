import { useState, type FormEvent } from 'react';
import { activeHabits, activeWorkout, routines, secondsLeft, trainingWeek, type Move, type Routine, type Workout } from '../domain/activity';
import type { StudyState } from '../domain/study';
import { formatDay } from '../domain/time';
import { ActivityError, timerText, useActivityAction } from '../ui/activity';
import { Icon } from '../ui/icons';

function Habits({ state, now }: { state: StudyState; now: Date }) {
  const habits = activeHabits(state, now);
  const [editing, setEditing] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const { busy, error, run } = useActivityAction();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    const id = editing === 'new' || !editing ? crypto.randomUUID() : editing;
    if (await run({ kind: 'saveHabit', id, title })) { setEditing(null); setTitle(''); }
  }
  return <section className="feature-section" aria-labelledby="habit-heading">
    <h2 id="habit-heading">Habits</h2>
    {habits.length === 0 && <p className="quiet">Add a habit you want to keep track of.</p>}
    <ul className="plain-list">{habits.map((habit) => <li className="habit-row" key={habit.id}>
      {habit.done ? <span className="habit-done"><Icon name="check" />{habit.title}<span className="quiet">Done</span></span>
        : <button className="habit-check" disabled={busy} onClick={() => void run({ kind: 'habitDone', id: habit.id })}><span className="habit-circle" />{habit.title}</button>}
      <button className="secondary" onClick={() => { setEditing(habit.id); setTitle(habit.title); }} aria-label={`Edit ${habit.title}`}>Edit</button>
    </li>)}</ul>
    {editing ? <form className="personal-form" onSubmit={submit}>
      <label>Habit name<input value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={90} autoFocus /></label>
      <div className="actions"><button className="primary" disabled={busy}>Save habit</button><button className="secondary" type="button" onClick={() => setEditing(null)}>Cancel</button>
        {editing !== 'new' && <button className="secondary" type="button" disabled={busy} onClick={async () => { if (await run({ kind: 'archiveHabit', id: editing })) setEditing(null); }}>Archive habit</button>}</div>
    </form> : <button className="secondary add-habit" onClick={() => { setEditing('new'); setTitle(''); }}><Icon name="plus" />Add a habit</button>}
    <ActivityError error={error} />
  </section>;
}

const amounts = (move: Move, sets: readonly { reps: number }[]) => `${sets.map(({ reps }) => reps).join(', ')} ${move.unit ?? 'reps'}`;
const target = ({ sets, amount, unit, perSide }: Move) => `${sets > 1 || !unit ? `${sets} × ` : ''}${amount}${unit === 'seconds' ? ' s' : unit === 'minutes' ? ' min' : ''}${perSide ? ' per side' : ''}`;

function Moves({ routine }: { routine: Routine }) {
  return <ul className="routine-moves">{routines[routine].moves.map((move) => <li key={move.id}><span>{move.title}</span><span>{target(move)}</span></li>)}</ul>;
}

function WorkoutLog({ workout, state, now }: { workout: Workout; state: StudyState; now: Date }) {
  const { busy, error, run } = useActivityAction();
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const rest = state.activity?.restUntil;
  const left = rest ? secondsLeft(rest, now) : 0;
  async function logSet(event: FormEvent<HTMLFormElement>, move: string) {
    event.preventDefault();
    const reps = Number(new FormData(event.currentTarget).get('reps'));
    await run({ kind: 'workoutSet', workoutId: workout.id, set: { id: crypto.randomUUID(), move, reps } });
  }
  return <>
    <h3>{routines[workout.routine].title}</h3>
    <ul className="plain-list movements">{routines[workout.routine].moves.map((move) => {
      const sets = workout.sets.filter((set) => set.move === move.id);
      return <li key={move.id}>
        <div><h4>{move.title}</h4><p className="move-target">Goal: {target(move)}</p><p className="quiet">{move.cue}</p>
          {sets.length > 0 && <p className="logged-sets">{move.unit === 'minutes' ? 'Logged' : `${sets.length} ${sets.length === 1 ? 'set' : 'sets'}`}: {amounts(move, sets)}</p>}</div>
        <form className="set-form" onSubmit={(event) => void logSet(event, move.id)}>
          <label>{move.unit === 'minutes' ? 'Minutes' : move.unit === 'seconds' ? 'Seconds' : 'Reps'}<input type="number" name="reps" min={1} max={100} step={1} defaultValue={move.amount} required aria-label={`${move.unit === 'minutes' ? 'Minutes' : move.unit === 'seconds' ? 'Seconds' : 'Reps'} for ${move.title}`} /></label>
          <button className="secondary" disabled={busy}>{move.unit === 'minutes' ? 'Log walk' : 'Log set'}</button>
        </form>
      </li>;
    })}</ul>
    {routines[workout.routine].weights && <div className="rest-row"><div><h3>Rest timer</h3><p className="quiet" role={rest && left === 0 ? 'status' : undefined}>{left > 0 ? timerText(left) : rest ? 'Rest complete' : '1 minute'}</p></div>
      <button className="secondary" disabled={busy} onClick={() => void run({ kind: left > 0 ? 'clearRest' : 'startRest' })}>{left > 0 ? 'Cancel rest' : 'Start rest'}</button></div>}
    <div className="actions"><button className="primary" disabled={busy || !workout.sets.length} onClick={() => void run({ kind: 'finishWorkout', id: workout.id })}>Finish workout</button>
      {confirmDiscard ? <><button className="secondary" disabled={busy} onClick={() => void run({ kind: 'discardWorkout', id: workout.id })}>Discard logged sets</button><button className="secondary" onClick={() => setConfirmDiscard(false)}>Keep workout</button></>
        : <button className="secondary" onClick={() => setConfirmDiscard(true)}>Discard workout</button>}
    </div>
    <ActivityError error={error} />
  </>;
}

export function Train({ state, now }: { state: StudyState; now: Date }) {
  const active = activeWorkout(state);
  const history = (state.activity?.workouts ?? []).filter((workout) => workout.finished).toReversed();
  const { busy, error, run } = useActivityAction();
  const week = trainingWeek(state, now);
  const today = week.find((item) => item.today)!;
  const start = (routine: Routine) => void run({ kind: 'startWorkout', routine, id: crypto.randomUUID() });
  return <main className="screen inner-screen" id="main-content" tabIndex={-1}>
    <header className="page-heading"><h1>Train</h1></header>
    <div className="feature-grid train-grid">
      <Habits state={state} now={now} />
      <section className="feature-section" aria-labelledby="workout-heading">
        <h2 id="workout-heading">Training plan</h2>
        {active ? <WorkoutLog key={active.id} workout={active} state={state} now={now} /> : <>
          <section className="today-plan" aria-labelledby="today-plan-heading">
            <p className="quiet">Today, about {routines[today.routine].minutes} min</p>
            <h3 id="today-plan-heading">{routines[today.routine].title}</h3>
            <Moves routine={today.routine} />
            {today.done ? <p className="habit-done"><Icon name="check" />You trained today</p>
              : <div className="actions"><button className="primary" disabled={busy} onClick={() => start(today.routine)}>Start today’s plan</button>
                {routines[today.routine].weights && <button className="secondary" disabled={busy} onClick={() => start('simple')}>Only have {routines.simple.minutes} min</button>}</div>}
          </section>
          <h3>Your week</h3>
          <ul className="plain-list week-plan">{week.map(({ day, routine, done, today: isToday }) => <li key={day}><details>
            <summary><span>{formatDay(day, { weekday: 'long' })}</span><span>{routines[routine].title}</span><span className="week-state">{done ? <><Icon name="check" />Done</> : isToday ? 'Today' : `${routines[routine].minutes} min`}</span></summary>
            <Moves routine={routine} />
            {!isToday && <button className="secondary" disabled={busy} aria-label={`Do ${routines[routine].title} today`} onClick={() => start(routine)}>Do this one today</button>}
          </details></li>)}</ul>
          <p className="quiet">Weights are for a pair of 8 kg dumbbells. Stop each set while you could still do 2 more good reps. When 8 feels easy, build up to 12, then add a third set. Leave a day between weight days. Stop if something hurts sharply or you feel dizzy.</p>
        </>}
        <ActivityError error={error} />
        {history.length > 0 && <section className="workout-history" aria-labelledby="history-heading"><h3 id="history-heading">Workout history</h3>
          <ul className="plain-list">{history.map((workout) => <li key={workout.id}><details>
            <summary>{routines[workout.routine].title} on {formatDay(workout.finished!, { month: 'short', day: 'numeric' })}</summary>
            {routines[workout.routine].moves.map((move) => {
              const sets = workout.sets.filter((set) => set.move === move.id);
              return sets.length ? <p key={move.id}>{move.title}: {amounts(move, sets)}</p> : null;
            })}
          </details></li>)}</ul>
        </section>}
      </section>
    </div>
  </main>;
}
