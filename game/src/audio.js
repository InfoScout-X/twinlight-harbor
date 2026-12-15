// Tiny synthesised sound effects — no audio files, no network.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, at, dur, type = 'sine', gain = 0.12) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const t0 = ctx.currentTime + at;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(gain, t0);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  find(combo = 0) {
    const base = 660 + Math.min(combo, 6) * 60;
    tone(base, 0, 0.16, 'triangle', 0.14);
    tone(base * 1.5, 0.07, 0.22, 'triangle', 0.12);
  },
  wrong() { tone(160, 0, 0.22, 'sawtooth', 0.06); tone(120, 0.05, 0.24, 'sawtooth', 0.05); },
  hint() { tone(880, 0, 0.14, 'sine', 0.09); tone(1174, 0.1, 0.2, 'sine', 0.09); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, 'triangle', 0.13)); },
  over() { [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.36, 'triangle', 0.11)); },
  click() { tone(520, 0, 0.07, 'triangle', 0.07); },
};
