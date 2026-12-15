// Twinlight Harbor — a spot-the-difference game in eight rounds.
// State machine, input (mouse magnifier + full keyboard play), timer,
// combo scoring, hints, and the ?shot= staging used for screenshots.
import { VIEW, PANEL, ROUNDS, SCORE } from './config.js';
import { buildRound, judgeClick } from './differences.js';
import { renderSceneCanvas, drawGame, BUTTONS } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { SHOTS } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seedBase = Number(params.get('seed')) || 20261215;

const state = {
  mode: 'title', t: 0, roundIndex: 0, round: null, images: [null, null],
  score: 0, combo: 0, hints: 0, wrong: 0, totalWrong: 0, timeLeft: 0,
  effects: [], hintRing: null, message: null, shake: 0, lastStars: 0,
  mouse: null, cursor: { panel: 1, x: 50, y: 42, visible: false },
  muted: false, frozen: false,
};

function announce(msg) { status.textContent = msg; }
function say(text, seconds = 2.4) { state.message = { text, until: state.t + seconds }; }

function startRound(index, keepScore = true) {
  const spec = ROUNDS[index];
  state.roundIndex = index;
  state.round = buildRound(spec.scene, spec.diffs, seedBase + index * 7919);
  state.images = [
    renderSceneCanvas(spec.scene, state.round.left),
    renderSceneCanvas(spec.scene, state.round.right),
  ];
  state.hints = spec.hints;
  state.wrong = 0;
  state.combo = 0;
  state.timeLeft = spec.seconds;
  state.effects = [];
  state.hintRing = null;
  if (!keepScore) { state.score = 0; state.totalWrong = 0; }
  state.mode = 'playing';
  announce(`${spec.name}. Find ${spec.diffs} differences.`);
}

function remaining() { return state.round.diffs.filter((d) => !d.found).length; }

function markAt(panel, x, y) {
  if (state.mode !== 'playing') return;
  const spec = ROUNDS[state.roundIndex];
  const { hit } = judgeClick(state.round, spec.radius, x, y);
  if (hit) {
    hit.found = true;
    state.combo += 1;
    const points = SCORE.find + (state.combo - 1) * SCORE.comboStep;
    state.score += points;
    sfx.find(state.combo);
    for (const p of [0, 1]) {
      state.effects.push({ type: 'burst', panel: p, x: hit.x, y: hit.y, at: state.t, seed: hit.id });
    }
    state.effects.push({ type: 'score', panel, x: hit.x, y: hit.y, at: state.t, label: `+${points}` });
    const left = remaining();
    say(left === 0 ? 'That was the last one!' :
      left === 1 ? 'One difference left…' : `${left} differences to find`);
    announce(`Found one. ${left} remaining.`);
    if (left === 0) finishRound();
  } else {
    state.combo = 0;
    state.wrong += 1;
    state.totalWrong += 1;
    state.timeLeft = Math.max(0, state.timeLeft - SCORE.wrongSeconds);
    state.shake = 1;
    sfx.wrong();
    state.effects.push({ type: 'wrong', panel, x, y, at: state.t });
    say(`Not there — minus ${SCORE.wrongSeconds} seconds`);
    if (state.timeLeft <= 0) gameOver();
  }
}

function finishRound() {
  const bonus = Math.ceil(state.timeLeft) * SCORE.secondBonus;
  state.score += bonus;
  state.lastStars = state.wrong === 0 && state.timeLeft > 45 ? 3
    : state.wrong <= 2 ? 2 : 1;
  state.mode = 'roundclear';
  sfx.clear();
  announce(`Round clear. Time bonus ${bonus}. Score ${state.score}.`);
}

function gameOver() {
  state.mode = 'gameover';
  sfx.over();
  announce('Out of time.');
}

function useHint() {
  if (state.mode !== 'playing' || state.hints <= 0) return;
  const open = state.round.diffs.filter((d) => !d.found);
  if (!open.length) return;
  const target = open[Math.floor(Math.random() * open.length)];
  state.hints -= 1;
  state.score = Math.max(0, state.score - SCORE.hintCost);
  state.combo = 0;
  state.hintRing = { x: target.x, y: target.y, until: state.t + 3.2 };
  sfx.hint();
  say(`Hint: look inside the gold ring (−${SCORE.hintCost})`);
}

function primaryAction() {
  sfx.click();
  if (state.mode === 'title') startRound(0, false);
  else if (state.mode === 'paused') state.mode = 'playing';
  else if (state.mode === 'roundclear') {
    if (state.roundIndex + 1 < ROUNDS.length) startRound(state.roundIndex + 1);
    else { state.mode = 'win'; sfx.clear(); }
  } else if (state.mode === 'gameover') {
    state.score = Math.max(0, state.score - 200);
    startRound(state.roundIndex);
  } else if (state.mode === 'win') startRound(0, false);
}

function panelPoint(mx, my) {
  for (const [panel, px] of [[0, PANEL.leftX], [1, PANEL.rightX]]) {
    if (mx >= px && mx <= px + PANEL.w && my >= PANEL.y && my <= PANEL.y + PANEL.h) {
      return { panel, x: ((mx - px) / PANEL.w) * 100, y: ((my - PANEL.y) / PANEL.h) * PANEL.sceneH };
    }
  }
  return null;
}
function inButton(b, mx, my) { return mx >= b.x && mx <= b.x + b.w && my >= b.y && my <= b.y + b.h; }

function toView(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

canvas.addEventListener('pointermove', (event) => { state.mouse = toView(event); });
canvas.addEventListener('pointerleave', () => { state.mouse = null; });
canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toView(event);
  if (state.mode !== 'playing') {
    if (inButton(BUTTONS.primary, x, y)) primaryAction();
    return;
  }
  if (inButton(BUTTONS.hint, x, y)) return useHint();
  if (inButton(BUTTONS.pause, x, y)) { state.mode = 'paused'; return; }
  if (inButton(BUTTONS.mute, x, y)) return toggleMute();
  const point = panelPoint(x, y);
  if (point) markAt(point.panel, point.x, point.y);
});

function toggleMute() {
  state.muted = !state.muted;
  setMuted(state.muted);
  say(state.muted ? 'Sound off' : 'Sound on', 1.2);
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  if (key === 'm') return toggleMute();
  if (state.mode !== 'playing') {
    if (key === 'enter' || key === ' ') primaryAction();
    else if (key === 'p' && state.mode === 'paused') state.mode = 'playing';
    return;
  }
  const step = event.shiftKey ? 0.8 : 2.4;
  const cursor = state.cursor;
  if (key.startsWith('arrow')) {
    cursor.visible = true;
    if (key === 'arrowleft') cursor.x = Math.max(1, cursor.x - step);
    if (key === 'arrowright') cursor.x = Math.min(99, cursor.x + step);
    if (key === 'arrowup') cursor.y = Math.max(1, cursor.y - step);
    if (key === 'arrowdown') cursor.y = Math.min(PANEL.sceneH - 1, cursor.y + step);
  } else if (key === 'enter' || key === ' ') {
    cursor.visible = true;
    markAt(cursor.panel, cursor.x, cursor.y);
  } else if (key === 'q' || key === 'tab') {
    event.preventDefault();
    cursor.visible = true;
    cursor.panel = cursor.panel === 0 ? 1 : 0;
    say(cursor.panel === 0 ? 'Marking the original' : 'Marking the changed picture', 1.2);
  } else if (key === 'h') useHint();
  else if (key === 'p' || key === 'escape') state.mode = 'paused';
  else if (key === 'r') startRound(state.roundIndex);
});

// Screenshot staging: play the real rules, then freeze the clock.
function stageShot(name) {
  const shot = SHOTS[name];
  if (!shot) return false;
  startRound(shot.round, false);
  state.score = 0;
  const targets = state.round.diffs.slice(0, Math.min(shot.found, state.round.diffs.length));
  for (const diff of targets) markAt(1, diff.x, diff.y);
  for (let i = 0; i < (shot.wrong || 0); i++) {
    // A genuinely empty corner: far from every difference in this round.
    let spot = { x: 3, y: 3 }, best = -1;
    for (let x = 3; x < 100; x += 3) for (let y = 3; y < 84; y += 3) {
      const d = Math.min(...state.round.diffs.map((df) => Math.hypot(df.x - x, df.y - y)));
      if (d > best) { best = d; spot = { x, y }; }
    }
    markAt(1, spot.x, spot.y);
  }
  state.combo = shot.combo || state.combo;
  state.timeLeft = shot.secondsLeft;
  if (shot.hint) {
    const open = state.round.diffs.find((d) => !d.found);
    state.hints -= 1;
    state.hintRing = { x: open.x, y: open.y, until: Infinity };
    say('Hint: look inside the gold ring (−150)', Infinity);
  }
  if (shot.mode === 'title') state.mode = 'title';
  if (shot.mode === 'roundclear') {
    for (const diff of state.round.diffs) if (!diff.found) markAt(1, diff.x, diff.y);
    state.timeLeft = shot.secondsLeft;
    state.wrong = shot.wrong;
    state.lastStars = 3;
  }
  state.effects = state.effects.filter((fx) => fx.type === 'score').slice(-1);
  for (const fx of state.effects) fx.at = -0.15;
  state.mouse = name === 'cover' ? { x: 1012, y: 542 } : null;
  state.frozen = true;
  state.t = 12.3;
  return true;
}

startRound(0, false);
state.mode = 'title';
const shotName = params.get('shot');
if (shotName && stageShot(shotName)) {
  drawGame(ctx, state, state.images);
  window.__shotReady = true;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    state.t += dt;
    state.shake = Math.max(0, state.shake - dt * 3);
    if (state.mode === 'playing') {
      state.timeLeft -= dt;
      if (state.timeLeft <= 0) { state.timeLeft = 0; gameOver(); }
    }
    drawGame(ctx, state, state.images);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Exposed for the headless playtest; harmless in the browser.
window.__game = { state, startRound, markAt, useHint, primaryAction, remaining };
