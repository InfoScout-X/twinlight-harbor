// All drawing: the two pictures, markers, HUD, magnifier and overlays.
// Scenes are pre-rendered to offscreen canvases once per round; each frame
// blits them and draws the live layer (rings, cursor, timer) on top.
import { VIEW, PANEL, COLORS, ROUNDS } from './config.js';
import { paintBackground } from './backgrounds.js';
import { paintItem } from './painters.js';

export const BUTTONS = {
  hint:  { x: 1052, y: 26, w: 92, h: 44, label: 'Hint (H)' },
  pause: { x: 1156, y: 26, w: 44, h: 44, label: '❚❚' },
  mute:  { x: 1210, y: 26, w: 44, h: 44, label: '♪' },
  primary: { x: 490, y: 512, w: 300, h: 62 },
};
const FONT = '"Avenir Next", "Segoe UI", system-ui, sans-serif';
const unit = PANEL.w / 100;

export function renderSceneCanvas(sceneKey, items) {
  const canvas = document.createElement('canvas');
  canvas.width = PANEL.w * 2;
  canvas.height = PANEL.h * 2;
  const ctx = canvas.getContext('2d');
  ctx.scale(2, 2);
  paintBackground(ctx, sceneKey, unit);
  const sorted = items.slice().sort((a, b) => a.y - b.y);
  for (const item of sorted) paintItem(ctx, item, unit);
  return canvas;
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function text(ctx, str, x, y, size, color, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawMarker(ctx, sx, sy, t, reveal = false) {
  const pulse = 1 + Math.sin(t * 4) * 0.05;
  ctx.save();
  ctx.beginPath(); ctx.arc(sx, sy, 30 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = reveal ? COLORS.teal : COLORS.coral;
  ctx.lineWidth = 5; ctx.setLineDash(reveal ? [8, 7] : []);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(sx, sy, 36 * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,250,240,.9)'; ctx.lineWidth = 2.5; ctx.stroke();
  if (!reveal) {
    ctx.beginPath(); ctx.arc(sx + 24, sy - 24, 13, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.gold; ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx + 18, sy - 24); ctx.lineTo(sx + 22.5, sy - 19.5); ctx.lineTo(sx + 30.5, sy - 29);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPanel(ctx, state, side, image, t) {
  const x = side === 0 ? PANEL.leftX : PANEL.rightX;
  const shake = state.shake > 0 ? Math.sin(t * 70) * 4 * state.shake : 0;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  rr(ctx, x - 6 + shake, PANEL.y - 6, PANEL.w + 12, PANEL.h + 12, 18, COLORS.cream);
  ctx.restore();
  ctx.save();
  rr(ctx, x + shake, PANEL.y, PANEL.w, PANEL.h, 12);
  ctx.clip();
  ctx.drawImage(image, x + shake, PANEL.y, PANEL.w, PANEL.h);
  for (const diff of state.round.diffs) {
    const sx = x + shake + diff.x * unit, sy = PANEL.y + diff.y * unit;
    if (diff.found) drawMarker(ctx, sx, sy, t);
    else if (state.mode === 'gameover') drawMarker(ctx, sx, sy, t, true);
  }
  if (state.hintRing && state.hintRing.until > t) {
    const { x: hx, y: hy } = state.hintRing;
    const sx = x + shake + hx * unit, sy = PANEL.y + hy * unit;
    ctx.beginPath(); ctx.arc(sx, sy, 74 + Math.sin(t * 6) * 8, 0, Math.PI * 2);
    ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 5; ctx.setLineDash([14, 10]); ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const fx of state.effects) {
    if (fx.panel !== side) continue;
    const age = t - fx.at;
    if (age > 0.9) continue;
    const sx = x + shake + fx.x * unit, sy = PANEL.y + fx.y * unit;
    if (fx.type === 'wrong') {
      ctx.strokeStyle = `rgba(239,100,97,${1 - age})`; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - 17, sy - 17); ctx.lineTo(sx + 17, sy + 17);
      ctx.moveTo(sx + 17, sy - 17); ctx.lineTo(sx - 17, sy + 17);
      ctx.stroke();
    } else if (fx.type === 'burst') {
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + fx.seed;
        const d = 14 + age * 90;
        ctx.beginPath();
        ctx.arc(sx + Math.cos(a) * d, sy + Math.sin(a) * d, 5 * (1 - age), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(242,181,68,${1 - age})`; ctx.fill();
      }
    } else if (fx.type === 'score') {
      text(ctx, fx.label, sx, sy - 44 - age * 46, 26,
        `rgba(23,56,74,${1 - age * 0.8})`, 'center', 800);
    }
  }
  ctx.restore();
  const label = side === 0 ? 'ORIGINAL' : 'SPOT THE CHANGES';
  rr(ctx, x + 14, PANEL.y + 12, side === 0 ? 104 : 168, 30, 15, 'rgba(23,56,74,.82)');
  text(ctx, label, x + 14 + (side === 0 ? 52 : 84), PANEL.y + 28, 14.5, '#fff', 'center', 800);
}

function drawMagnifier(ctx, state, images) {
  const m = state.mouse;
  if (!m || state.mode !== 'playing') return;
  const side = m.x >= PANEL.rightX ? 1 : 0;
  const px = side === 0 ? PANEL.leftX : PANEL.rightX;
  if (m.x < px || m.x > px + PANEL.w || m.y < PANEL.y || m.y > PANEL.y + PANEL.h) return;
  const zoom = 1.6, r = 72;
  ctx.save();
  ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(images[side],
    (m.x - px) * 2 - (r / zoom) * 2, (m.y - PANEL.y) * 2 - (r / zoom) * 2,
    (r * 2 / zoom) * 2, (r * 2 / zoom) * 2,
    m.x - r, m.y - r, r * 2, r * 2);
  for (const diff of state.round.diffs) {
    if (!diff.found) continue;
    const sx = m.x + (px + diff.x * unit - m.x) * zoom;
    const sy = m.y + (PANEL.y + diff.y * unit - m.y) * zoom;
    if (Math.hypot(sx - m.x, sy - m.y) < r + 40) drawMarker(ctx, sx, sy, state.t);
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(m.x, m.y, r - 4, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,250,240,.85)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = COLORS.ink; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(m.x + r * 0.72, m.y + r * 0.72);
  ctx.lineTo(m.x + r * 1.08, m.y + r * 1.08);
  ctx.stroke();
}

function drawCursor(ctx, state, t) {
  if (state.mode !== 'playing' || !state.cursor.visible) return;
  const px = state.cursor.panel === 0 ? PANEL.leftX : PANEL.rightX;
  const sx = px + state.cursor.x * unit, sy = PANEL.y + state.cursor.y * unit;
  ctx.save();
  ctx.beginPath(); ctx.arc(sx, sy, 24 + Math.sin(t * 5) * 2, 0, Math.PI * 2);
  ctx.strokeStyle = COLORS.deep; ctx.lineWidth = 3.5; ctx.setLineDash([7, 6]); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = COLORS.coral; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.beginPath();
    ctx.moveTo(sx + dx * 10, sy + dy * 10);
    ctx.lineTo(sx + dx * 20, sy + dy * 20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHud(ctx, state) {
  const round = ROUNDS[state.roundIndex];
  const remaining = state.round.diffs.filter((d) => !d.found).length;
  const total = state.round.diffs.length;
  text(ctx, 'TWINLIGHT HARBOR', 36, 34, 25, COLORS.cream, 'left', 900);
  text(ctx, `Round ${state.roundIndex + 1} of ${ROUNDS.length} · ${round.name}`,
    36, 64, 17, COLORS.soft, 'left', 600);
  // Remaining counter — the heart of the HUD.
  rr(ctx, 452, 18, 376, 66, 18, 'rgba(255,250,240,.12)');
  text(ctx, `${remaining}`, 500, 52, 44, remaining <= 2 ? COLORS.gold : COLORS.cream, 'center', 900);
  text(ctx, remaining === 1 ? 'difference to find' : 'differences to find',
    528, 52, 21, COLORS.cream, 'left', 700);
  for (let i = 0; i < total; i++) {
    ctx.beginPath(); ctx.arc(478 + i * 26, 95, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < total - remaining ? COLORS.gold : 'rgba(255,250,240,.28)';
    ctx.fill();
  }
  text(ctx, `Score ${state.score}`, 1016, 34, 23, COLORS.cream, 'right', 800);
  if (state.combo >= 2) {
    text(ctx, `Combo ×${state.combo}`, 1016, 64, 17, COLORS.gold, 'right', 800);
  } else {
    text(ctx, `Hints left ${state.hints}`, 1016, 64, 16, COLORS.soft, 'right', 600);
  }
  for (const key of ['hint', 'pause', 'mute']) {
    const b = BUTTONS[key];
    rr(ctx, b.x, b.y, b.w, b.h, 12, key === 'hint' && state.hints > 0 ? COLORS.gold : 'rgba(255,250,240,.14)');
    const label = key === 'mute' && state.muted ? '✕' : b.label;
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, key === 'hint' ? 17 : 19,
      key === 'hint' && state.hints > 0 ? COLORS.ink : COLORS.cream, 'center', 800);
  }
  // Timer bar.
  const frac = Math.max(0, state.timeLeft / round.seconds);
  rr(ctx, 36, 106, VIEW.w - 72, 8, 4, 'rgba(255,250,240,.16)');
  rr(ctx, 36, 106, (VIEW.w - 72) * frac, 8, 4,
    state.timeLeft < 20 ? COLORS.coral : COLORS.teal);
  text(ctx, `${Math.ceil(state.timeLeft)}s`, VIEW.w - 36, 84, 16,
    state.timeLeft < 20 ? COLORS.coral : COLORS.soft, 'right', 800);
}

function drawFooter(ctx, state) {
  text(ctx,
    'Click either picture to mark  ·  Mouse = magnifier  ·  Arrows + Enter = keyboard mark  ·  ' +
    'Q switch picture  ·  H hint  ·  P pause  ·  M mute',
    VIEW.w / 2, 684, 16.5, 'rgba(253,246,233,.78)', 'center', 600);
  if (state.message && state.t < state.message.until) {
    text(ctx, state.message.text, VIEW.w / 2, 652, 20, COLORS.gold, 'center', 800);
  }
}

function overlayCard(ctx, title, lines, buttonLabel, accent = COLORS.coral) {
  ctx.fillStyle = 'rgba(14,28,40,.62)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  rr(ctx, 330, 150, 620, 440, 26, COLORS.paper);
  rr(ctx, 330, 150, 620, 12, 6, accent);
  text(ctx, title, VIEW.w / 2, 226, 46, COLORS.ink, 'center', 900);
  lines.forEach((line, i) => {
    text(ctx, line, VIEW.w / 2, 292 + i * 38, 20.5, '#41586a', 'center', 600);
  });
  const b = BUTTONS.primary;
  rr(ctx, b.x, b.y, b.w, b.h, 16, accent);
  text(ctx, buttonLabel, b.x + b.w / 2, b.y + b.h / 2 + 1, 24, '#fff', 'center', 900);
}

function drawOverlay(ctx, state) {
  if (state.mode === 'title') {
    overlayCard(ctx, 'Twinlight Harbor', [
      'Two pictures of the same little harbor town —',
      'but the right-hand one has been quietly changed.',
      'Find every difference before the light runs out.',
      'Wrong clicks cost 5 seconds. Hints cost points.',
      'Eight rounds, from 5 differences to 12.',
    ], 'Start hunting  ↵');
  } else if (state.mode === 'paused') {
    overlayCard(ctx, 'Paused', ['The harbor holds its breath.', '', 'Press P or click to keep hunting.'],
      'Keep hunting', COLORS.teal);
  } else if (state.mode === 'roundclear') {
    const stars = state.lastStars;
    overlayCard(ctx, 'Round clear!', [
      `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}`,
      `Time to spare: ${Math.ceil(state.timeLeft)}s · Wrong clicks: ${state.wrong}`,
      `Score so far: ${state.score}`,
      state.roundIndex + 1 < ROUNDS.length
        ? `Next: ${ROUNDS[state.roundIndex + 1].name} — ${ROUNDS[state.roundIndex + 1].diffs} differences`
        : 'That was the last round…',
    ], state.roundIndex + 1 < ROUNDS.length ? 'Next round  ↵' : 'See the finale  ↵', COLORS.teal);
  } else if (state.mode === 'gameover') {
    const remaining = state.round.diffs.filter((d) => !d.found).length;
    overlayCard(ctx, 'Out of light', [
      `${remaining} difference${remaining === 1 ? '' : 's'} slipped past you —`,
      'they are ringed in teal behind this card.',
      `Score: ${state.score} · Reached round ${state.roundIndex + 1}`,
    ], 'Try the round again  ↵');
  } else if (state.mode === 'win') {
    overlayCard(ctx, 'Harbor master!', [
      'Every difference in all eight rounds, found.',
      `Final score: ${state.score}`,
      `Wrong clicks all game: ${state.totalWrong}`,
    ], 'Play again  ↵', COLORS.gold);
  }
}

export function drawGame(ctx, state, images) {
  const t = state.t;
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  bg.addColorStop(0, '#1b3a4f'); bg.addColorStop(1, '#10242f');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawPanel(ctx, state, 0, images[0], t);
  drawPanel(ctx, state, 1, images[1], t);
  drawHud(ctx, state);
  drawFooter(ctx, state);
  drawMagnifier(ctx, state, images);
  drawCursor(ctx, state, t);
  drawOverlay(ctx, state);
}
