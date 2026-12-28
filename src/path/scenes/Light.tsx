import { useRef, useState, type PointerEvent } from 'react';
import type { Scene } from '../types';

const sensorX = 300;
const handStart = 100;
const number = (value: unknown, fallback: number) => typeof value === 'number' ? value : fallback;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** A hand slides between the sun and the sensor. The two resistances share the supply, and the meter reads the join. */
export default function Light({ scene, onSeen }: { scene: Scene; onSeen: () => void }) {
  const supply = number(scene.supply, 5), bright = number(scene.bright, 2.5), dark = number(scene.dark, 40), fixed = number(scene.fixed, 10);
  const onTop = scene.sensor !== 'bottom';
  const [slide, setSlide] = useState(0);
  const dragging = useRef(false);
  const svg = useRef<SVGSVGElement>(null);

  const cover = clamp((slide - 55) / 45);
  const sensor = bright * (dark / bright) ** cover;
  const [top, bottom] = onTop ? [sensor, fixed] : [fixed, sensor];
  const out = supply * bottom / (top + bottom);
  const kilo = (value: number) => `${Number(value.toFixed(value < 10 ? 1 : 0))} kΩ`;
  const split = 370 - out / supply * 310;
  const angle = -100 + out / supply * 200;
  const sensorY = onTop ? 164 : 306;
  const fixedY = onTop ? 306 : 164;

  function move(next: number) {
    setSlide(next);
    if (next >= 97) onSeen();
  }
  function drag(event: PointerEvent<SVGSVGElement>) {
    if (!dragging.current || !svg.current) return;
    const box = svg.current.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width * 660 + 30;
    move(Math.round(clamp((x - handStart) / (sensorX - handStart)) * 100));
  }

  return <div className="light-scene">
    <svg ref={svg} viewBox="30 0 660 420" aria-hidden="true"
      onPointerDown={(event) => { dragging.current = true; event.currentTarget.setPointerCapture(event.pointerId); drag(event); }}
      onPointerMove={drag} onPointerUp={() => { dragging.current = false; }} onPointerCancel={() => { dragging.current = false; }}>
      {/* the sun, and its light falling on the sensor */}
      <path className="beam" style={{ opacity: 1 - cover * .9 }} d={`M132 ${sensorY - 112}L${sensorX - 28} ${sensorY - 34}L${sensorX - 40} ${sensorY + 4}L112 ${sensorY - 78}Z`} />
      <g transform={`translate(84 ${sensorY - 112})`}>
        <path className="sun-rays" d="M0-44v-14M44 0h12M-44 0h-14M31-31l10-10M-31-31l-10-10M-31 31l-10 10M0 44v12" />
        <circle className="sun" r="33" />
      </g>

      {/* the circuit */}
      <path className="wire" d={`M${sensorX} 60V134M${sensorX} 194V276M${sensorX} 336V370M${sensorX} 235H422`} />
      <path className="wire" d={`M${sensorX - 20} 370h40M${sensorX - 13} 378h26M${sensorX - 6} 386h12`} />
      <circle className="wire" cx={sensorX} cy="54" r="6" />
      <text className="node-label" x={sensorX} y="36" textAnchor="middle">{supply} V</text>
      <circle className="join" cx={sensorX} cy="235" r="7" />
      <rect className="resistor" x={sensorX - 18} y={fixedY - 30} width="36" height="60" />
      <circle className="ldr" cx={sensorX} cy={sensorY} r="31" style={{ fillOpacity: 1 - cover * .8 }} />
      <path className="wire" d={`M${sensorX} ${sensorY - 31}v9l-11 6 22 9-22 9 22 9-22 9 11 6v5`} />
      <text className="part-name" x={sensorX + 70} y={sensorY - 4}>Sensor</text>
      <text className="part-value" x={sensorX + 70} y={sensorY + 20}>{kilo(sensor)}</text>
      <text className="part-name" x={sensorX - 32} y={fixedY - 4} textAnchor="end">Resistor</text>
      <text className="part-value" x={sensorX - 32} y={fixedY + 20} textAnchor="end">{kilo(fixed)}</text>

      {/* meter on the join */}
      <circle className="dial" cx="458" cy="235" r="36" />
      <path className="dial-marks" d="M429.6 240l6 -1M433 218l5 4M458 205v7M483 218l-5 4M486.4 240l-6 -1" />
      <path className="needle" d="M458 244V209" transform={`rotate(${angle} 458 244)`} />
      <circle className="needle-pin" cx="458" cy="244" r="4" />
      <text className="reading" x="458" y="308" textAnchor="middle">{out.toFixed(1)} V</text>

      {/* the two shares of the supply */}
      <path className="share-line" d={`M504 ${split}H540`} />
      <rect className={onTop ? 'share sensor-share' : 'share fixed-share'} x="540" y="60" width="46" height={Math.max(0, split - 60)} />
      <rect className={onTop ? 'share fixed-share' : 'share sensor-share'} x="540" y={split} width="46" height={Math.max(0, 370 - split)} />
      <rect className="share-frame" x="540" y="60" width="46" height="310" />
      <text className="node-label" x="563" y="44" textAnchor="middle">{supply} V</text>
      <text className="node-label" x="563" y="398" textAnchor="middle">0 V</text>
      <text className="share-value" x="594" y={(60 + split) / 2 + 2}>{(supply - out).toFixed(1)} V</text>
      <text className="share-name" x="594" y={(60 + split) / 2 + 20}>{onTop ? 'sensor' : 'resistor'}</text>
      <text className="share-value" x="594" y={(split + 370) / 2 + 2}>{out.toFixed(1)} V</text>
      <text className="share-name" x="594" y={(split + 370) / 2 + 20}>{onTop ? 'resistor' : 'sensor'}</text>

      {/* the hand, which ends up flat over the sensor */}
      <g className="hand" transform={`translate(${handStart + slide / 100 * (sensorX - handStart)} ${sensorY}) scale(1.15)`}>
        <path d="M-92 -20C-66 -24 -52 -23 -36 -27L12 -27C24 -27 24 -13 12 -13L36 -13C48 -13 48 1 36 1L40 1C52 1 52 15 40 15L32 15C43 15 43 29 31 29L-8 29C-30 29 -40 18 -58 15L-92 18Z" />
        <path className="creases" d="M12 -13H-10M36 1H-6M32 15H-6M-36 -6q14 2 22 16" />
      </g>
    </svg>
    <label className="slide-control controls">
      <span>Slide your hand over the sensor</span>
      <input type="range" min="0" max="100" value={slide} onChange={(event) => move(Number(event.target.value))}
        aria-valuetext={`Sensor ${kilo(sensor)}, resistor ${kilo(fixed)}, output ${out.toFixed(1)} volts`} />
    </label>
    <p className="visually-hidden" role="status">Output {out.toFixed(1)} V. Sensor share {(onTop ? supply - out : out).toFixed(1)} V, resistor share {(onTop ? out : supply - out).toFixed(1)} V.</p>
  </div>;
}
