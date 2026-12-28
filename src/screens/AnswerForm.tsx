import { useState, type FormEvent } from 'react';
import { readNumber, type CheckQuestion } from '../data/checks';
import { MathText } from './Lesson';

export function AnswerForm({ question, problem, children, onAnswer }: { question: CheckQuestion; problem?: React.ReactNode; children: (ready: boolean) => React.ReactNode; onAnswer: (given: string[], button: string) => void }) {
  const [given, setGiven] = useState(() => question.parts.map(() => ''));
  const [touched, setTouched] = useState(false);
  const readable = question.parts.map((part, i) => 'options' in part || 'text' in part ? given[i].trim() !== '' : readNumber(given[i]) !== undefined);
  const ready = readable.every(Boolean);
  const picks = question.parts.every((part) => 'options' in part), letters = question.parts.some((part) => 'text' in part);
  const set = (i: number, value: string) => setGiven(given.map((old, at) => at === i ? value : old));
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready) { setTouched(true); return; }
    onAnswer(given, ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value ?? '');
  }
  return <form className="answer-form" onSubmit={submit} noValidate>
    {problem ?? <div className="problem"><MathText text={question.prompt} /></div>}
    <div className="answer-parts">{question.parts.map((part, i) => <label key={i}>
      {part.label ? <span><MathText text={part.label} /></span> : <span className="visually-hidden">number</span>}
      {'options' in part ? <select value={given[i]} onChange={(event) => set(i, event.target.value)}><option value="">?</option>{part.options.map((option) => <option key={option}>{option}</option>)}</select>
        : <input autoComplete="off" className={'text' in part ? 'letters' : undefined} value={given[i]} aria-invalid={touched && !readable[i]} onChange={(event) => set(i, event.target.value)} />}
    </label>)}</div>
    <p className={touched && !ready ? 'error' : 'quiet'} role={touched && !ready ? 'alert' : undefined}>{picks ? 'Choose an answer in every box.' : letters ? 'Fill in every box.' : touched && !ready ? 'Fill in every box with a number, such as -3, 0.5 or 1/2.' : 'Type numbers such as -3, 0.5 or 1/2.'}</p>
    {children(ready)}
  </form>;
}
