import type { Figure } from '../data/puzzles-sensors';

/** `at` keeps a label beside the part it names: 'left' of it, or sitting 'above' it. */
function Label({ x, y, width, at, children }: { x: number; y: number; width: number; at?: 'left' | 'above'; children: string }) {
  return <foreignObject x={x} y={y} width={width} height={65}>
    <div className="circuit-label" data-at={at}>{children}</div>
  </foreignObject>;
}

const Ground = ({ x, y }: { x: number; y: number }) => <path d={`M${x - 11} ${y}h22m-18 4h14m-11 4h8`} />;

/** A resistor box, or the LED symbol when the part is only an LED. */
const Part = ({ x, y, name }: { x: number; y: number; name: string }) => /^LED( [\d.]+ V)?$/.test(name)
  ? <path d={`M${x} ${y}v8m-10 0h20l-10 16zm0 16h20m-10 0v9 M${x + 14} ${y + 14}l9-7m-5 0h5v5 M${x + 14} ${y + 22}l9-7m-5 0h5v5`} />
  : <rect x={x - 6} y={y} width="12" height="33" />;

export function CircuitFigure({ figure }: { figure: Figure }) {
  const divider = figure.type === 'divider';
  const label = divider
    ? `Voltage divider. ${figure.supply} goes through ${figure.top} to the junction, then through ${figure.bottom} to ground. ${figure.out ?? 'Output'} is at the junction.${figure.load ? ` ${figure.load} also connects the junction to ground.` : ''}`
    : `NPN transistor. ${figure.input} goes through ${figure.base} to the base. ${figure.supply} goes through ${figure.load} to the collector. The emitter connects ${figure.emitter ? `through ${figure.emitter} to ground` : 'directly to ground'}. The collector node extends to the right. The emitter arrow points out.`;
  return <svg className="circuit-figure" viewBox="0 0 280 248" role="img" aria-label={label}>
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {divider ? <>
        <path d="M135 31v24m0 33v55m0 33v42 M135 103h118" />
        <Part x={135} y={55} name={figure.top} />
        <Part x={135} y={143} name={figure.bottom} />
        <circle cx="135" cy="103" r="2.5" fill="currentColor" />
        <circle cx="255" cy="103" r="2" />
        <Ground x={135} y={218} />
        {figure.load && <>
          <path d="M165 103v40m0 33v42" />
          <rect x="159" y="143" width="12" height="33" />
          <circle cx="165" cy="103" r="2.5" fill="currentColor" />
          <Ground x={165} y={218} />
        </>}
      </> : <>
        <path d="M163 31v22m0 33v24l-23 23m0-8v39m0-8 23 23 M23 145h32m38 0h47" />
        <path d="M163 104h90" />
        <circle cx="163" cy="104" r="2.5" fill="currentColor" />
        <circle cx="255" cy="104" r="2" />
        <Part x={163} y={53} name={figure.load} />
        <rect x="55" y="139" width="38" height="12" />
        <path d="m156 168 7 11-12-5z" fill="currentColor" />
        {figure.emitter ? <><path d="M163 179v7m0 26v10" /><rect x="157" y="186" width="12" height="26" /></>
          : <path d="M163 179v43" />}
        <Ground x={163} y={222} />
      </>}
    </g>
    <Label x={divider ? 146 : 174} y={8} width={102}>{figure.supply}</Label>
    {divider ? <>
      <Label x={7} y={39} width={113} at="left">{figure.top}</Label>
      <Label x={7} y={127} width={113} at="left">{figure.bottom}</Label>
      <Label x={177} y={108} width={99}>{figure.out ?? 'Output'}</Label>
      {figure.load && <Label x={180} y={155} width={96}>{figure.load}</Label>}
    </> : <>
      <Label x={194} y={60} width={84}>{figure.load}</Label>
      <Label x={180} y={111} width={96}>Collector</Label>
      <Label x={14} y={68} width={122} at="above">{figure.input}</Label>
      <Label x={52} y={156} width={90}>{figure.base}</Label>
      {figure.emitter && <Label x={177} y={178} width={99}>{figure.emitter}</Label>}
    </>}
  </svg>;
}
