import { useCallback, useEffect, useRef, useState } from 'react';

// Single mode — speed and spawn rate scale automatically with score (elapsed seconds)
const BASE_SPEED      = 5;
const MAX_SPEED       = 16;
const TIER_DURATION_S = 15;   // every 15 s survived → next tier
const SPEED_PER_TIER  = 1.5;
const BASE_SPAWN_MS   = 1100;
const MIN_SPAWN_MS    = 350;
const SPAWN_DROP      = 100;  // ms reduction per tier
const SPAWN_VARIANCE  = 600;
const LANE_COUNT       = 3;
const OFF_SCREEN_GUARD = 180;
const CAR_HEIGHT       = 118;
const POWERUP_CHANCE   = 0.09;
const POWERUP_TYPES    = ['shield', 'slowmo'];

let _id = 0;

/**
 * useObstacles — rAF loop with automatic speed/spawn scaling based on elapsed seconds.
 * Also handles pause/resume cleanly (no state reset on resume).
 *
 * @param {{ active, slowMo }} options
 * @returns {{ obstacles, elapsedSeconds, collectPowerUp, reset }}
 */
export function useObstacles({ active, slowMo = false }) {
  const [obstacles,      setObstacles]      = useState([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const obstaclesRef   = useRef([]);
  const nextSpawnRef   = useRef(0);
  const startTsRef     = useRef(0);
  const pauseOffsetRef = useRef(0);
  const pausedAtRef    = useRef(null);
  const rafRef         = useRef(null);
  const slowMoRef      = useRef(slowMo);

  useEffect(() => { slowMoRef.current = slowMo; }, [slowMo]);

  // Stable tick — reads all scaling values from elapsed time
  const tick = useCallback((ts) => {
    const viewH   = window.innerHeight;
    const elapsed = (ts - startTsRef.current - pauseOffsetRef.current) / 1000;
    const tier    = Math.floor(elapsed / TIER_DURATION_S);

    let speed = Math.min(BASE_SPEED + tier * SPEED_PER_TIER, MAX_SPEED);
    if (slowMoRef.current) speed *= 0.35;

    const spawnBase = Math.max(BASE_SPAWN_MS - tier * SPAWN_DROP, MIN_SPAWN_MS);

    let list = obstaclesRef.current
      .map(o => ({ ...o, y: o.y + speed }))
      .filter(o => o.y < viewH + OFF_SCREEN_GUARD);

    if (ts >= nextSpawnRef.current) {
      const lane      = Math.floor(Math.random() * LANE_COUNT);
      const isPowerUp = Math.random() < POWERUP_CHANCE;
      const type      = isPowerUp
        ? POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)]
        : 'normal';
      list = [...list, { id: ++_id, lane, y: -CAR_HEIGHT, type }];
      nextSpawnRef.current =
        ts + spawnBase + (Math.random() * SPAWN_VARIANCE - SPAWN_VARIANCE / 2);
    }

    obstaclesRef.current = list;
    setObstacles([...list]);
    setElapsedSeconds(Math.floor(elapsed));

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  // Start/stop rAF — pause accumulates offset so elapsed stays correct on resume
  useEffect(() => {
    if (!active) {
      cancelAnimationFrame(rafRef.current);
      pausedAtRef.current = performance.now();
      return;
    }
    if (pausedAtRef.current !== null) {
      pauseOffsetRef.current += performance.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [active, tick]);

  // Reset — call when starting a brand-new game
  const reset = useCallback(() => {
    obstaclesRef.current   = [];
    setObstacles([]);
    setElapsedSeconds(0);
    const now = performance.now();
    startTsRef.current     = now;
    pauseOffsetRef.current = 0;
    pausedAtRef.current    = null;
    nextSpawnRef.current   = now + BASE_SPAWN_MS;
  }, []);

  // Remove a power-up or obstacle by id
  const collectPowerUp = useCallback((id) => {
    obstaclesRef.current = obstaclesRef.current.filter(o => o.id !== id);
  }, []);

  return { obstacles, elapsedSeconds, collectPowerUp, reset };
}
