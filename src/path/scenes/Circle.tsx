import { useState } from 'react';
import { Model, num, say, Slider, type SceneProps } from './kit';

const exact: Record<string, string> = { '0': '0', '0.5': '1/2', '0.707': '√2/2', '0.866': '√3/2', '1': '1' };
const value = (n: number) => {
  const size = String(Number(Math.abs(n).toFixed(3)));
  return `${n < -.0005 ? '−' : ''}${exact[size] ?? say(Math.abs(n))}`;
};

export default function Circle({ scene, onSeen }: SceneProps) {
  const show = Array.isArray(scene.show) ? scene.show as string[] : ['sin'];
  const [angle, setAngle] = useState(num(scene.start, 30));
  const rad = angle * Math.PI / 180;
  const cx = 160, cy = 170, r = 130;
  const at = (turn: number, size = r) => [cx + size * Math.cos(turn), cy - size * Math.sin(turn)] as const;
  const [px, py] = at(rad);
  const reference = angle % 180 <= 90 ? angle % 180 : 180 - angle % 180;
  const useCos = show.includes('cos') && !show.includes('sin');
  const partner = ((useCos ? 360 - angle : 180 - angle) % 360 + 360) % 360;
  const [qx, qy] = at(partner * Math.PI / 180);
  function move(next: number) {
    const turned = ((Math.round(next) % 360) + 360) % 360;
    setAngle(turned);
    if (turned > 90) onSeen();
  }
  const arc = (from: number, to: number, size: number) => {
    const [x1, y1] = at(from * Math.PI / 180, size), [x2, y2] = at(to * Math.PI / 180, size);
    return `M${x1} ${y1}A${size} ${size} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 0 : 1} ${x2} ${y2}`;
  };
  const near = angle <= 90 || angle > 270 ? (angle > 270 ? 360 : 0) : 180;
  return <Model onDrag={(x, y) => {
    const turn = Math.atan2(cy - y, x - cx) * 180 / Math.PI, round = Math.round(turn / 15) * 15;
    move(Math.abs(turn - round) < 4 ? round : turn);
  }}
    says={`Angle ${angle} degrees, related angle ${reference}. ${show.includes('sin') ? `Sine ${value(Math.sin(rad))}. ` : ''}${show.includes('cos') ? `Cosine ${value(Math.cos(rad))}. ` : ''}${show.includes('pair') ? `The partner angle is ${partner}.` : ''}`}
    controls={<Slider label="Angle" value={angle} min={0} max={359} show={`${angle}°`} onChange={move} />}>
    <path className="axis" d={`M${cx - r - 16} ${cy}H${cx + r + 16}M${cx} ${cy - r - 16}V${cy + r + 16}`} />
    <circle className="ring" cx={cx} cy={cy} r={r} />
    {show.includes('pair') && <g>
      <path className="ghost" d={`M${cx} ${cy}L${qx} ${qy}`} />
      <path className="ghost" d={`M${px} ${py}L${qx} ${qy}`} />
      <circle className="dot open" cx={qx} cy={qy} r="7" />
    </g>}
    {angle > 0 && <path className="arc" d={arc(0, angle, 30)} />}
    {reference > 0 && reference < 90 && angle > 90 && <path className="arc related" d={arc(near, angle, 48)} />}
    <path className="radius" d={`M${cx} ${cy}L${px} ${py}`} />
    {show.includes('cos') && <path className="width" d={`M${cx} ${show.includes('sin') ? cy : py}H${px}`} />}
    {show.includes('sin') && <path className="height" d={`M${px} ${cy}V${py}`} />}
    <circle className="handle" cx={px} cy={py} r="11" />
    <text x="322" y="52">angle</text><text className="big" x="322" y="80">{angle}°</text>
    {angle > 90 && <><text x="322" y="116">related</text><text className="big" x="322" y="144">{reference}°</text></>}
    {show.includes('sin') && <><text className="height-text" x="322" y="186">height, sin</text><text className="big" x="322" y="214">{value(Math.sin(rad))}</text></>}
    {show.includes('cos') && <><text className="width-text" x="322" y="250">width, cos</text><text className="big" x="322" y="278">{value(Math.cos(rad))}</text></>}
    {show.includes('pair') && <text className="quiet-text" x="322" y="320">partner {partner}°</text>}
  </Model>;
}
