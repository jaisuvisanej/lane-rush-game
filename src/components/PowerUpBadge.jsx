import React from 'react';
import styles from './PowerUpBadge.module.css';

const CONFIG = {
  shield: { icon: '🛡', label: 'SHIELD', colorClass: 'shield' },
  slowmo: { icon: '⚡', label: 'SLOW',   colorClass: 'slowmo' },
};

export default function PowerUpBadge({ type }) {
  const cfg = CONFIG[type] ?? CONFIG.shield;
  return (
    <div className={`${styles.badge} ${styles[cfg.colorClass]}`}>
      <span className={styles.icon}>{cfg.icon}</span>
    </div>
  );
}
