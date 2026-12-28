import type { StudyState } from '../domain/study';
import { Sheet } from './Ask';
import { BuildNight } from './BuildNight';

export function KeeperScreen({ state, now }: { state: StudyState; now: Date }) {
  return <Sheet view="keeper" world="eng"><div className="column-one">
    <h1 tabIndex={-1}>Your scorekeeper</h1>
    <BuildNight state={state} now={now} />
    <a className="ball-button foot" href="#/today">Back to the table</a>
  </div></Sheet>;
}
