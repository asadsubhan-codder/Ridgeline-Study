import { useEffect, useRef, useState, type CSSProperties } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { asset, mistakeLabels, mistakePrompts, type LessonContent } from '../data/content';
import { lessonChecks } from '../data/checks';
import { CheckLesson } from './CheckLesson';
import { ReviewCheck } from './ReviewCheck';
import { updateStudy } from '../data/db';
import { secondsLeft } from '../domain/activity';
import { hasMistakeChoice, initialDraft, lessonStatus, mistakes, nextStudy, steps, type Round, type Step, type StudyAction, type StudyState } from '../domain/study';
import { subjectById } from '../domain/subjects';
import { formatDay, localDate } from '../domain/time';
import { lessonPassXp } from '../domain/xp';
import { Icon } from '../ui/icons';
import { timerText } from '../ui/activity';

const labels: Record<Step, string> = {
  try: 'Try one first', follow: 'Follow the example', practice: 'Solve with less help', mark: 'Mark your work', redo: 'Redo the hard part', fresh: 'Try it from memory',
};

export function Videos({ videos }: { videos: LessonContent['videos'] }) {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  if (!videos.length) return <p className="quiet no-video">This lesson has no video. Use your class notes to follow a worked example.</p>;
  const video = videos[selected];
  const params = new URLSearchParams({ autoplay: '1', ...(video.start ? { start: String(video.start) } : {}), ...(video.end ? { end: String(video.end) } : {}) });
  return <div className="videos">
    {playing ? <iframe className="video-frame" title={video.title} src={`https://www.youtube-nocookie.com/embed/${video.id}?${params}`} referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      : <button className="video-button video-preview" onClick={() => setPlaying(true)} aria-label={`Play video: ${video.title}`}>
        <span className="play-mark"><Icon name="play" /></span><span><strong>{video.title}</strong><small>{video.author}</small></span>
      </button>}
    <div className="video-controls">
      {videos.length > 1 && <label>Video <select value={selected} onChange={(event) => { setSelected(Number(event.target.value)); setPlaying(false); }}>
        {videos.map((option, i) => <option key={`${option.id}:${option.start ?? 0}`} value={i}>{option.title}</option>)}
      </select></label>}
      <a className="text-link" href={`https://www.youtube.com/watch?v=${video.id}${video.start ? `&t=${video.start}s` : ''}`} target="_blank" rel="noreferrer">Open on YouTube</a>
    </div>
  </div>;
}

export function MathText({ text }: { text: string }) {
  return <>{text.split(/\$([^$]+)\$/).map((piece, index) => index % 2
    ? <span key={index} dangerouslySetInnerHTML={{ __html: katex.renderToString(piece, { throwOnError: false, trust: false, output: 'htmlAndMathml' }) }} />
    : piece)}</>;
}

function Documents({ lesson, showSolutions }: { lesson: LessonContent; showSolutions: boolean }) {
  const [solutions, setSolutions] = useState(false);
  const [failed, setFailed] = useState(false);
  const path = showSolutions && solutions ? lesson.solutions : lesson.worksheet;
  if (!path) return null;
  const label = showSolutions && solutions ? 'Solutions' : 'Worksheet';
  return <section className="documents" aria-label="Lesson PDF">
    <header><h2>{label}</h2><div className="document-actions">
      {showSolutions && lesson.solutions && <button className="secondary" onClick={() => { setFailed(false); setSolutions(!solutions); }}>{solutions ? 'Worksheet' : 'Show solutions'}</button>}
    </div></header>
    {failed ? <p className="quiet" role="status">The PDF preview couldn’t load.</p> : <iframe key={path} className="pdf-frame" title={`${lesson.title} ${label.toLowerCase()}`} src={`${asset(path)}#navpanes=0&view=FitH`} onError={() => setFailed(true)} />}
    <div className="pdf-fallback"><a className="text-link" href={asset(path)} target="_blank" rel="noreferrer">Open PDF</a><span className="quiet">Use this link if the preview is blank.</span></div>
  </section>;
}

/** Extra practice on a finished lesson. Nothing here is saved, so it can't undo the pass. */
function PracticeAgain({ lesson }: { lesson: LessonContent }) {
  const [turn, setTurn] = useState(1);
  const [shown, setShown] = useState(false);
  const rounds: Round[] = ['fresh', 'return2', 'return7'];
  const problem = lesson.fresh(rounds[turn % 3], 1 + Math.floor(turn / 3), null);
  return <div className="lesson-workspace has-documents"><section className="lesson-task">
    <h2>Practise again</h2>
    <p>Do as many as you like. The lesson stays done.</p>
    <div className="problem"><MathText text={problem.prompt} /></div>
    {shown && <div className="worked-answer" role="status"><h3>Worked answer</h3><p><MathText text={problem.solution} /></p></div>}
    <div className="actions">{shown ? <button className="primary" onClick={() => { setTurn(turn + 1); setShown(false); }}>Another problem</button> : <button className="primary" onClick={() => setShown(true)}>I tried it. Show the answer</button>}</div>
    <h3>Watch again</h3><Videos videos={lesson.videos} />
    {lesson.ideas?.length ? <details className="answer-disclosure"><summary>Key ideas</summary><ul className="key-ideas">{lesson.ideas.map((idea) => <li key={idea}><MathText text={idea} /></li>)}</ul></details> : null}
    {lesson.olderWorksheet && <p className="older-worksheet"><a className="text-link" href={asset(lesson.olderWorksheet)} target="_blank" rel="noreferrer">Older worksheet</a></p>}
  </section>{lesson.worksheet && <Documents lesson={lesson} showSolutions />}</div>;
}

interface LessonProps { lesson: LessonContent; lessons: LessonContent[]; state: StudyState; revision: number; now: Date }

export function Lesson(props: LessonProps) {
  const check = lessonChecks[props.lesson.id];
  const status = lessonStatus(props.state, props.lesson.id);
  const reviewDue = status.kind === 'return' && status.due <= localDate(props.now);
  if (!check) return <StepLesson {...props} />;
  return reviewDue ? <ReviewCheck key={status.round} lesson={props.lesson} check={check} state={props.state} revision={props.revision} round={status.round} />
    : <CheckLesson lesson={props.lesson} check={check} state={props.state} />;
}

function StepLesson({ lesson, lessons, state, revision, now }: { lesson: LessonContent; lessons: LessonContent[]; state: StudyState; revision: number; now: Date }) {
  const status = lessonStatus(state, lesson.id);
  const draft = state.drafts[lesson.id] ?? initialDraft;
  const subject = subjectById[lesson.subject];
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [award, setAward] = useState<{ xp: number; next?: LessonContent }>();
  const [again, setAgain] = useState(false);
  const pendingRef = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const phase = status.kind === 'return' ? status.round : draft.step;
  const reveal = draft.revealed;
  const active = status.kind === 'new' || status.kind === 'learning' || (status.kind === 'return' && status.due <= localDate(now));
  const round: Round = status.kind === 'return' ? status.round : 'fresh';
  const problem = lesson.fresh(round, draft.attempt, draft.mistake);
  const hasDocuments = active && status.kind !== 'return' && ['follow', 'practice', 'mark', 'redo'].includes(draft.step) && lesson.worksheet;
  const focus = state.activity?.focus;
  const chosen = hasMistakeChoice(draft);
  const stepIndex = steps.indexOf(draft.step);

  useEffect(() => { heading.current?.focus(); }, [phase, active]);

  async function act(action: StudyAction) {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setError('');
    try {
      const at = new Date();
      const updated = await updateStudy(lesson.id, action, at, revision);
      if (action.kind === 'pass' && updated) {
        const next = nextStudy(lessons, updated, at);
        setAward({ xp: lessonPassXp(round), next: lessons.find(({ id }) => id === next?.lesson.id) });
      }
    }
    catch { setError('Your progress couldn’t be saved. Try again.'); }
    finally { pendingRef.current = false; setPending(false); }
  }

  return <main className="screen inner-screen lesson-screen" id="main-content" tabIndex={-1} style={{ '--subject': subject.tint } as CSSProperties}>
    <a className="back-link" href={`#/learn/${subject.id}`}><Icon name="back" />{subject.name}</a>
    <header className="page-heading lesson-heading"><h1>{lesson.title}</h1><p>{lesson.description}</p></header>
    {focus?.lessonId === lesson.id && <a className="focus-inline" href="#/focus"><Icon name="focus" />Focus timer <strong role="timer">{timerText(secondsLeft(focus.endsAt, now))}</strong></a>}
    {active && status.kind !== 'return' && <><ol className="lesson-steps" aria-label="Lesson steps">
      {steps.map((step, i) => <li key={step} aria-current={draft.step === step ? 'step' : undefined} className={i < steps.indexOf(draft.step) ? 'step-done' : ''}>
        <span>{i < steps.indexOf(draft.step) ? <Icon name="check" /> : i + 1}</span>{labels[step]}
      </li>)}
    </ol><div className="lesson-step-compact">
      <p>Step {stepIndex + 1} of {steps.length}: {labels[draft.step]}</p>
      <div className="lesson-step-bar" aria-hidden="true">{steps.map((step, i) => <span key={step} className={i <= stepIndex ? 'step-reached' : undefined} />)}</div>
    </div></>}
    {!active && again ? <PracticeAgain lesson={lesson} /> : <div className={hasDocuments ? 'lesson-workspace has-documents' : 'lesson-workspace'}>
      <section className="lesson-task">
        {!active ? <>
          <span className="task-symbol"><Icon name={status.kind === 'learned' ? 'check' : 'calendar'} /></span>
          <h2 ref={heading} tabIndex={-1}>{status.kind === 'learned' ? 'Learned' : 'Review scheduled'}</h2>
          {status.kind === 'return' && <p>Come back {formatDay(status.due, { weekday: 'long', month: 'long', day: 'numeric' })} for a fresh problem on paper.</p>}
          {status.kind === 'learned' && <p>You solved fresh problems without help on three separate days.</p>}
          {award && <p className="lesson-award" role="status">+{award.xp} XP earned</p>}
          <div className="actions">
            {award?.next && <a className="primary" href={`#/lesson/${award.next.id}`}>Next: {award.next.title}</a>}
            {!lesson.id.startsWith('own-') && <button className="secondary" onClick={() => setAgain(true)}>Practise again</button>}
            <a className={award?.next ? 'secondary' : 'primary'} href="#/today">Back to Today</a>
          </div>
        </> : (status.kind === 'return' || draft.step === 'fresh') ? <>
          <p className="subject-name">{round === 'return2' ? 'First return' : round === 'return7' ? 'Second return' : 'Fresh problem'}</p>
          <h2 ref={heading} tabIndex={-1}>Try it from memory</h2>
          <p>Close your notes and show your work on paper. Compare answers after you’ve tried it.</p>
          <div className="problem"><MathText text={problem.prompt} /></div>
          {reveal ? <><div className="worked-answer" role="status"><h3>Check your work</h3><p><MathText text={problem.solution} /></p></div>
            <div className="actions"><button className="primary" disabled={pending} onClick={() => void act({ kind: 'pass' })}>I solved it unaided</button><button className="secondary" disabled={pending} onClick={() => void act({ kind: 'retry' })}>I need another try</button></div></>
            : <button className="primary" disabled={pending} onClick={() => void act({ kind: 'reveal' })}>I tried it. Show the answer</button>}
        </> : <>
          <h2 ref={heading} tabIndex={-1}>{labels[draft.step]}</h2>
          {draft.step === 'try' && <><p>Take a first pass on paper before you look at the explanation.</p><div className="problem"><MathText text={lesson.first.prompt} /></div></>}
          {draft.step === 'follow' && <>
            <details className="answer-disclosure first-answer"><summary>Check your first answer</summary><p><MathText text={lesson.first.solution} /></p></details>
            <Videos key={lesson.id} videos={lesson.videos} />
          </>}
          {draft.step === 'practice' && <><p>Try this on paper before looking up the steps.</p><div className="problem"><MathText text={lesson.practice.prompt} /></div></>}
          {draft.step === 'mark' && <>
            <p>Compare your steps with the worked answer. Tag the first place you went wrong.</p>
            <div className="problem"><MathText text={lesson.practice.prompt} /></div>
            <div className="worked-answer"><h3>Worked answer</h3><p><MathText text={lesson.practice.solution} /></p></div>
            <fieldset className="mistake-choices"><legend>First mistake</legend>{[...mistakes, null].map((mistake) => <button className="secondary" type="button" key={mistake ?? 'none'} disabled={pending} aria-pressed={chosen && draft.mistake === mistake} onClick={() => void act({ kind: 'mistake', mistake })}>{mistake ? mistakeLabels[mistake] : 'No mistake'}</button>)}</fieldset>
          </>}
          {draft.step === 'redo' && <><p>{draft.mistake ? mistakePrompts[draft.mistake] : 'Cover the worked answer. Redo the difficult step or explain your method in one sentence.'}</p><div className="problem"><MathText text={lesson.practice.prompt} /></div></>}
          <button className="primary" disabled={pending || (draft.step === 'mark' && !chosen)} onClick={() => void act({ kind: 'advance' })}>{({ try: 'I’ve tried it', follow: 'Practise on paper', practice: 'Mark my work', mark: chosen && draft.mistake === null ? 'Try a fresh problem' : 'Redo the hard part', redo: 'Try a fresh problem' } as const)[draft.step]}</button>
          {draft.step === 'follow' && <>
            {lesson.ideas?.length ? <details className="answer-disclosure" open={!lesson.worksheet}><summary>Key ideas</summary><ul className="key-ideas">{lesson.ideas.map((idea) => <li key={idea}><MathText text={idea} /></li>)}</ul></details> : null}
            {lesson.worksheet && <a className="text-link phone-pdf" href={asset(lesson.worksheet)} target="_blank" rel="noreferrer">Open the worksheet</a>}
            {lesson.olderWorksheet && <p className="older-worksheet"><a className="text-link" href={asset(lesson.olderWorksheet)} target="_blank" rel="noreferrer">Older worksheet</a><span>New worksheet coming</span></p>}
          </>}
        </>}
        {error && <p className="error" role="alert">{error}</p>}
      </section>
      {hasDocuments && <Documents key={lesson.id} lesson={lesson} showSolutions={draft.step === 'mark'} />}
    </div>}
  </main>;
}
