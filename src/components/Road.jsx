import React from 'react';
import styles from './Road.module.css';

export default function Road({ children }) {
  return (
    <div className={styles.scene}>
      {/* Speed-blur side panels */}
      <div className={`${styles.sidePanel} ${styles.sidePanelLeft}`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className={styles.speedLine} style={{ animationDelay: `${i * 0.07}s`, top: `${8 + i * 11}%` }} />
        ))}
      </div>

      {/* Guardrail left */}
      <div className={`${styles.rail} ${styles.railLeft}`}>
        <div className={styles.railBeam} />
        <div className={styles.railGlow} />
      </div>

      {/* Road surface */}
      <div className={styles.road}>
        {/* Asphalt grain texture overlay */}
        <div className={styles.asphalt} />

        {/* Lane 1 | divider | Lane 2 | divider | Lane 3 */}
        <div className={styles.lane} />
        <div className={styles.divider} />
        <div className={styles.lane} />
        <div className={`${styles.divider} ${styles.dividerCenter}`} />
        <div className={styles.lane} />

        {/* Road-edge white lines */}
        <div className={`${styles.edgeLine} ${styles.edgeLeft}`} />
        <div className={`${styles.edgeLine} ${styles.edgeRight}`} />

        {children}
      </div>

      {/* Guardrail right */}
      <div className={`${styles.rail} ${styles.railRight}`}>
        <div className={styles.railBeam} />
        <div className={styles.railGlow} />
      </div>

      {/* Speed-blur side panels */}
      <div className={`${styles.sidePanel} ${styles.sidePanelRight}`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className={styles.speedLine} style={{ animationDelay: `${i * 0.07}s`, top: `${8 + i * 11}%` }} />
        ))}
      </div>
    </div>
  );
}
