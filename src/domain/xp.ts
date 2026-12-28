import type { EventKind, StudyEvent } from './study';
import { addDays, localDate } from './time';
import { focusMinutes } from './activity';

const points: Record<EventKind, number> = { newStarted: 0, sheet: 20, fresh: 50, return2: 60, return7: 80, reviewAttempt: 0, workout: 25, habit: 5, focus: 10 };
const caps = { habit: 25, focus: 40 };
export const ranks = [
  { name: 'Trailhead', xp: 0 }, { name: 'Treeline', xp: 100 }, { name: 'Base camp', xp: 250 },
  { name: 'Ridge', xp: 500 }, { name: 'High camp', xp: 800 }, { name: 'Summit', xp: 1200 },
] as const;

export function xpBySource(events: readonly StudyEvent[]): Record<EventKind, number> {
  const seen = new Set<string>();
  const daily = new Map<string, number>();
  const earned = { newStarted: 0, sheet: 0, fresh: 0, return2: 0, return7: 0, reviewAttempt: 0, workout: 0, habit: 0, focus: 0 };
  for (const event of events) {
    if (seen.has(event.id)) continue;
    seen.add(event.id);
    const base = event.kind === 'focus' && (event.minutes ?? focusMinutes) < focusMinutes ? 0 : points[event.kind];
    if (event.kind === 'habit' || event.kind === 'focus') {
      const key = `${event.day}:${event.kind}`;
      const used = daily.get(key) ?? 0;
      daily.set(key, Math.min(used + base, caps[event.kind]));
      earned[event.kind] += Math.min(base, caps[event.kind] - used);
    } else if (event.imported) {
      // Finished before Ridgeline could check it, so it counts as a finished lesson, not an unaided pass.
      earned.sheet += points.sheet;
    } else {
      earned[event.kind] += base;
    }
  }
  return earned;
}

export const totalXp = (events: readonly StudyEvent[]) => Object.values(xpBySource(events)).reduce((sum, value) => sum + value, 0);
export const lessonPassXp = (round: 'fresh' | 'return2' | 'return7') => points[round];

export function rankFor(xp: number) {
  const index = ranks.findLastIndex((rank) => xp >= rank.xp);
  return { current: ranks[Math.max(0, index)], next: ranks[index + 1] };
}

export function activityWeek(events: readonly StudyEvent[], now: Date) {
  const days = new Set(events.filter((event) => points[event.kind] > 0).map((event) => event.day));
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(localDate(now), i - 6);
    return { day, active: days.has(day) };
  });
}
