import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { subjects } from '../domain/subjects';
import type { MountainProps, SceneProps } from './Mountain';
import { climberAt, descents, facets, height, lanternsOn, trailBetween, trailPart, trails, width, type Point } from './terrain';

const vector = ([x, y, z = 155]: Point) => new THREE.Vector3(x, height - y, z);

function landscape() {
  const positions: number[] = [];
  const colors: number[] = [];
  for (const face of facets) {
    const color = new THREE.Color(face.color);
    for (const vertex of face.points) {
      positions.push(...vector(vertex));
      colors.push(color.r, color.g, color.b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
}

function lightTrail(points: readonly Point[], geometry: THREE.BufferGeometry, thickness = 1.35) {
  geometry.dispose();
  const positions: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const a = vector(points[i - 1]);
    const b = vector(points[i]);
    const d = new THREE.Vector3(b.y - a.y, a.x - b.x, 0).normalize().multiplyScalar(thickness);
    const corners = [a.clone().add(d), a.clone().sub(d), b.clone().add(d), b.clone().sub(d)];
    for (const index of [0, 1, 2, 2, 1, 3]) positions.push(...corners[index]);
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeBoundingSphere();
}

function glowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const glow = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
  glow.addColorStop(0, 'rgba(255,206,146,.83)');
  glow.addColorStop(.38, 'rgba(255,148,82,.29)');
  glow.addColorStop(1, 'rgba(255,138,92,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function climber(texture: THREE.Texture | null) {
  const group = new THREE.Group();
  const parts: [THREE.BufferGeometry, string, number, number, number][] = [
    [new THREE.DodecahedronGeometry(3.25, 0), '#ffe1ae', 1, 17, 1],
    [new THREE.CylinderGeometry(2.3, 3.6, 8, 5), '#d98850', 0, 10, 0],
    [new THREE.BoxGeometry(3, 7, 4), '#673f35', -3, 10, -1],
    [new THREE.BoxGeometry(2, 5.5, 2), '#222b3d', -1.8, 3.5, 0],
    [new THREE.BoxGeometry(2, 5.5, 2), '#222b3d', 1.8, 3.5, 0],
    [new THREE.SphereGeometry(1.8, 8, 5), '#fff0c7', 6, 10, 3],
  ];
  for (const [geometry, color, x, y, z] of parts) {
    const part = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color }));
    part.position.set(x, y, z);
    group.add(part);
  }
  if (texture) {
    const lantern = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthWrite: false, depthTest: false }));
    lantern.position.set(6, 10, 5);
    lantern.scale.set(53, 53, 1);
    group.add(lantern);
    const spill = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, opacity: .58, depthWrite: false, depthTest: false }));
    spill.position.set(4, 0, 3);
    spill.scale.set(76, 33, 1);
    group.add(spill);
  }
  return group;
}

export default function Mountain3D({ progress, lanterns, position, before, reduced, onReady, onWalk }: SceneProps) {
  const host = useRef<HTMLDivElement>(null);
  const update = useRef<((props: MountainProps) => void) | null>(null);
  const input = useRef<MountainProps>({ progress, lanterns, position, before, reduced });

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(0, width, height, 0, .1, 1600);
    camera.position.z = 900;
    scene.add(landscape());
    const dashed = (points: readonly Point[]) => {
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points.map(vector)), new THREE.LineDashedMaterial({ color: '#8398b5', transparent: true, opacity: .64, dashSize: 3, gapSize: 5 }));
      line.computeLineDistances();
      scene.add(line);
    };
    descents.forEach(dashed);
    const lights = trails.map((points, index) => {
      dashed(points);
      const glow = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: subjects[index].tint, side: THREE.DoubleSide }));
      // The trail is drawn a fraction closer to the camera than its guide line.
      glow.position.z = 1;
      scene.add(glow);
      const summit = new THREE.Mesh(new THREE.CircleGeometry(3.3, 12), new THREE.MeshBasicMaterial({ color: subjects[index].tint }));
      summit.position.copy(vector(points.at(-1)!));
      summit.position.z += 2;
      scene.add(summit);
      const inside = new THREE.Mesh(new THREE.CircleGeometry(2.1, 12), new THREE.MeshBasicMaterial({ color: '#192f52' }));
      inside.position.copy(summit.position);
      inside.position.z += 1;
      scene.add(inside);
      return { glow, inside, summit };
    });
    const texture = glowTexture();
    const lamps = new THREE.Group();
    scene.add(lamps);
    // The newest piece of trail glows on top of the others, then settles into the subject's colour.
    const newest = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#fff1d0', transparent: true, side: THREE.DoubleSide }));
    newest.position.z = 2;
    newest.visible = false;
    scene.add(newest);
    const person = climber(texture);
    scene.add(person);
    container.append(renderer.domElement);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    let settings = input.current;
    // A pass is walked up close, then the view pulls back to the whole ridge.
    const walk = settings.reduced ? undefined : settings.before;
    const closeUp = 3.4;
    const [walkStart, walkEnd, pullBack, finish] = [450, 1900, 2350, 3900];
    let started = 0;
    let done = !walk;
    let frame = 0;
    let lost = false;
    let presented = false;
    const ease = (time: number, from: number, to: number) => {
      const t = Math.max(0, Math.min(1, (time - from) / (to - from)));
      return t * t * (3 - 2 * t);
    };
    const frameOn = ([x, y]: Point, zoom: number) => {
      const halfWidth = width / zoom / 2;
      const halfHeight = height / zoom / 2;
      const middleX = Math.max(halfWidth, Math.min(width - halfWidth, x));
      const middleY = Math.max(halfHeight, Math.min(height - halfHeight, height - y));
      camera.left = middleX - halfWidth;
      camera.right = middleX + halfWidth;
      camera.top = middleY + halfHeight;
      camera.bottom = middleY - halfHeight;
      camera.updateProjectionMatrix();
    };

    const render = (time: number) => {
      frame = 0;
      if (lost || document.hidden) return;
      let at = settings.position;
      if (walk && !done) {
        started ||= time;
        const elapsed = settings.reduced ? finish : time - started;
        const step = ease(elapsed, walkStart, walkEnd);
        at = walk.position + (settings.position - walk.position) * step;
        const zoom = closeUp ** (1 - ease(elapsed, pullBack, finish));
        frameOn(climberAt(at), zoom);
        const shown = settings.progress.map((value, i) => (walk.progress[i] ?? 0) + (value - (walk.progress[i] ?? 0)) * step);
        drawTrails(shown);
        const index = settings.progress.findIndex((value, i) => value > (walk.progress[i] ?? 0));
        newest.visible = index >= 0 && step > 0;
        if (newest.visible) {
          lightTrail(trailBetween(index, walk.progress[index] ?? 0, shown[index]), newest.geometry, 1.9);
          newest.material.opacity = 1 - ease(elapsed, pullBack, finish);
        }
        if (elapsed >= finish) {
          done = true;
          newest.visible = false;
          frameOn([width / 2, height / 2], 1);
          onWalk(false);
        }
        person.position.copy(vector(climberAt(at)));
        if (step > 0 && step < 1) person.position.y += Math.abs(Math.sin(step * 25)) * 1.2;
      } else person.position.copy(vector(climberAt(at)));
      person.position.z = 160;
      renderer.render(scene, camera);
      if (!presented) { presented = true; onReady(true); if (!done) onWalk(true); }
      if (!done) request();
    };
    const request = () => {
      if (!frame && !document.hidden && !lost) frame = requestAnimationFrame(render);
    };
    const resize = () => {
      if (!container.clientWidth) return;
      renderer.setSize(container.clientWidth, container.clientHeight, false);
      request();
    };
    const drawTrails = (shown: readonly number[]) => lights.forEach(({ glow, inside, summit }, i) => {
      glow.visible = shown[i] > 0;
      if (glow.visible) lightTrail(trailPart(i, shown[i]), glow.geometry);
      inside.material.color.set(shown[i] === 1 ? '#ffc857' : '#192f52');
      summit.material.color.set(shown[i] === 1 ? '#ffe5a7' : subjects[i].tint);
    });
    const clearLamps = () => {
      lamps.children.forEach((lamp) => { if (lamp instanceof THREE.Sprite) lamp.material.dispose(); });
      lamps.clear();
    };
    const drawLamps = () => {
      clearLamps();
      if (!texture) return;
      settings.lanterns.forEach((count, i) => lanternsOn(i, settings.progress[i], count).forEach((spot) => {
        const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, depthWrite: false, depthTest: false }));
        lamp.position.copy(vector(spot));
        lamp.position.z = 158;
        lamp.scale.set(24, 24, 1);
        lamps.add(lamp);
      }));
    };
    drawTrails(walk ? walk.progress : settings.progress);
    drawLamps();
    update.current = (next) => {
      const changed = next.position !== settings.position || next.reduced !== settings.reduced
        || next.progress.some((value, i) => value !== settings.progress[i]) || next.lanterns.some((value, i) => value !== settings.lanterns[i]);
      settings = next;
      if (!changed) return;
      if (done) drawTrails(settings.progress);
      drawLamps();
      request();
    };
    const visibility = () => {
      if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
      if (!document.hidden) request();
    };
    const contextLost = (event: Event) => {
      event.preventDefault();
      lost = true;
      onReady(false);
      onWalk(false);
    };
    const contextRestored = () => { lost = false; presented = false; request(); };
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    document.addEventListener('visibilitychange', visibility);
    renderer.domElement.addEventListener('webglcontextlost', contextLost);
    renderer.domElement.addEventListener('webglcontextrestored', contextRestored);
    resize();

    return () => {
      update.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      renderer.domElement.removeEventListener('webglcontextlost', contextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', contextRestored);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) object.geometry.dispose();
        if ('material' in object && object.material instanceof THREE.Material) object.material.dispose();
      });
      texture?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      onReady(false);
      onWalk(false);
    };
  }, [onReady, onWalk]);

  useEffect(() => {
    input.current = { progress, lanterns, position, before, reduced };
    update.current?.(input.current);
  }, [progress, lanterns, position, before, reduced]);

  return <div ref={host} className="ridge-layer ridge-webgl" />;
}
