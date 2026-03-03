import React, { useCallback, useEffect, useRef, useState } from 'react';
import Road from './Road.jsx';
import PlayerCar from './PlayerCar.jsx';
import ObstacleCar from './ObstacleCar.jsx';
import GameOverModal from './GameOverModal.jsx';
import ParticleExplosion from './ParticleExplosion.jsx';
import StartScreen from './StartScreen.jsx';
import Countdown from './Countdown.jsx';
import PowerUpBadge from './PowerUpBadge.jsx';
import styles from './Game.module.css';
import { useObstacles } from '../hooks/useObstacles.js';
import { useSound } from '../hooks/useSound.js';

const LANE_COUNT          = 3;
const INITIAL_LANE        = 1;
const PLAYER_BOTTOM_OFFSET = 44;
const HITBOX_HEIGHT        = 86;
const OBS_BOTTOM_EDGE      = 100;
const HS_KEY               = 'laneRushHighScore';

// Pre-computed lane centres (% from left)
const LANE_PERCENTS = Array.from({ length: LANE_COUNT }, (_, i) => ((i + 0.5) / LANE_COUNT) * 100);

export default function Game() {
  // ── Game state machine ──────────────────────────────────────
  // 'start' | 'countdown' | 'playing' | 'paused' | 'gameover'
  const [gameState,     setGameState]     = useState('start');
  const [currentLane,   setCurrentLane]   = useState(INITIAL_LANE);
  const [prevLane,      setPrevLane]       = useState(INITIAL_LANE);
  const [highScore,     setHighScore]     = useState(() => parseInt(localStorage.getItem(HS_KEY) ?? '0', 10));
  const [showParticles, setShowParticles] = useState(false);
  const [particlePos,   setParticlePos]   = useState({ x: 0, y: 0 });

  // Persistent preferences
  const [skin,         setSkin]         = useState(() => localStorage.getItem('laneRushSkin')   ?? 'cyan');
  const [muted,        setMuted]        = useState(() => localStorage.getItem('laneRushMuted') === 'true');

  // Power-up timers (ms timestamp, 0 = inactive)
  const [shieldUntil, setShieldUntil] = useState(0);
  const [slowMoUntil, setSlowMoUntil] = useState(0);

  // Fast refs
  const laneRef        = useRef(currentLane);
  const gameStateRef   = useRef(gameState);
  const shieldUntilRef = useRef(0);

  useEffect(() => { laneRef.current      = currentLane; }, [currentLane]);
  useEffect(() => { gameStateRef.current = gameState;   }, [gameState]);

  // ── Derived ────────────────────────────────────────────────
  const isPlaying    = gameState === 'playing';
  const gameOver     = gameState === 'gameover';
  const shieldActive = shieldUntil > Date.now();
  const slowMoActive = slowMoUntil > Date.now();

  // ── Hooks ──────────────────────────────────────────────────
  const { playWhoosh, playCrash, playPowerUp, startBGMusic, stopBGMusic } = useSound(muted);

  const { obstacles, elapsedSeconds, collectPowerUp, reset: resetObstacles } = useObstacles({
    active: isPlaying,
    slowMo: slowMoActive,
  });

  const score = elapsedSeconds;
  const level = Math.floor(elapsedSeconds / 15) + 1;

  // ── Background music ────────────────────────────────
  useEffect(() => {
    if (isPlaying && !muted) {
      startBGMusic();
    } else {
      stopBGMusic();
    }
    return () => stopBGMusic();
  }, [isPlaying, muted, startBGMusic, stopBGMusic]);

  // ── Power-up expiry (250ms polling) ───────────────────────
  useEffect(() => {
    if (!isPlaying || (shieldUntil === 0 && slowMoUntil === 0)) return;
    const id = setInterval(() => {
      const now = Date.now();
      if (shieldUntil > 0 && now >= shieldUntil) { shieldUntilRef.current = 0; setShieldUntil(0); }
      if (slowMoUntil > 0 && now >= slowMoUntil) setSlowMoUntil(0);
    }, 250);
    return () => clearInterval(id);
  }, [isPlaying, shieldUntil, slowMoUntil]);

  // ── Lane switching ────────────────────────────────────────
  const switchLane = useCallback((dir) => {
    if (gameStateRef.current !== 'playing') return;
    const next = laneRef.current + dir;
    if (next < 0 || next >= LANE_COUNT) return;
    setPrevLane(laneRef.current);
    setCurrentLane(next);
    playWhoosh();
  }, [playWhoosh]);

  // ── Keyboard ─────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowLeft')  switchLane(-1);
      if (e.key === 'ArrowRight') switchLane(+1);
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        const gs = gameStateRef.current;
        if (gs === 'playing') setGameState('paused');
        else if (gs === 'paused') setGameState('playing');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [switchLane]);

  // ── Swipe ─────────────────────────────────────────────────
  const touchX = useRef(null);
  const onTouchStart = (e) => { touchX.current = e.touches[0].clientX; };
  const onTouchEnd   = (e) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 28) switchLane(dx < 0 ? -1 : 1);
    touchX.current = null;
  };

  // ── Collision / power-up detection ────────────────────────
  useEffect(() => {
    if (!isPlaying || obstacles.length === 0) return;
    const viewH     = window.innerHeight;
    const playerTop = viewH - PLAYER_BOTTOM_OFFSET - HITBOX_HEIGHT;
    const playerBot = viewH - PLAYER_BOTTOM_OFFSET;

    for (const obs of obstacles) {
      const inZone = obs.lane === currentLane
        && obs.y + OBS_BOTTOM_EDGE >= playerTop
        && obs.y <= playerBot;
      if (!inZone) continue;

      if (obs.type === 'shield') {
        collectPowerUp(obs.id);
        const until = Date.now() + 5000;
        shieldUntilRef.current = until;
        setShieldUntil(until);
        playPowerUp();
        return;
      }
      if (obs.type === 'slowmo') {
        collectPowerUp(obs.id);
        setSlowMoUntil(Date.now() + 5000);
        playPowerUp();
        return;
      }
      // Normal obstacle — check shield
      if (shieldUntilRef.current > Date.now()) {
        collectPowerUp(obs.id); // negate it
        return;
      }
      queueMicrotask(() => setGameState('gameover'));
      return;
    }
  }, [obstacles, currentLane, isPlaying, collectPowerUp, playPowerUp]);

  // ── Game-over effects ────────────────────────────────────
  useEffect(() => {
    if (gameState !== 'gameover') return;
    playCrash();
    const viewH    = window.innerHeight;
    const viewW    = window.innerWidth;
    const roadW    = Math.min(viewW * 0.55, 460);
    const roadLeft = (viewW - roadW) / 2;
    const px = roadLeft + roadW * (LANE_PERCENTS[laneRef.current] / 100);
    const py = viewH - PLAYER_BOTTOM_OFFSET - HITBOX_HEIGHT / 2;
    setParticlePos({ x: px, y: py });
    setShowParticles(true);
    if (score > 0) {
      const stored = parseInt(localStorage.getItem(HS_KEY) ?? '0', 10);
      if (score > stored) { localStorage.setItem(HS_KEY, String(score)); setHighScore(score); }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  // ── Controls ─────────────────────────────────────────────
  const togglePause = useCallback(() => {
    setGameState(prev => prev === 'playing' ? 'paused' : prev === 'paused' ? 'playing' : prev);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted(prev => { const next = !prev; localStorage.setItem('laneRushMuted', String(next)); return next; });
  }, []);

  const handleStart = useCallback((selSkin, selMuted) => {
    setSkin(selSkin); setMuted(selMuted);
    localStorage.setItem('laneRushSkin',   selSkin);
    localStorage.setItem('laneRushMuted',  String(selMuted));
    setCurrentLane(INITIAL_LANE); setPrevLane(INITIAL_LANE);
    setShieldUntil(0); shieldUntilRef.current = 0; setSlowMoUntil(0);
    setShowParticles(false);
    resetObstacles();
    setGameState('countdown');
  }, [resetObstacles]);

  const handleCountdownDone = useCallback(() => setGameState('playing'), []);

  const handleRestart = useCallback(() => { setShowParticles(false); setGameState('start'); }, []);

  // ── HUD power-up display ──────────────────────────────────
  const now = Date.now();
  const shieldSecs = shieldActive ? Math.ceil((shieldUntil - now) / 1000) : 0;
  const slowSecs   = slowMoActive ? Math.ceil((slowMoUntil - now) / 1000) : 0;

  // ── Render ───────────────────────────────────────────────
  return (
    <div className={styles.gameContainer} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>

      <div className={styles.bgGrid} />
      <div className={styles.blob1} />
      <div className={styles.blob2} />
      <div className={styles.blob3} />

      {/* ── HUD ── */}
      {(isPlaying || gameState === 'paused') && (
        <header className={styles.hud}>
          <div className={styles.hudLogo}>
            <span className={styles.logoLane}>LANE</span>
            <span className={styles.logoRush}>RUSH</span>
          </div>

          <div className={styles.hudChips}>
            <div className={`${styles.chip} ${styles.chipCyan}`}>
              <span className={styles.chipLabel}>SCORE</span>
              <span className={styles.chipValue}>{score}</span>
            </div>
            <div className={`${styles.chip} ${styles.chipGold}`}>
              <span className={styles.chipLabel}>LEVEL</span>
              <span className={styles.chipValue}>{level}</span>
            </div>
            <div className={styles.chip}>
              <span className={styles.chipLabel}>LANE</span>
              <span className={styles.chipValue}>{currentLane + 1}/3</span>
            </div>
            {shieldActive && (
              <div className={`${styles.chip} ${styles.chipShield}`}>
                <span className={styles.chipLabel}>🛡 SHIELD</span>
                <span className={styles.chipValue}>{shieldSecs}s</span>
              </div>
            )}
            {slowMoActive && (
              <div className={`${styles.chip} ${styles.chipSlowMo}`}>
                <span className={styles.chipLabel}>⚡ SLOW</span>
                <span className={styles.chipValue}>{slowSecs}s</span>
              </div>
            )}
          </div>

          <div className={styles.hudRight}>
            <button className={styles.iconBtn} onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
              {muted ? '🔇' : '🔊'}
            </button>
            <button className={styles.iconBtn} onClick={togglePause} aria-label={isPlaying ? 'Pause' : 'Resume'}>
              {isPlaying ? '⏸' : '▶'}
            </button>
          </div>
        </header>
      )}

      {/* ── Road ── */}
      <Road>
        {obstacles.map((obs) => (
          <div
            key={obs.id}
            className={obs.type === 'normal' ? styles.obstacleSlot : styles.powerUpSlot}
            style={{ left: `${LANE_PERCENTS[obs.lane]}%`, top: `${obs.y}px` }}
          >
            {obs.type === 'normal'
              ? <ObstacleCar lane={obs.lane} />
              : <PowerUpBadge type={obs.type} />
            }
          </div>
        ))}

        {/* Player car */}
        <div
          className={`${styles.carSlot} ${gameOver ? styles.carCrashed : ''} ${shieldActive ? styles.carShielded : ''}`}
          style={{
            left: `${LANE_PERCENTS[currentLane]}%`,
            transition: 'left 0.14s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <PlayerCar lane={currentLane} prevLane={prevLane} skin={skin} />
        </div>
      </Road>

      {/* ── Keyboard hint (desktop) ── */}
      {isPlaying && (
        <div className={styles.keyHints}>
          <kbd className={styles.key}>←</kbd>
          <span className={styles.keyLabel}>switch lane</span>
          <kbd className={styles.key}>→</kbd>
        </div>
      )}

      {/* ── Mobile controls ── */}
      {isPlaying && (
        <div className={styles.mobileControls}>
          <button className={styles.ctrlBtn} onPointerDown={() => switchLane(-1)} aria-label="Left">◀</button>
          <button className={styles.ctrlBtn} onPointerDown={() => switchLane(+1)} aria-label="Right">▶</button>
        </div>
      )}

      {/* ── Overlays ── */}
      {gameState === 'start' && (
        <StartScreen
          initialSkin={skin}
          initialMuted={muted}
          highScore={highScore}
          onStart={handleStart}
        />
      )}

      {gameState === 'countdown' && <Countdown onDone={handleCountdownDone} />}

      {gameState === 'paused' && (
        <div className={styles.pauseOverlay} onClick={togglePause} role="button" aria-label="Resume">
          <div className={styles.pauseCard}>
            <p className={styles.pauseTitle}>PAUSED</p>
            <p className={styles.pauseHint}>Press <kbd>Esc</kbd> or tap to resume</p>
            <button className={styles.resumeBtn} onClick={togglePause}>▶ RESUME</button>
          </div>
        </div>
      )}

      {showParticles && (
        <ParticleExplosion x={particlePos.x} y={particlePos.y} onDone={() => setShowParticles(false)} />
      )}

      {gameOver && (
        <GameOverModal
          score={score}
          highScore={highScore}
          isNewRecord={score > 0 && score >= highScore}
          onRestart={handleRestart}
        />
      )}
    </div>
  );
}
