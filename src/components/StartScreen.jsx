import React, { memo, useState } from 'react';
import PlayerCar from './PlayerCar.jsx';
import styles from './StartScreen.module.css';

const SKIN_LIST = [
  { id: 'cyan',  label: 'CYBER' },
  { id: 'red',   label: 'FLAME' },
  { id: 'green', label: 'TOXIC' },
  { id: 'ghost', label: 'GHOST' },
];

function StartScreen({ initialSkin, initialMuted, highScore, onStart }) {
  const [skin,  setSkin]  = useState(initialSkin  ?? 'cyan');
  const [muted, setMuted] = useState(initialMuted ?? false);

  return (
    <div className={styles.overlay}>
      <div className={styles.blob1} />
      <div className={styles.blob2} />

      {/* Title */}
      <div className={styles.title}>
        <span className={styles.titleLane}>LANE</span>
        <span className={styles.titleRush}>RUSH</span>
      </div>

      {highScore > 0 && (
        <div className={styles.bestRow}>
          <span className={styles.bestLabel}>BEST</span>
          <span className={styles.bestVal}>{highScore}</span>
        </div>
      )}

      {/* Car skin selector */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>CHOOSE YOUR CAR</h2>
        <div className={styles.skinGrid}>
          {SKIN_LIST.map(sk => (
            <button
              key={sk.id}
              className={`${styles.skinCard} ${skin === sk.id ? styles.skinCardActive : ''}`}
              onClick={() => setSkin(sk.id)}
              aria-label={`${sk.label} skin`}
            >
              <div className={styles.miniCar}>
                <PlayerCar skin={sk.id} lane={1} prevLane={1} />
              </div>
              <span className={styles.skinLabel}>{sk.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Bottom row: sound toggle + play */}
      <div className={styles.bottomRow}>
        <button
          className={`${styles.soundBtn} ${muted ? styles.soundMuted : ''}`}
          onClick={() => setMuted(m => !m)}
          aria-label={muted ? 'Unmute sound' : 'Mute sound'}
        >
          {muted ? '🔇' : '🔊'}
        </button>

        <button className={styles.playBtn} onClick={() => onStart(skin, muted)}>
          <span className={styles.playIcon}>▶</span>
          PLAY
        </button>
      </div>
    </div>
  );
}

export default memo(StartScreen);
