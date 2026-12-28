import type { SVGProps } from 'react';
import type { SubjectId } from '../domain/subjects';

const paths = {
  mountain: 'M2 19 9 8l3 5 4-9 6 15ZM6.7 11.5 9 13l2-1.5M14 8l2 2 2-1',
  today: 'M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3Z',
  learn: 'M12 6c-3-2.5-6-3-10-2v15c4-1 7-.5 10 2 3-2.5 6-3 10-2V4c-4-1-7-.5-10 2Zm0 0v15',
  math: 'M17 5H7l6 7-6 7h10',
  english: 'M4 20l4.5-14h3L16 20M6 15h8m3-7h4m-2-2v4',
  cooking: 'M3 13h18a9 9 0 0 1-18 0Zm5-4c-2-2 2-3 0-5m5 5c-2-2 2-3 0-5m5 5c-2-2 2-3 0-5',
  engineering: 'M7 7h10v10H7ZM3 9h4m-4 6h4m10-6h4m-4 6h4M9 3v4m6-4v4M9 17v4m6-4v4',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v13H3V7a2 2 0 0 1 2-2Zm2-2v4m10-4v4M3 10h18',
  trail: 'M4 18h4a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h9m-1-3 4 3-4 3M4 16v4m-2-2h4',
  star: 'm12 2 2.7 6.6 7.1.6-5.4 4.6 1.7 7-6.1-3.7-6 3.7 1.6-7-5.4-4.6 7.1-.6Z',
  play: 'm9 5 11 7-11 7Z',
  back: 'm14 6-6 6 6 6',
  check: 'm5 12 4 4L19 6',
  plus: 'M12 5v14M5 12h14',
  file: 'M6 3h8l4 4v14H6Zm8 0v5h4M9 13h6m-6 4h6',
  lock: 'M6 11h12v10H6Zm2 0V7a4 4 0 1 1 8 0v4',
  train: 'M7 12h10M3 9v6m4-8v10m10-10v10m4-8v6',
  focus: 'M10 2h4m-2 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 4v4l3 2m3-9 2-2',
  climb: 'M3 20h18M4 17l5-6 3 3 6-9m-5 0h5v5',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  settings: 'M4 6h16M4 12h16M4 18h16M8 3v6m8 0v6m-6 0v6',
} as const;

export type IconName = keyof typeof paths;
export function Icon({ name, ...props }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" {...props}><path d={paths[name]} /></svg>;
}

export function SubjectIcon({ id }: { id: SubjectId }) { return <Icon name={id} />; }
