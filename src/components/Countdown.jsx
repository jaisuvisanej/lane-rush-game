import React, { useEffect, useState } from 'react';
import styles from './Countdown.module.css';

const STEPS = ['3', '2', '1', 'GO!'];

export default function Countdown({ onDone }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (idx >= STEPS.length) { onDone?.(); return; }
    const id = setTimeout(() => setIdx(i => i + 1), idx === STEPS.length - 1 ? 700 : 900);
    return () => clearTimeout(id);
  }, [idx, onDone]);

  if (idx >= STEPS.length) return null;

  return (
    <div className={styles.overlay}>
      <span key={idx} className={`${styles.number} ${idx === STEPS.length - 1 ? styles.go : ''}`}>
        {STEPS[idx]}
      </span>
    </div>
  );
}
