import React from 'react';
import styles from './GameOverModal.module.css';

/**
 * GameOverModal — shown when the player collides with an obstacle.
 */
export default function GameOverModal({ score, highScore, isNewRecord, onRestart }) {
  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        {/* Decorative ring */}
        <div className={styles.ring} />

        <p className={styles.label}>GAME OVER</p>

        {isNewRecord && (
          <div className={styles.newBestBadge}>✦ NEW BEST</div>
        )}

        <div className={styles.scoreBlock}>
          <span className={styles.scoreLabel}>SCORE</span>
          <span className={styles.scoreValue}>{score}</span>
          <span className={styles.scoreUnit}>pts</span>
        </div>

        <div className={styles.divider} />

        {/* High score row */}
        <div className={styles.highScoreBlock}>
          <span className={styles.highScoreLabel}>BEST</span>
          <span className={styles.highScoreValue}>{Math.max(score, highScore)}</span>
        </div>

        <div className={styles.divider} />

        <p className={styles.hint}>Stay in the open lane to survive!</p>

        <button className={styles.restartBtn} onClick={onRestart} autoFocus>
          <span className={styles.restartIcon}>↺</span>
          PLAY AGAIN
        </button>
      </div>
    </div>
  );
}
