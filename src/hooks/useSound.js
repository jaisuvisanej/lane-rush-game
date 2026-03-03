import { useEffect } from 'react';

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  Shared Audio Context
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
let _ctx   = null;
let _muted = false;

function getCtx() {
  if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (_ctx.state === 'suspended') _ctx.resume();
  return _ctx;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  SFX
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
function playWhoosh() {
  if (_muted) return;
  try {
    const ctx = getCtx(); const t = ctx.currentTime;
    const bufLen = Math.floor(ctx.sampleRate * 0.12);
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    src.connect(bp); bp.connect(g); g.connect(ctx.destination);
    src.start(t); src.stop(t + 0.13);
  } catch { /* ignore */ }
}

function playCrash() {
  if (_muted) return;
  stopBGMusic(); // music off on crash
  try {
    const ctx = getCtx(); const t = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, t); osc.frequency.exponentialRampToValueAtTime(25, t + 0.5);
    const dist = ctx.createWaveShaper(); dist.curve = makeDistortionCurve(300); dist.oversample = '4x';
    const og = ctx.createGain(); og.gain.setValueAtTime(0.6, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc.connect(dist); dist.connect(og); og.connect(ctx.destination); osc.start(t); osc.stop(t + 0.55);
    const bLen = Math.floor(ctx.sampleRate * 0.18);
    const nbuf = ctx.createBuffer(1, bLen, ctx.sampleRate);
    const nd = nbuf.getChannelData(0); for (let i = 0; i < bLen; i++) nd[i] = Math.random() * 2 - 1;
    const ns = ctx.createBufferSource(); ns.buffer = nbuf;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000;
    const ng = ctx.createGain(); ng.gain.setValueAtTime(0.4, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    ns.connect(hp); hp.connect(ng); ng.connect(ctx.destination); ns.start(t); ns.stop(t + 0.2);
  } catch { /* ignore */ }
}

function playPowerUp() {
  if (_muted) return;
  try {
    const ctx = getCtx(); const t = ctx.currentTime;
    const osc = ctx.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(440, t); osc.frequency.exponentialRampToValueAtTime(880, t + 0.12);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.3, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(g); g.connect(ctx.destination); osc.start(t); osc.stop(t + 0.2);
  } catch { /* ignore */ }
}

function makeDistortionCurve(amount) {
  const n = 256, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i * 2) / n - 1; c[i] = ((Math.PI + amount) * x) / (Math.PI + amount * Math.abs(x)); }
  return c;
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  Background Music  — Web Audio scheduler (no files needed)
//
//  Style: driving synthwave / neon arcade
//  BPM: 128, 4/4 — 16-step pattern at eighth-note resolution
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
const BPM      = 128;
const EIGHTH_S = 60 / BPM / 2;        // duration of one eighth note (seconds)
const LOOKAHEAD = 0.12;               // schedule window (seconds ahead)
const SCHED_MS  = 25;                  // re-schedule interval (ms)
const PAT_LEN   = 16;                  // steps per pattern loop

// C minor pentatonic bass (C2 / D#2 / F2 / G2 / A#2)
const BASS = [65.41, 65.41, 77.78, 65.41, 87.31, 65.41, 77.78, 65.41,
              65.41, 65.41, 77.78, 87.31, 98.00, 87.31, 77.78, 65.41];

// Arpeggio one octave up
const ARP  = [261.63, 311.13, 349.23, 392.00, 466.16, 392.00, 349.23, 311.13,
              261.63, 392.00, 349.23, 311.13, 392.00, 466.16, 523.25, 392.00];

// Chord hits (every 4 steps) — stacked notes for pad feel
const CHORD_STEPS = new Set([0, 8]);
const CHORD_NOTES = [130.81, 155.56, 196.00]; // C3 Eb3 G3

let _bgRunning  = false;
let _bgSchedId  = null;
let _bgNextT    = 0;
let _bgStep     = 0;
let _masterGain = null; // master volume node for fade

function scheduleBgStep(ctx, master, t, step) {
  const i = step % PAT_LEN;

  // — Bass —
  {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = BASS[i];
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 550; lp.Q.value = 4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + EIGHTH_S * 0.75);
    o.connect(lp); lp.connect(g); g.connect(master); o.start(t); o.stop(t + EIGHTH_S);
  }

  // — Arpeggio (every step, quieter) —
  {
    const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = ARP[i];
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.005); g.gain.exponentialRampToValueAtTime(0.001, t + EIGHTH_S * 0.55);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + EIGHTH_S * 0.6);
  }

  // — Pad chord —
  if (CHORD_STEPS.has(i)) {
    for (const freq of CHORD_NOTES) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + EIGHTH_S * 3.8);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + EIGHTH_S * 4);
    }
  }

  // — Kick (on quarter-note beats: steps 0, 4, 8, 12) —
  if (i % 4 === 0) {
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(0.001, t + 0.12);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.14);
  }

  // — Snare (steps 4, 12 = beats 2 & 4) —
  if (i === 4 || i === 12) {
    const len = Math.floor(ctx.sampleRate * 0.08);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0); for (let k = 0; k < len; k++) d[k] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3000; bp.Q.value = 0.5;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.15, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    src.connect(bp); bp.connect(g); g.connect(master); src.start(t); src.stop(t + 0.09);
  }

  // — Hi-hat (off-beats: odd steps) —
  if (i % 2 === 1) {
    const len = Math.floor(ctx.sampleRate * 0.03);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0); for (let k = 0; k < len; k++) d[k] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 8000;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    src.connect(hp); hp.connect(g); g.connect(master); src.start(t); src.stop(t + 0.035);
  }
}

function bgLoop() {
  if (!_bgRunning || !_ctx || !_masterGain) return;
  const now = _ctx.currentTime;
  while (_bgNextT < now + LOOKAHEAD) {
    scheduleBgStep(_ctx, _masterGain, _bgNextT, _bgStep);
    _bgStep++;
    _bgNextT += EIGHTH_S;
  }
  _bgSchedId = setTimeout(bgLoop, SCHED_MS);
}

export function startBGMusic() {
  if (_bgRunning || _muted) return;
  try {
    const ctx = getCtx();
    _masterGain = ctx.createGain();
    _masterGain.gain.setValueAtTime(0, ctx.currentTime);
    _masterGain.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.5); // gentle fade-in
    _masterGain.connect(ctx.destination);
    _bgRunning = true;
    _bgStep    = 0;
    _bgNextT   = ctx.currentTime + 0.15;
    bgLoop();
  } catch { /* ignore */ }
}

export function stopBGMusic() {
  if (!_bgRunning) return;
  _bgRunning = false;
  clearTimeout(_bgSchedId);
  _bgSchedId = null;
  // Fade out master then disconnect
  if (_masterGain && _ctx) {
    const now = _ctx.currentTime;
    _masterGain.gain.cancelScheduledValues(now);
    _masterGain.gain.setValueAtTime(_masterGain.gain.value, now);
    _masterGain.gain.linearRampToValueAtTime(0, now + 0.3);
    setTimeout(() => { try { _masterGain.disconnect(); } catch { /**/ } _masterGain = null; }, 400);
  }
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
//  Hook
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
export function useSound(muted = false) {
  useEffect(() => { _muted = muted; }, [muted]);
  return { playWhoosh, playCrash, playPowerUp, startBGMusic, stopBGMusic };
}
