import React, { useEffect, useRef } from 'react';
import styles from './ParticleExplosion.module.css';

const PARTICLE_COUNT = 28;
const DURATION_MS    = 800;

const NEON_COLORS = [
  '#00f5ff', '#00f5ff', '#00f5ff',  // heavy cyan weight
  '#f72585', '#f72585',              // magenta
  '#ffd700',                         // gold
  '#a855f7',                         // purple
  '#ffffff',                         // white spark
];

function randomColor() {
  return NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)];
}

/**
 * ParticleExplosion — mounts a canvas, draws a burst, then calls onDone to unmount.
 *
 * @param {{ x: number, y: number, onDone: () => void }} props
 *   x, y — centre of the explosion in viewport pixels
 */
export default function ParticleExplosion({ x, y, onDone }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx    = canvas.getContext('2d');
    const W = canvas.width  = 320;
    const H = canvas.height = 320;
    const cx = W / 2;
    const cy = H / 2;

    // Spawn particles
    const particles = Array.from({ length: PARTICLE_COUNT }, () => {
      const angle  = Math.random() * Math.PI * 2;
      const speed  = 1.8 + Math.random() * 5.5;
      const size   = 2 + Math.random() * 4;
      const color  = randomColor();
      return {
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size,
        color,
        alpha: 1,
        trail: [],
      };
    });

    const start = performance.now();
    let raf;

    const draw = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / DURATION_MS, 1);

      ctx.clearRect(0, 0, W, H);

      for (const p of particles) {
        // Physics
        p.x  += p.vx;
        p.y  += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.vy += 0.12; // slight gravity
        p.alpha = Math.max(0, 1 - progress * 1.4);

        // Trail
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        // Draw trail
        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let i = 1; i < p.trail.length; i++) {
            ctx.lineTo(p.trail[i].x, p.trail[i].y);
          }
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = p.alpha * 0.35;
          ctx.lineWidth   = p.size * 0.5;
          ctx.stroke();
        }

        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur  = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.globalAlpha = 1;

      if (progress < 1) {
        raf = requestAnimationFrame(draw);
      } else {
        onDone?.();
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <canvas
      ref={canvasRef}
      className={styles.canvas}
      style={{ left: x, top: y }}
    />
  );
}
