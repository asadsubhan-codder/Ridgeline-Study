import { addDays, localDate } from './time';

export function firstVisit(now: Date) {
  const today = localDate(now);
  const key = 'ridgeline-general-start';
  try {
    const saved = localStorage.getItem(key);
    if (saved && /^\d{4}-\d\d-\d\d$/.test(saved) && saved <= today && addDays(saved, 0) === saved) return saved;
    localStorage.setItem(key, today);
  } catch { /* Use today if browser storage is unavailable. */ }
  return today;
}

// Pin dates in the test runner for deterministic weekday assertions.
const start = import.meta.env?.MODE === 'test' ? '2037-12-23' : firstVisit(new Date());
export const planDate = (offset: number) => addDays(start, offset);
