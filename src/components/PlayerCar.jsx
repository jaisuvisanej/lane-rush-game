import React, { memo } from 'react';
import styles from './PlayerCar.module.css';

export const SKINS = {
  cyan:  { bodyTop: '#38d9f5', bodyMid: '#7c3aed', bodyBot: '#1e0a3c', hub: '#00f5ff', glow: 'rgba(0,245,255,0.65)', tailColor: '#ff1a44', under: '#00f5ff' },
  red:   { bodyTop: '#ff7043', bodyMid: '#b71c1c', bodyBot: '#1a0000', hub: '#ff5252', glow: 'rgba(255,82,82,0.65)',  tailColor: '#ff5252', under: '#ff5252' },
  green: { bodyTop: '#76ff03', bodyMid: '#2e7d32', bodyBot: '#001200', hub: '#76ff03', glow: 'rgba(118,255,3,0.65)',  tailColor: '#ffab00', under: '#76ff03' },
  ghost: { bodyTop: '#e8eaf6', bodyMid: '#7986cb', bodyBot: '#1a237e', hub: '#ffffff', glow: 'rgba(255,255,255,0.6)', tailColor: '#ce93d8', under: '#e8eaf6' },
};

function PlayerCar({ lane, prevLane, skin = 'cyan' }) {
  const tilt = lane > prevLane ? 'right' : lane < prevLane ? 'left' : 'none';
  const s = SKINS[skin] ?? SKINS.cyan;

  return (
    <div
      className={`${styles.carWrapper} ${styles[`tilt_${tilt}`]}`}
      style={{ filter: `drop-shadow(0 0 10px ${s.glow}) drop-shadow(0 0 28px ${s.glow})` }}
    >
      <div className={styles.exhaustLeft}  style={{ background: s.glow }} />
      <div className={styles.exhaustRight} style={{ background: s.glow }} />
      <div className={styles.glowRing}     style={{ background: `radial-gradient(ellipse, ${s.hub}99 0%, transparent 75%)` }} />

      <svg className={styles.carSvg} viewBox="0 0 64 110" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Player car">
        <defs>
          <linearGradient id={`bodyGrad_${skin}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={s.bodyTop} />
            <stop offset="50%"  stopColor={s.bodyMid} />
            <stop offset="100%" stopColor={s.bodyBot} />
          </linearGradient>
          <linearGradient id={`hoodGrad_${skin}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%"   stopColor={s.hub} stopOpacity="0.5" />
            <stop offset="100%" stopColor={s.bodyMid} stopOpacity="0" />
          </linearGradient>
          <linearGradient id="windGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor="#b8f0ff" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#3b1d8a" stopOpacity="0.7" />
          </linearGradient>
          <radialGradient id="headlightBeam" cx="50%" cy="0%" r="100%">
            <stop offset="0%"   stopColor="#fffbe0" stopOpacity="1" />
            <stop offset="100%" stopColor="#ffd700" stopOpacity="0" />
          </radialGradient>
          <filter id={`glow_${skin}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="tailGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Rear wheels */}
        <rect x="1"  y="76" width="15" height="22" rx="5" fill="#0a0a14" />
        <rect x="48" y="76" width="15" height="22" rx="5" fill="#0a0a14" />
        <rect x="4"  y="80" width="9"  height="14" rx="3" fill="#1c1c30" />
        <rect x="51" y="80" width="9"  height="14" rx="3" fill="#1c1c30" />
        <circle cx="8.5"  cy="87" r="2.5" fill={s.hub} opacity="0.7" />
        <circle cx="55.5" cy="87" r="2.5" fill={s.hub} opacity="0.7" />

        {/* Front wheels */}
        <rect x="1"  y="14" width="15" height="22" rx="5" fill="#0a0a14" />
        <rect x="48" y="14" width="15" height="22" rx="5" fill="#0a0a14" />
        <rect x="4"  y="18" width="9"  height="14" rx="3" fill="#1c1c30" />
        <rect x="51" y="18" width="9"  height="14" rx="3" fill="#1c1c30" />
        <circle cx="8.5"  cy="25" r="2.5" fill={s.hub} opacity="0.7" />
        <circle cx="55.5" cy="25" r="2.5" fill={s.hub} opacity="0.7" />

        {/* Main body */}
        <rect x="11" y="8" width="42" height="94" rx="13" fill={`url(#bodyGrad_${skin})`} />
        <rect x="11" y="8" width="6"  height="94" rx="13" fill="rgba(255,255,255,0.06)" />

        {/* Hood */}
        <rect x="14" y="9"  width="36" height="30" rx="9" fill={`url(#hoodGrad_${skin})`} />

        {/* Windshield */}
        <rect x="15" y="16" width="34" height="26" rx="6" fill="url(#windGrad)" />
        <line x1="20" y1="40" x2="44" y2="40" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeLinecap="round" />

        {/* Rear window */}
        <rect x="15" y="68" width="34" height="18" rx="5" fill="rgba(0,200,255,0.18)" />

        {/* Racing stripe */}
        <rect x="29" y="10" width="6" height="92" rx="3" fill="rgba(255,255,255,0.08)" />

        {/* Headlights */}
        <ellipse cx="21" cy="10" rx="6" ry="3.5" fill="#fffde0" filter={`url(#glow_${skin})`} />
        <ellipse cx="43" cy="10" rx="6" ry="3.5" fill="#fffde0" filter={`url(#glow_${skin})`} />
        <polygon points="15,10 27,10 21,4" fill="url(#headlightBeam)" opacity="0.5" />
        <polygon points="37,10 49,10 43,4" fill="url(#headlightBeam)" opacity="0.5" />

        {/* Tail lights */}
        <ellipse cx="21" cy="100" rx="6" ry="3.5" fill={s.tailColor} filter="url(#tailGlow)" />
        <ellipse cx="43" cy="100" rx="6" ry="3.5" fill={s.tailColor} filter="url(#tailGlow)" />

        {/* Undercarriage strip */}
        <rect x="14" y="100" width="36" height="2" rx="1" fill={s.under} opacity="0.6" filter={`url(#glow_${skin})`} />
      </svg>
    </div>
  );
}

export default memo(PlayerCar);
