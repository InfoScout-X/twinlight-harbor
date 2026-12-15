// Every object in the four scenes, painted from code — no image assets.
// A painter draws one item centred on (0,0); `s` is its width in pixels.
// Variant `v` flips a visible detail (lit window, stripes, spots, flag…),
// which is one of the ways a difference can hide.
const PAL = {
  house:  [['#f6e3c5', '#c65b4e'], ['#d9e8dd', '#3f7d6b'], ['#f3d9d7', '#8a5a8e'], ['#dcebf5', '#41618e']],
  boat:   [['#c65b4e', '#fdf6e9'], ['#2e7d8c', '#f6e3c5'], ['#e0a458', '#dcebf5']],
  tree:   [['#4e9a51', '#35703c'], ['#7fb069', '#4e7d46']],
  stall:  [['#ef6461', '#fdf6e9'], ['#1f8a8c', '#fdf6e9'], ['#f2b544', '#c65b4e'], ['#8a5a8e', '#f3d9d7']],
  balloon:['#ef6461', '#f2b544', '#1f8a8c', '#8a5a8e'],
  kite:   [['#ef6461', '#f2b544'], ['#1f8a8c', '#fdf6e9'], ['#f2b544', '#c65b4e'], ['#8a5a8e', '#f3d9d7']],
  umbrella:['#ef6461', '#1f8a8c', '#f2b544', '#8a5a8e'],
  flower: ['#ef6461', '#f2b544', '#e88bb0', '#8a5a8e'],
  cat:    ['#e8a15c', '#5b6b7a', '#f3ead8'],
  bird:   ['#41618e', '#c65b4e'],
  fish:   ['#e08a4c', '#5b9bb5'],
  buoy:   ['#ef6461', '#f2b544'],
  lantern:['#ef6461', '#f2b544', '#e88bb0', '#7fb069'],
  mushroom:['#c65b4e', '#8a5a8e'],
  pot:    ['#b56545', '#41618e', '#3f7d6b'],
  shell:  ['#f3d9d7', '#f6e3c5', '#e8b4b8'],
  star:   ['#ffe9a8', '#fff6d8'],
  sign:   ['#8a6a45', '#41618e'],
  crate:  ['#c99a63', '#a87c4f'],
  barrel: ['#a87c4f', '#7d5a3a'],
};
const pick = (arr, i) => arr[((i % arr.length) + arr.length) % arr.length];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

const PAINTERS = {
  sun(ctx, s) {
    ctx.strokeStyle = '#f2b544'; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.36, Math.sin(a) * s * 0.36);
      ctx.lineTo(Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5);
      ctx.stroke();
    }
    circle(ctx, 0, 0, s * 0.32, '#ffd166');
    circle(ctx, -s * 0.1, -s * 0.06, s * 0.035, '#8a5a2b');
    circle(ctx, s * 0.1, -s * 0.06, s * 0.035, '#8a5a2b');
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = s * 0.035;
    ctx.beginPath(); ctx.arc(0, s * 0.02, s * 0.13, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  moon(ctx, s, it) {
    circle(ctx, 0, 0, s * 0.34, '#f6eecb');
    circle(ctx, s * (it.v ? 0.05 : 0.18), -s * 0.1, s * 0.29, '#1d2b4a');
    circle(ctx, -s * 0.16, s * 0.12, s * 0.045, '#e3d5a8');
  },
  cloud(ctx, s, it) {
    const fill = it.c ? '#33415e' : '#ffffff';
    ctx.fillStyle = fill;
    for (const [x, y, r] of [[-0.28, 0.06, 0.2], [-0.08, -0.08, 0.27], [0.16, -0.04, 0.24], [0.32, 0.08, 0.17]]) {
      ctx.beginPath(); ctx.arc(x * s, y * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    rr(ctx, -s * 0.42, -s * 0.02, s * 0.84, s * 0.24, s * 0.12); ctx.fill();
  },
  star(ctx, s, it) {
    ctx.fillStyle = pick(PAL.star, it.c);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.2 : s * 0.48, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  },
  bird(ctx, s, it) {
    const body = pick(PAL.bird, it.c);
    ctx.strokeStyle = body; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-s * 0.22, s * 0.05, s * 0.24, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.22, s * 0.05, s * 0.24, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
    if (it.v) { circle(ctx, 0, s * 0.16, s * 0.09, '#f2b544'); }
  },
  kite(ctx, s, it) {
    const [a, b] = pick(PAL.kite, it.c);
    tri(ctx, 0, -s * 0.42, s * 0.3, 0, 0, 0, a);
    tri(ctx, 0, -s * 0.42, -s * 0.3, 0, 0, 0, b);
    tri(ctx, 0, s * 0.48, s * 0.3, 0, 0, 0, b);
    tri(ctx, 0, s * 0.48, -s * 0.3, 0, 0, 0, a);
    ctx.strokeStyle = 'rgba(34,48,60,.55)'; ctx.lineWidth = Math.max(1.4, s * 0.025);
    ctx.beginPath(); ctx.moveTo(0, s * 0.48);
    ctx.quadraticCurveTo(s * 0.25, s * 0.75, s * 0.05, s * 0.98); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const y = s * (0.62 + i * 0.14), x = s * (0.16 - i * 0.05);
      tri(ctx, x, y, x + s * 0.13, y - s * 0.05, x + s * 0.13, y + s * 0.06, i % 2 ? a : b);
    }
  },
  balloon(ctx, s, it) {
    const main = pick(PAL.balloon, it.c);
    ctx.beginPath(); ctx.ellipse(0, -s * 0.14, s * 0.3, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = main; ctx.fill();
    ctx.save(); ctx.clip();
    if (it.v) {
      ctx.fillStyle = 'rgba(255,250,240,.85)';
      for (const x of [-0.18, 0, 0.18]) ctx.fillRect(x * s - s * 0.045, -s * 0.55, s * 0.09, s * 0.85);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.ellipse(-s * 0.12, -s * 0.3, s * 0.09, s * 0.16, -0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    tri(ctx, -s * 0.06, s * 0.24, s * 0.06, s * 0.24, 0, s * 0.34, main);
    ctx.strokeStyle = 'rgba(34,48,60,.6)'; ctx.lineWidth = Math.max(1.4, s * 0.025);
    ctx.beginPath(); ctx.moveTo(0, s * 0.34);
    ctx.quadraticCurveTo(-s * 0.14, s * 0.55, 0, s * 0.78); ctx.stroke();
  },
  house(ctx, s, it) {
    const [wall, roof] = pick(PAL.house, it.c);
    ctx.fillStyle = wall; ctx.fillRect(-s * 0.36, -s * 0.08, s * 0.72, s * 0.56);
    tri(ctx, -s * 0.46, -s * 0.06, s * 0.46, -s * 0.06, 0, -s * 0.48, roof);
    ctx.fillStyle = '#8a6a45'; ctx.fillRect(s * 0.2, -s * 0.44, s * 0.11, s * 0.2);
    ctx.fillStyle = roof; rr(ctx, -s * 0.09, s * 0.14, s * 0.18, s * 0.34, s * 0.07); ctx.fill();
    circle(ctx, s * 0.045, s * 0.31, s * 0.022, '#ffd166');
    for (const wx of [-0.26, 0.17]) {
      const lit = it.v && wx > 0;
      ctx.fillStyle = lit ? '#ffd166' : '#bfe0ea';
      ctx.fillRect(wx * s, s * 0.06, s * 0.15, s * 0.16);
      ctx.strokeStyle = 'rgba(34,48,60,.5)'; ctx.lineWidth = Math.max(1.2, s * 0.018);
      ctx.strokeRect(wx * s, s * 0.06, s * 0.15, s * 0.16);
      ctx.beginPath();
      ctx.moveTo((wx + 0.075) * s, s * 0.06); ctx.lineTo((wx + 0.075) * s, s * 0.22);
      ctx.stroke();
    }
  },
  lighthouse(ctx, s, it) {
    ctx.fillStyle = '#fdf6e9';
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.5); ctx.lineTo(-s * 0.13, -s * 0.3);
    ctx.lineTo(s * 0.13, -s * 0.3); ctx.lineTo(s * 0.2, s * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#c65b4e';
    ctx.fillRect(-s * 0.22, -s * 0.12, s * 0.44, s * 0.17);
    ctx.fillRect(-s * 0.22, s * 0.24, s * 0.44, s * 0.17);
    ctx.restore();
    ctx.fillStyle = '#22303c'; ctx.fillRect(-s * 0.17, -s * 0.42, s * 0.34, s * 0.13);
    circle(ctx, 0, -s * 0.355, s * 0.055, it.v ? '#8fb8c9' : '#ffd166');
    tri(ctx, -s * 0.2, -s * 0.42, s * 0.2, -s * 0.42, 0, -s * 0.58, '#c65b4e');
    if (!it.v) {
      ctx.fillStyle = 'rgba(255,209,102,.28)';
      tri(ctx, -s * 0.05, -s * 0.36, -s * 0.85, -s * 0.55, -s * 0.85, -s * 0.16, 'rgba(255,209,102,.28)');
    }
  },
  tree(ctx, s, it) {
    const [leaf, dark] = pick(PAL.tree, it.c);
    ctx.fillStyle = '#7d5a3a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.06, s * 0.5); ctx.lineTo(-s * 0.035, s * 0.05);
    ctx.lineTo(s * 0.035, s * 0.05); ctx.lineTo(s * 0.06, s * 0.5);
    ctx.closePath(); ctx.fill();
    for (const [x, y, r, f] of [[-0.22, -0.05, 0.26, dark], [0.22, -0.05, 0.26, dark],
                                 [0, -0.28, 0.32, leaf], [-0.14, -0.18, 0.24, leaf], [0.16, -0.16, 0.22, leaf]]) {
      circle(ctx, x * s, y * s, r * s, f);
    }
    const fruit = it.v ? '#f2b544' : '#ef6461';
    for (const [x, y] of [[-0.2, -0.22], [0.08, -0.38], [0.24, -0.08], [-0.05, -0.05], [0.16, -0.26]]) {
      circle(ctx, x * s, y * s, s * 0.045, fruit);
    }
  },
  lamp(ctx, s, it) {
    ctx.strokeStyle = '#2c3e4a'; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.lineTo(0, -s * 0.32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.14, s * 0.5); ctx.lineTo(s * 0.14, s * 0.5); ctx.stroke();
    if (it.v) circle(ctx, 0, -s * 0.4, s * 0.3, 'rgba(255,209,102,.35)');
    circle(ctx, 0, -s * 0.4, s * 0.16, it.v ? '#ffd166' : '#e8eef0');
    tri(ctx, -s * 0.2, -s * 0.5, s * 0.2, -s * 0.5, 0, -s * 0.66, '#2c3e4a');
  },
  lantern(ctx, s, it) {
    const main = pick(PAL.lantern, it.c);
    ctx.strokeStyle = 'rgba(34,48,60,.6)'; ctx.lineWidth = Math.max(1.3, s * 0.03);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.62); ctx.lineTo(0, -s * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = main; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = Math.max(1.2, s * 0.025);
    for (const k of [-0.18, 0, 0.18]) {
      ctx.beginPath(); ctx.ellipse(0, 0, Math.abs(k) * s + s * 0.02, s * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-s * 0.13, -s * 0.42, s * 0.26, s * 0.09);
    ctx.fillRect(-s * 0.13, s * 0.33, s * 0.26, s * 0.09);
    if (it.v) circle(ctx, 0, 0, s * 0.52, 'rgba(255,209,102,.18)');
  },
  stall(ctx, s, it) {
    const [a, b] = pick(PAL.stall, it.c);
    ctx.fillStyle = '#8a6a45'; ctx.fillRect(-s * 0.42, s * 0.12, s * 0.84, s * 0.34);
    ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fillRect(-s * 0.42, s * 0.12, s * 0.84, s * 0.08);
    ctx.strokeStyle = '#6e5233'; ctx.lineWidth = s * 0.045;
    for (const x of [-0.4, 0.4]) {
      ctx.beginPath(); ctx.moveTo(x * s, s * 0.46); ctx.lineTo(x * s, -s * 0.3); ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? b : a;
      const x = -s * 0.5 + (i * s) / 6;
      ctx.beginPath();
      ctx.moveTo(x, -s * 0.14); ctx.lineTo(x + s / 6, -s * 0.14);
      ctx.lineTo(x + s / 6 - s * 0.03, -s * 0.38); ctx.lineTo(x + s * 0.03, -s * 0.38);
      ctx.closePath(); ctx.fill();
      circle(ctx, x + s / 12, -s * 0.14, s / 12, i % 2 ? b : a);
    }
    const goods = it.v ? ['#f2b544', '#ef6461', '#7fb069'] : ['#ef6461', '#f2b544', '#8a5a8e'];
    for (let i = 0; i < 7; i++) {
      circle(ctx, (-0.33 + i * 0.11) * s, s * 0.05, s * 0.055, goods[i % 3]);
    }
  },
  boat(ctx, s, it) {
    const [hull, sail] = pick(PAL.boat, it.c);
    ctx.strokeStyle = '#6e5233'; ctx.lineWidth = s * 0.035;
    ctx.beginPath(); ctx.moveTo(0, s * 0.12); ctx.lineTo(0, -s * 0.52); ctx.stroke();
    tri(ctx, s * 0.03, -s * 0.5, s * 0.03, s * 0.08, s * 0.34, s * 0.08, sail);
    tri(ctx, -s * 0.03, -s * 0.42, -s * 0.03, s * 0.08, -s * 0.26, s * 0.08,
        it.v ? hull : 'rgba(255,250,240,.75)');
    tri(ctx, 0, -s * 0.52, s * 0.2, -s * 0.46, 0, -s * 0.4, it.v ? '#f2b544' : '#ef6461');
    ctx.fillStyle = hull;
    ctx.beginPath();
    ctx.moveTo(-s * 0.46, s * 0.14); ctx.lineTo(s * 0.46, s * 0.14);
    ctx.lineTo(s * 0.32, s * 0.4); ctx.lineTo(-s * 0.3, s * 0.4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-s * 0.46, s * 0.14, s * 0.92, s * 0.06);
    circle(ctx, -s * 0.18, s * 0.28, s * 0.045, '#fdf6e9');
    circle(ctx, s * 0.14, s * 0.28, s * 0.045, '#fdf6e9');
  },
  buoy(ctx, s, it) {
    const main = pick(PAL.buoy, it.c);
    ctx.beginPath(); ctx.ellipse(0, s * 0.18, s * 0.42, s * 0.1, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fill();
    tri(ctx, -s * 0.24, s * 0.2, s * 0.24, s * 0.2, 0, -s * 0.34, main);
    ctx.fillStyle = '#fdf6e9'; ctx.fillRect(-s * 0.13, -s * 0.08, s * 0.26, s * 0.11);
    circle(ctx, 0, -s * 0.4, s * 0.09, it.v ? '#8fb8c9' : '#ffd166');
  },
  fish(ctx, s, it) {
    const body = pick(PAL.fish, it.c);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.36, s * 0.2, 0, 0, Math.PI * 2);
    ctx.fillStyle = body; ctx.fill();
    tri(ctx, s * 0.3, 0, s * 0.52, -s * 0.22, s * 0.52, s * 0.22, body);
    tri(ctx, -s * 0.05, -s * 0.16, s * 0.12, -s * 0.16, s * 0.02, -s * 0.34, body);
    if (it.v) {
      ctx.strokeStyle = 'rgba(255,250,240,.9)'; ctx.lineWidth = s * 0.07;
      for (const x of [-0.12, 0.08]) {
        ctx.beginPath(); ctx.moveTo(x * s, -s * 0.17); ctx.lineTo(x * s, s * 0.17); ctx.stroke();
      }
    }
    circle(ctx, -s * 0.22, -s * 0.04, s * 0.045, '#22303c');
    circle(ctx, -s * 0.5, -s * 0.3, s * 0.06, 'rgba(255,255,255,.65)');
    circle(ctx, -s * 0.62, -s * 0.44, s * 0.04, 'rgba(255,255,255,.5)');
  },
  cat(ctx, s, it) {
    const fur = pick(PAL.cat, it.c);
    ctx.strokeStyle = fur; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s * 0.3, s * 0.3);
    ctx.quadraticCurveTo(s * 0.58, s * 0.28, s * 0.52, -s * (it.v ? 0.02 : 0.3)); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, s * 0.18, s * 0.34, s * 0.26, 0, 0, Math.PI * 2);
    ctx.fillStyle = fur; ctx.fill();
    circle(ctx, -s * 0.26, -s * 0.14, s * 0.24, fur);
    tri(ctx, -s * 0.44, -s * 0.26, -s * 0.36, -s * 0.5, -s * 0.22, -s * 0.32, fur);
    tri(ctx, -s * 0.2, -s * 0.34, -s * 0.06, -s * 0.5, -s * 0.02, -s * 0.24, fur);
    circle(ctx, -s * 0.34, -s * 0.16, s * 0.035, '#22303c');
    circle(ctx, -s * 0.16, -s * 0.16, s * 0.035, '#22303c');
    tri(ctx, -s * 0.28, -s * 0.07, -s * 0.22, -s * 0.07, -s * 0.25, -s * 0.03, '#e88bb0');
    ctx.strokeStyle = 'rgba(34,48,60,.45)'; ctx.lineWidth = Math.max(1.1, s * 0.02);
    for (const d of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(-s * 0.25, -s * 0.05);
      ctx.lineTo((-0.25 + d * 0.22) * s, -s * 0.02); ctx.stroke();
    }
  },
  bench(ctx, s, it) {
    ctx.fillStyle = it.v ? '#3f7d6b' : '#8a6a45';
    for (const y of [-0.3, -0.14]) ctx.fillRect(-s * 0.46, y * s, s * 0.92, s * 0.1);
    ctx.fillRect(-s * 0.46, s * 0.08, s * 0.92, s * 0.11);
    ctx.fillStyle = '#2c3e4a';
    for (const x of [-0.38, 0.32]) {
      ctx.fillRect(x * s, -s * 0.3, s * 0.06, s * 0.72);
      ctx.fillRect(x * s, s * 0.36, s * 0.16, s * 0.06);
    }
  },
  umbrella(ctx, s, it) {
    const main = pick(PAL.umbrella, it.c);
    ctx.strokeStyle = '#6e5233'; ctx.lineWidth = s * 0.045; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.1); ctx.lineTo(s * 0.08, s * 0.46); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a0 = Math.PI + (i * Math.PI) / 4, a1 = Math.PI + ((i + 1) * Math.PI) / 4;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.08);
      ctx.arc(0, -s * 0.08, s * 0.48, a0, a1); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#fdf6e9' : main; ctx.fill();
    }
    if (it.v) circle(ctx, 0, -s * 0.56, s * 0.06, '#ffd166');
  },
  sign(ctx, s, it) {
    ctx.fillStyle = '#6e5233'; ctx.fillRect(-s * 0.045, -s * 0.05, s * 0.09, s * 0.55);
    ctx.fillStyle = pick(PAL.sign, it.c);
    rr(ctx, -s * 0.44, -s * 0.46, s * 0.88, s * 0.42, s * 0.07); ctx.fill();
    ctx.strokeStyle = '#fdf6e9'; ctx.lineWidth = s * 0.05; ctx.lineCap = 'round';
    ctx.beginPath();
    if (it.v) { // left arrow
      ctx.moveTo(s * 0.24, -s * 0.25); ctx.lineTo(-s * 0.24, -s * 0.25);
      ctx.moveTo(-s * 0.24, -s * 0.25); ctx.lineTo(-s * 0.1, -s * 0.37);
      ctx.moveTo(-s * 0.24, -s * 0.25); ctx.lineTo(-s * 0.1, -s * 0.13);
    } else { // right arrow
      ctx.moveTo(-s * 0.24, -s * 0.25); ctx.lineTo(s * 0.24, -s * 0.25);
      ctx.moveTo(s * 0.24, -s * 0.25); ctx.lineTo(s * 0.1, -s * 0.37);
      ctx.moveTo(s * 0.24, -s * 0.25); ctx.lineTo(s * 0.1, -s * 0.13);
    }
    ctx.stroke();
  },
  crate(ctx, s, it) {
    const main = pick(PAL.crate, it.c);
    ctx.fillStyle = main; ctx.fillRect(-s * 0.42, -s * 0.38, s * 0.84, s * 0.76);
    ctx.strokeStyle = 'rgba(90,60,30,.65)'; ctx.lineWidth = s * 0.05;
    ctx.strokeRect(-s * 0.42, -s * 0.38, s * 0.84, s * 0.76);
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, -s * 0.38); ctx.lineTo(s * 0.42, s * 0.38);
    if (it.v) { ctx.moveTo(s * 0.42, -s * 0.38); ctx.lineTo(-s * 0.42, s * 0.38); }
    ctx.stroke();
  },
  barrel(ctx, s, it) {
    const main = pick(PAL.barrel, it.c);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.34, s * 0.46, 0, 0, Math.PI * 2);
    ctx.fillStyle = main; ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,20,.7)'; ctx.lineWidth = s * 0.055;
    for (const y of [-0.28, 0, 0.28]) {
      ctx.beginPath(); ctx.ellipse(0, y * s, s * 0.335, s * 0.1, 0, 0, Math.PI); ctx.stroke();
    }
    if (it.v) circle(ctx, 0, -s * 0.46, s * 0.13, '#ef6461');
  },
  flower(ctx, s, it) {
    ctx.strokeStyle = '#3f7d46'; ctx.lineWidth = Math.max(1.6, s * 0.07); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, s * 0.5); ctx.lineTo(0, -s * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(s * 0.14, s * 0.24, s * 0.16, s * 0.08, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = '#4e9a51'; ctx.fill();
    const petal = pick(PAL.flower, it.c);
    for (let i = 0; i < (it.v ? 5 : 6); i++) {
      const a = (i / (it.v ? 5 : 6)) * Math.PI * 2;
      circle(ctx, Math.cos(a) * s * 0.2, -s * 0.22 + Math.sin(a) * s * 0.2, s * 0.17, petal);
    }
    circle(ctx, 0, -s * 0.22, s * 0.14, '#ffd166');
  },
  mushroom(ctx, s, it) {
    ctx.fillStyle = '#f3ead8';
    rr(ctx, -s * 0.14, -s * 0.02, s * 0.28, s * 0.46, s * 0.1); ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.46, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = pick(PAL.mushroom, it.c); ctx.fill();
    for (const [x, y, r] of [[-0.22, -0.2, 0.08], [0.05, -0.34, 0.1], [0.26, -0.14, 0.07]]) {
      circle(ctx, x * s, y * s, r * s, '#fdf6e9');
    }
    if (it.v) circle(ctx, -s * 0.02, -s * 0.14, s * 0.06, '#fdf6e9');
  },
  pot(ctx, s, it) {
    const main = pick(PAL.pot, it.c);
    ctx.fillStyle = main;
    ctx.beginPath();
    ctx.moveTo(-s * 0.34, -s * 0.05); ctx.lineTo(s * 0.34, -s * 0.05);
    ctx.lineTo(s * 0.24, s * 0.44); ctx.lineTo(-s * 0.24, s * 0.44);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * 0.4, -s * 0.18, s * 0.8, s * 0.14);
    ctx.strokeStyle = '#3f7d46'; ctx.lineWidth = Math.max(1.6, s * 0.06); ctx.lineCap = 'round';
    for (const d of [-0.18, 0, 0.18]) {
      ctx.beginPath(); ctx.moveTo(0, -s * 0.16);
      ctx.quadraticCurveTo(d * s, -s * 0.36, d * 1.6 * s, -s * 0.48); ctx.stroke();
      circle(ctx, d * 1.6 * s, -s * 0.5, s * 0.09, it.v ? '#f2b544' : '#e88bb0');
    }
  },
  shell(ctx, s, it) {
    const main = pick(PAL.shell, it.c);
    ctx.beginPath(); ctx.arc(0, s * 0.18, s * 0.42, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = main; ctx.fill();
    ctx.strokeStyle = 'rgba(160,110,90,.7)'; ctx.lineWidth = Math.max(1.2, s * 0.04);
    for (const a of [0.25, 0.5, 0.75]) {
      ctx.beginPath(); ctx.moveTo(0, s * 0.18);
      ctx.lineTo(Math.cos(Math.PI * a) * -s * 0.42, s * 0.18 - Math.sin(Math.PI * a) * s * 0.42);
      ctx.stroke();
    }
    if (it.v) circle(ctx, s * 0.3, s * 0.3, s * 0.11, '#fdf6e9');
  },
};

export function paintItem(ctx, item, unit) {
  const painter = PAINTERS[item.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(item.x * unit, item.y * unit);
  if (item.flip) ctx.scale(-1, 1);
  painter(ctx, item.s * unit, item);
  ctx.restore();
}
export const PAINTED_KINDS = Object.keys(PAINTERS);
