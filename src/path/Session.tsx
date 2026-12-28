import { useEffect, useRef, useState, type FormEvent } from 'react';
import { updatePath } from '../data/db';
import type { StudyState } from '../domain/study';
import { formatDay } from '../domain/time';
import { MathText, Videos } from '../screens/Lesson';
import { allSteps, codeTasks } from './all';
import { Bench } from './Bench';
import { BuildNight } from './BuildNight';
import { CodeBox } from './CodeBox';
import { Columns, Compare, figureOf, Sheet, Typed, useGiven, Verdict, Worked } from './Ask';
import { applyPath, boxes, builtParts, chancesUsed, coldQuestion, hasTask, nextAsking, secondChances, sessionLimit, stageOf, stagesFor, warmups, type PathAction, type StageName } from './engine';
import { Keeper } from './Keeper';
import { scenes } from './scenes';
import type { Step } from './types';
import { Paper } from './Paper';
import { paperLine } from './review';

function Choices({ options, button, onPick }: { options: readonly string[]; button: string; onPick: (choice: string) => void }) {
  const [choice, setChoice] = useState('');
  function submit(event: FormEvent) { event.preventDefault(); if (choice) onPick(choice); }
  return <form onSubmit={submit}>
    <fieldset className="choices"><legend className="visually-hidden">Choose one</legend>{options.map((option) => <label key={option}>
      <input type="radio" name="choice" checked={choice === option} onChange={() => setChoice(option)} /><span><MathText text={option} /></span>
    </label>)}</fieldset>
    <button className="ball-button foot" type="submit" disabled={!choice}>{button}</button>
  </form>;
}

const Heading = ({ children }: { children: string }) => <h1 tabIndex={-1}>{children}</h1>;

/** Small first letter inside a sentence, but HIGH, A and Ω stay as they are. */
const midSentence = (text: string) => /^[A-Z][a-z]/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text;

export function Session({ id, state, now }: { id: string; state: StudyState; now: Date }) {
  const step = allSteps.find((item) => item.id === id);
  if (!step) return <Sheet view="missing"><div className="column-one"><Heading>This step isn’t ready yet.</Heading><p>Nothing is lost. It will be waiting on your table.</p><a className="ball-button foot" href="#/today">Back to the table</a></div></Sheet>;
  return <StepSession key={step.id} step={step} state={state} now={now} />;
}

function StepSession({ step, state, now }: { step: Step; state: StudyState; now: Date }) {
  const record = state.path?.steps[step.id];
  const [given, keep] = useGiven();
  const [retry, setRetry] = useState<string>();
  const [warmShown, setWarmShown] = useState<string>();
  const [seen, setSeen] = useState(false);
  const [coded, setCoded] = useState(false);
  const [error, setError] = useState('');
  const since = useRef(Date.now());
  const busy = useRef(false);

  async function act(action: PathAction) {
    if (busy.current) return;
    busy.current = true;
    const at = new Date();
    const seconds = (at.getTime() - since.current) / 1000;
    try {
      await updatePath((current) => applyPath(current, action, at, seconds));
      since.current = at.getTime();
      setError('');
    } catch { setError('That couldn’t be saved. Try the button again.'); }
    finally { busy.current = false; }
  }

  // Starting, or coming back after saving and stopping.
  const needsBegin = !record || (!record.doneOn && !!state.path?.rest?.length);
  useEffect(() => {
    if (needsBegin) void act({ kind: 'begin', step: step.id, warm: record ? [] : warmups(allSteps, state, new Date(), step.subject).map((item) => item.id) });
  }, []);

  const world = step.subject === 'math' ? 'math' : 'eng';
  if (!record) return <Sheet view="opening" world={world}><div className="column-one"><p role="status">Laying out your sheet…</p>{error && <p className="problem-note" role="alert">{error}</p>}</div></Sheet>;

  const task = codeTasks[step.id];
  const stages = stagesFor(step, record, hasTask(step, !!task));
  const stage: StageName = record.doneOn ? 'done' : stageOf(step, record, hasTask(step, !!task));
  const next = () => stages[stages.indexOf(stage) + 1];
  const forward = () => next() === 'done' ? act({ kind: 'finish', step: step.id }) : act({ kind: 'stage', step: step.id, stage: next() });
  const progress = stages.indexOf(stage) / (stages.length - 1);
  const Scene = step.scene && scenes[step.scene.type];
  const onward = (label = 'Next') => <button className="ball-button foot" type="button" onClick={() => void forward()}>{label}</button>;

  let view: string = stage;
  let body;

  if (stage === 'warm') {
    const ids = record.warm!;
    const current = warmShown ?? ids.find((item) => !(`w:${item}` in record.marks));
    const cold = current ? coldQuestion(allSteps, state, current, record.startedOn) : undefined;
    const at = current ? ids.indexOf(current) : ids.length;
    const answered = current !== undefined && `w:${current}` in record.marks;
    view = `warm:${current}:${answered}`;
    const leave = () => { setWarmShown(undefined); if (ids.every((item) => `w:${item}` in record.marks || !coldQuestion(allSteps, state, item, record.startedOn))) void forward(); };
    body = !cold ? <Columns><Heading>Warm-up done.</Heading>{onward()}</Columns>
      : <Columns side={figureOf(cold.figure)}>
        <Heading>{at === 0 ? 'First, something you know' : at === ids.length - 1 ? 'Last warm-up' : 'One more from before'}</Heading>
        {answered ? <>
          <p className="prompt"><MathText text={cold.question.prompt} /></p>
          <Verdict right={record.marks[`w:${current}`]} />
          <Compare question={cold.question} given={given[cold.id]} />
          <Worked text={cold.question.solution} />
          <button className="ball-button foot" type="button" onClick={leave}>Next</button>
        </> : <Typed key={cold.id} question={cold.question} onAnswer={(right, typed) => {
          keep(cold.id, typed);
          setWarmShown(cold.id);
          void act({ kind: 'warm', step: step.id, question: cold.id, right });
        }} />}
      </Columns>;
  } else if (stage === 'guess') {
    const still = Scene ? <div className="at-rest" inert><Scene scene={step.scene!} onSeen={() => {}} /></div> : figureOf(step.problems[0]?.first.figure);
    body = <Columns side={still}><Heading>Guess first</Heading><p className="prompt">{step.guess.prompt}</p>
      <Choices options={step.guess.options} button="That’s my guess" onPick={async (guess) => { await act({ kind: 'guess', step: step.id, guess }); await forward(); }} />
    </Columns>;
  } else if (stage === 'touch') {
    const shown = seen || !Scene;
    body = <Columns side={Scene && <Scene scene={step.scene!} onSeen={() => setSeen(true)} />}>
      <Heading>{Scene ? 'Now try it' : 'Here’s what happens'}</Heading>
      {Scene && step.touch && <p className="prompt">{step.touch.ask}</p>}
      {shown && <div className="reveal" role="status">
        {step.touch && <p>{step.touch.saw}</p>}
        <p>{record.guess && <strong>{record.guess === step.guess.answer ? 'You guessed right. ' : `You guessed “${midSentence(record.guess)}”. `}</strong>}{step.guess.reveal}</p>
      </div>}
      {onward()}
    </Columns>;
  } else if (stage === 'clip') {
    const clip = step.clip!;
    const seconds = clip.end - clip.start;
    body = <Columns side={<Videos videos={[clip]} />}>
      <Heading>{clip.title}</Heading>
      <p className="prompt">Watch for {clip.look}</p>
      <p className="hint">{Math.floor(seconds / 60)} min {seconds % 60} s. It stops by itself.</p>
      {onward('I’ve watched it')}
    </Columns>;
  } else if (stage === 'p1' || stage === 'p2' || stage === 'p3') {
    const at = Number(stage[1]) - 1;
    const { first, again } = step.problems[at];
    const triedAgain = record.marks[again.id] !== undefined;
    const retrying = retry === again.id && !triedAgain;
    const problem = retrying || triedAgain ? again : first;
    const right = record.marks[problem.id];
    view = `${problem.id}:${right !== undefined}`;
    const canRetry = problem === first && right === false && !!again && chancesUsed(step, record) < secondChances;
    body = <Columns side={figureOf(problem.figure)}>
      <Heading>{problem.kind}</Heading>
      {right === undefined ? <Typed key={problem.id} question={problem} before={problem.start && <div className="started"><p>Already done for you:</p><ul>{problem.start.map((line) => <li key={line}><MathText text={line} /></li>)}</ul></div>}
        onAnswer={(answer, typed) => { keep(problem.id, typed); void act({ kind: 'mark', step: step.id, key: problem.id, right: answer }); }} />
        : <>
          <p className="prompt"><MathText text={problem.prompt} /></p>
          <Verdict right={right} />
          {!right && <><Compare question={problem} given={given[problem.id]} />{problem.slip && <p className="slip">{problem.slip}</p>}</>}
          <Worked text={problem.solution} />
          {canRetry ? <button className="ball-button foot" type="button" onClick={() => setRetry(again.id)}>Try one like it</button> : onward()}
        </>}
    </Columns>;
  } else if (stage === 'code') {
    // Lines checked here come first. Then the build, outside the app.
    const build = step.bench && (!task || coded);
    view = build ? 'bench' : 'code';
    body = build ? <Bench id={step.id} bench={step.bench!} onDone={() => void forward()} /> : <CodeBox task={task!} saved={state.path?.code?.[step.id]} onSave={(text) => void updatePath((current) => applyPath(current, { kind: 'code', step: step.id, text }, new Date())).catch(() => setError('Your code couldn’t be saved.'))}
      onDone={() => step.bench ? setCoded(true) : void forward()} onStop={async () => { await act({ kind: 'stop', step: step.id }); window.location.hash = '#/today'; }} />;
  } else if (stage === 'say') {
    const right = record.marks.say;
    view = `say:${right !== undefined}`;
    body = <Columns><Heading>Say it back</Heading><p className="prompt">{step.say.prompt}</p>
      {right === undefined ? <Choices options={step.say.options} button="Check" onPick={(choice) => void act({ kind: 'mark', step: step.id, key: 'say', right: choice === step.say.answer })} />
        : <><Verdict right={right} />{!right && <p className="slip">The better answer: {step.say.answer}.</p>}<p className="model">{step.say.model}</p>{onward('Finish')}</>}
    </Columns>;
  } else {
    const built = builtParts(state, now);
    const later = nextAsking(record.doneOn ?? record.startedOn);
    body = <Columns side={step.subject === 'math' ? <Paper boxes={boxes(allSteps, state)} today={step.id} /> : step.id === 'e9' ? <BuildNight state={state} now={now} /> : <div className="done-table"><Keeper built={built} filling={step.fills} compact /></div>}>
      <Heading>{step.done}</Heading>
      <p className="prompt">Got it today.{later && ` One quick check on ${formatDay(later, { weekday: 'long' })}.`}</p>
      {paperLine(step.id) && <p>{paperLine(step.id)}</p>}
      <p>{step.next}</p>
      <a className="ball-button foot" href="#/today">Back to the table</a>
    </Columns>;
  }

  return <Sheet view={view} world={world} progress={progress}>
    {body}
    {stage !== 'done' && (record.seconds ?? 0) >= sessionLimit && <p className="enough"><button type="button" onClick={async () => { await act({ kind: 'stop', step: step.id }); window.location.hash = '#/today'; }}>Save and stop. That counts.</button></p>}
    {error && <p className="problem-note" role="alert">{error}</p>}
  </Sheet>;
}
