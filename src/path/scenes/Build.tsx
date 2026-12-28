import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { readStudy } from '../../data/db';
import { BuildNight } from '../BuildNight';
import type { SceneProps } from './kit';

export default function Build({ onSeen }: SceneProps) {
  const saved = useLiveQuery(readStudy);
  const [now] = useState(() => new Date());
  return saved ? <BuildNight state={saved.data} now={now} onPlay={onSeen} /> : null;
}
