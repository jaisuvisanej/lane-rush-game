import React, { memo } from 'react';
import styles from './ObstacleCar.module.css';

// Memoised — only re-renders when lane changes (which is never after mount)
function ObstacleCar({ lane }) {
  // Vary colour slightly per lane for visual variety
  const hues  = ['#ff4d4d', '#ff8c42', '#ff4d9a'];
  const color = hues[lane % hues.length];

  return (
    <div className={styles.wrapper}>
      <svg
        className={styles.svg}
        viewBox="0 0 64 110"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Obstacle car"
      >
        <defs>
          <linearGradient id={`obsBody_${lane}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={color} />
            <stop offset="60%"  stopColor="#4a0000" />
            <stop offset="100%" stopColor="#1a0000" />
          </linearGradient>
          <filter id="obsGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Wheels */}
        <rect x="1"  y="76" width="15" height="22" rx="5" fill="#0a0a14" />
        <rect x="48" y="76" width="15" height="22" rx="5" fill="#0a0a14" />
        <rect x="4"  y="80" width="9"  height="14" rx="3" fill="#1c1c30" />
        <rect x="51" y="80" width="9"  height="14" rx="3" fill="#1c1c30" />
        <rect x="1"  y="14" width="15" height="22" rx="5" fill="#0a0a14" />
        <rect x="48" y="14" width="15" height="22" rx="5" fill="#0a0a14" />
        <rect x="4"  y="18" width="9"  height="14" rx="3" fill="#1c1c30" />
        <rect x="51" y="18" width="9"  height="14" rx="3" fill="#1c1c30" />

        {/* Body */}
        <rect x="11" y="8" width="42" height="94" rx="13" fill={`url(#obsBody_${lane})`} />
        <rect x="11" y="8" width="6"  height="94" rx="13" fill="rgba(255,255,255,0.05)" />

        {/* Windshield */}
        <rect x="15" y="16" width="34" height="26" rx="6" fill="rgba(0,0,0,0.55)" />

        {/* Rear window */}
        <rect x="15" y="68" width="34" height="18" rx="5" fill="rgba(40,0,0,0.4)" />

        {/* Headlights (facing down toward player) */}
        <ellipse cx="21" cy="100" rx="6" ry="3.5" fill={color} filter="url(#obsGlow)" opacity="0.9" />
        <ellipse cx="43" cy="100" rx="6" ry="3.5" fill={color} filter="url(#obsGlow)" opacity="0.9" />

        {/* Top tail lights */}
        <ellipse cx="21" cy="10" rx="5" ry="3" fill="#660000" />
        <ellipse cx="43" cy="10" rx="5" ry="3" fill="#660000" />
      </svg>
    </div>
  );
}

export default memo(ObstacleCar);
