// Scene backdrops: sky, ground and the big shapes both panels share.
// Painted in stage units (100 wide, 84 tall) scaled by `u`.
function grad(ctx, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}
function hill(ctx, u, y, amp, color, phase = 0) {
  ctx.beginPath(); ctx.moveTo(0, 84 * u);
  for (let x = 0; x <= 100; x += 4) {
    ctx.lineTo(x * u, (y + Math.sin((x / 100) * Math.PI * 2 + phase) * amp) * u);
  }
  ctx.lineTo(100 * u, 84 * u); ctx.closePath();
  ctx.fillStyle = color; ctx.fill();
}
function waves(ctx, u, y0, color) {
  ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.6, u * 0.32); ctx.lineCap = 'round';
  for (let row = 0; row < 4; row++) {
    for (let x = (row % 2) * 6; x < 100; x += 13) {
      const y = (y0 + row * 4.4) * u;
      ctx.beginPath(); ctx.arc(x * u, y, u * 2.6, Math.PI * 1.08, Math.PI * 1.72); ctx.stroke();
    }
  }
}
function bunting(ctx, u, y, sag, colors) {
  for (const [x0, x1] of [[0, 34], [33, 67], [66, 100]]) {
    ctx.strokeStyle = 'rgba(34,48,60,.45)'; ctx.lineWidth = Math.max(1.3, u * 0.22);
    ctx.beginPath(); ctx.moveTo(x0 * u, y * u);
    ctx.quadraticCurveTo(((x0 + x1) / 2) * u, (y + sag * 2) * u, x1 * u, y * u); ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * ((x0 + x1) / 2) + t * t * x1;
      const yy = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * (y + sag * 2) + t * t * y;
      ctx.beginPath();
      ctx.moveTo((x - 1.7) * u, yy * u); ctx.lineTo((x + 1.7) * u, yy * u);
      ctx.lineTo(x * u, (yy + 4.2) * u); ctx.closePath();
      ctx.fillStyle = colors[i % colors.length]; ctx.fill();
    }
  }
}

const BACKGROUNDS = {
  harbor(ctx, u) {
    ctx.fillStyle = grad(ctx, 84 * u, [[0, '#a8d8ea'], [0.45, '#fdeecb'], [0.62, '#f9d9a8']]);
    ctx.fillRect(0, 0, 100 * u, 84 * u);
    hill(ctx, u, 52, 3.2, '#7fb069', 0.6);
    hill(ctx, u, 57, 2.4, '#5d9c68', 2.4);
    ctx.fillStyle = '#e8d3a2'; ctx.fillRect(0, 60 * u, 100 * u, 4.5 * u);
    ctx.fillStyle = grad(ctx, 84 * u, [[0.76, '#3d8fa8'], [1, '#256b84']]);
    ctx.fillRect(0, 64.5 * u, 100 * u, 19.5 * u);
    waves(ctx, u, 68, 'rgba(255,255,255,.5)');
    ctx.fillStyle = 'rgba(255,209,102,.35)';
    ctx.beginPath(); ctx.ellipse(14 * u, 72 * u, 7 * u, 8 * u, 0, 0, Math.PI * 2); ctx.fill();
  },
  market(ctx, u) {
    ctx.fillStyle = grad(ctx, 84 * u, [[0, '#9fd4ec'], [0.55, '#e8f4f2']]);
    ctx.fillRect(0, 0, 100 * u, 84 * u);
    hill(ctx, u, 46, 2.6, '#a8c8a0', 1.2);
    ctx.fillStyle = '#e5cf9f'; ctx.fillRect(0, 56 * u, 100 * u, 28 * u);
    ctx.strokeStyle = 'rgba(160,125,75,.35)'; ctx.lineWidth = Math.max(1.2, u * 0.2);
    for (let y = 60; y < 84; y += 5) {
      ctx.beginPath(); ctx.moveTo(0, y * u); ctx.lineTo(100 * u, y * u); ctx.stroke();
      for (let x = (y % 10 ? 4 : 9); x < 100; x += 10) {
        ctx.beginPath(); ctx.moveTo(x * u, y * u); ctx.lineTo(x * u, (y + 5) * u); ctx.stroke();
      }
    }
    bunting(ctx, u, 24, 3.4, ['#ef6461', '#f2b544', '#1f8a8c', '#e88bb0']);
  },
  garden(ctx, u) {
    ctx.fillStyle = grad(ctx, 84 * u, [[0, '#a5dcf0'], [0.5, '#eef7dc']]);
    ctx.fillRect(0, 0, 100 * u, 84 * u);
    hill(ctx, u, 44, 3.6, '#8fc97f', 0.4);
    hill(ctx, u, 56, 2.8, '#6db364', 2.8);
    ctx.fillStyle = '#57a05c'; ctx.fillRect(0, 64 * u, 100 * u, 20 * u);
    ctx.fillStyle = '#e8d3a2';
    ctx.beginPath();
    ctx.moveTo(44 * u, 84 * u); ctx.quadraticCurveTo(48 * u, 70 * u, 52 * u, 62 * u);
    ctx.lineTo(58 * u, 62 * u); ctx.quadraticCurveTo(56 * u, 72 * u, 60 * u, 84 * u);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7fc4d8';
    ctx.beginPath(); ctx.ellipse(30 * u, 79 * u, 17 * u, 4.6 * u, 0, 0, Math.PI * 2); ctx.fill();
    waves(ctx, u, 78.4, 'rgba(255,255,255,.55)');
  },
  festival(ctx, u) {
    ctx.fillStyle = grad(ctx, 84 * u, [[0, '#16233f'], [0.55, '#2b3a63'], [0.8, '#4a3a5e']]);
    ctx.fillRect(0, 0, 100 * u, 84 * u);
    hill(ctx, u, 54, 2.4, '#24304f', 1.8);
    ctx.fillStyle = '#3a3350'; ctx.fillRect(0, 62 * u, 100 * u, 22 * u);
    ctx.strokeStyle = 'rgba(255,233,168,.14)'; ctx.lineWidth = Math.max(1.2, u * 0.2);
    for (let y = 67; y < 84; y += 5.5) {
      ctx.beginPath(); ctx.moveTo(0, y * u); ctx.lineTo(100 * u, y * u); ctx.stroke();
    }
    bunting(ctx, u, 27, 3.2, ['#ef6461', '#f2b544', '#e88bb0', '#7fb069']);
    bunting(ctx, u, 33, 2.6, ['#f2b544', '#1f8a8c', '#ef6461', '#fdf6e9']);
  },
};

export function paintBackground(ctx, sceneKey, unit) {
  BACKGROUNDS[sceneKey](ctx, unit);
}
