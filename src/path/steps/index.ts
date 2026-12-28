import type { Step } from '../types';
import { e1 } from './e1';
import { e10 } from './e10';
import { e11 } from './e11';
import { e12 } from './e12';
import { e13 } from './e13';
import { e14 } from './e14';
import { e2 } from './e2';
import { e3 } from './e3';
import { e4 } from './e4';
import { e5 } from './e5';
import { e6 } from './e6';
import { e7 } from './e7';
import { e8 } from './e8';
import { e9 } from './e9';
import { m1 } from './m1';
import { m17 } from './m17';
import { m18 } from './m18';
import { m19 } from './m19';
import { m20 } from './m20';
import { m2 } from './m2';
import { m3 } from './m3';
import { m4 } from './m4';
import { m5 } from './m5';
import { m6 } from './m6';
import { m7 } from './m7';
import { m8 } from './m8';
import { m9 } from './m9';
import { m10 } from './m10';
import { m11 } from './m11';
import { m12 } from './m12';
import { m13 } from './m13';
import { m14 } from './m14';
import { m15 } from './m15';
import { m16 } from './m16';

/** Every step by its id. The order they are taught in lives in `calendar.ts`. */
export const steps: Record<string, Step> = {
  e1, e2, e3, e4, e5, e6, e7, e8, e9, e10, e11, e12, e13, e14,
  m1, m2, m3, m4, m5, m6, m7, m8, m9, m10, m11, m12, m13, m14, m15, m16, m17, m18, m19, m20,
};
