import { useState } from 'react';
import { Model, say, Slider, type SceneProps } from './kit';

const identities = {
  pythag: { left: 'sin²θ + cos²θ', right: '1', f: (t: number) => Math.sin(t) ** 2 + Math.cos(t) ** 2, g: () => 1, gap: () => false },
  tan: { left: 'tan θ', right: 'sin θ ÷ cos θ', f: (t: number) => Math.tan(t), g: (t: number) => Math.sin(t) / Math.cos(t), gap: (angle: number) => angle % 180 === 90 },
  split: { left: '(sin θ + cos θ) ÷ cos θ', right: 'tan θ + 1', f: (t: number) => (Math.sin(t) + Math.cos(t)) / Math.cos(t), g: (t: number) => Math.tan(t) + 1, gap: (angle: number) => angle % 180 === 90 },
};

export default function TwoSides({ scene, onSeen }: SceneProps) {
  const rule = identities[scene.id as keyof typeof identities] ?? identities.pythag;
  const [angle, setAngle] = useState(30);
  const rad = angle * Math.PI / 180;
  const undefinedHere = rule.gap(angle);
  const read = (value: number) => undefinedHere ? 'no value' : say(value, 3);
  const move = (next: number) => { setAngle(next); onSeen(); };
  return <Model height={200} says={`At ${angle} degrees, the left side is ${read(rule.f(rad))} and the right side is ${read(rule.g(rad))}.`}
    onDrag={(px) => move(Math.round(Math.min(1, Math.max(0, (px - 20) / 440)) * 72) * 5)}
    controls={<Slider label="Angle" value={angle} min={0} max={360} step={5} show={`${angle}°`} onChange={move} />}>
    {([['left', rule.left, rule.f(rad), 120], ['right', rule.right, rule.g(rad), 360]] as const).map(([key, name, value, x]) => <g key={key}>
      <rect className="tile-square" x={x - 112} y="30" width="224" height="130" rx="6" />
      <text x={x} y="68" textAnchor="middle">{name}</text>
      <text className="huge" x={x} y="134" textAnchor="middle">{read(value)}</text>
    </g>)}
    <text className="huge accent" x="240" y="192" textAnchor="middle">=</text>
  </Model>;
}
