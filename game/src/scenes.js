// The four hand-composed scenes. Each is a list of painted objects on a
// 100 x 84 stage; hero objects are placed by hand, the small dressing
// (flowers, crates, stars, bunting flags) is scattered from a fixed seed
// so both panels — and every screenshot — agree exactly.
import { makeRng } from './random.js';

let nextId = 1;
const item = (kind, x, y, s, c = 0, v = 0, flip = false) =>
  ({ id: nextId++, kind, x, y, s, c, v, flip });

function scatter(seed, specs) {
  const rng = makeRng(seed);
  const out = [];
  for (const [kind, count, x0, x1, y0, y1, s0, s1, colors] of specs) {
    for (let i = 0; i < count; i++) {
      out.push(item(kind,
        x0 + rng() * (x1 - x0), y0 + rng() * (y1 - y0),
        s0 + rng() * (s1 - s0), Math.floor(rng() * colors),
        Math.floor(rng() * 2), rng() < 0.5));
    }
  }
  return out;
}

function harbor() {
  nextId = 1;
  return [
    item('sun', 14, 13, 11, 0), item('cloud', 38, 10, 13, 0), item('cloud', 72, 8, 10, 0, 0, true),
    item('cloud', 90, 17, 12, 0), item('bird', 30, 20, 5, 0), item('bird', 55, 15, 4.4, 1),
    item('bird', 82, 26, 4.8, 0, 0, true), item('kite', 62, 24, 7, 0),
    item('house', 12, 44, 17, 0), item('house', 30, 47, 14, 1), item('lighthouse', 88, 38, 15, 0),
    item('tree', 45, 46, 13, 0), item('tree', 66, 48, 11, 1), item('lamp', 53, 52, 9, 0),
    item('lamp', 76, 53, 9, 0), item('bench', 38, 58, 10, 0), item('cat', 58, 59, 6.5, 0),
    item('boat', 20, 70, 16, 0), item('boat', 52, 74, 13, 1, 0, true), item('boat', 82, 69, 15, 2),
    item('buoy', 36, 78, 6, 0), item('buoy', 68, 79, 5.4, 1), item('fish', 44, 71, 6, 0),
    item('fish', 92, 77, 5.6, 1, 0, true), item('crate', 8, 59, 7, 0), item('barrel', 17, 60, 6.4, 0),
    item('umbrella', 70, 59, 9, 0), item('sign', 24, 57, 8, 0),
    ...scatter(1101, [
      ['flower', 7, 4, 96, 60, 63, 3.4, 4.6, 4],
      ['star', 0, 0, 0, 0, 0, 1, 1, 1],
      ['shell', 5, 5, 95, 80, 82.5, 3, 4, 3],
    ]),
  ];
}

function market() {
  nextId = 1;
  return [
    item('sun', 88, 11, 10, 0), item('cloud', 18, 9, 12, 0), item('cloud', 52, 7, 10, 0, 0, true),
    item('bird', 34, 17, 4.6, 1), item('bird', 68, 20, 5, 0, 0, true), item('balloon', 8, 24, 8, 0),
    item('balloon', 94, 27, 7.4, 1), item('house', 14, 40, 19, 2), item('house', 38, 37, 17, 3),
    item('house', 62, 40, 18, 0), item('house', 86, 37, 16, 1),
    item('stall', 16, 62, 17, 0), item('stall', 42, 64, 18, 1), item('stall', 68, 62, 17, 2),
    item('stall', 90, 64, 15, 3), item('tree', 29, 52, 11, 0), item('tree', 55, 50, 12, 1),
    item('lamp', 4, 55, 9, 0), item('lamp', 79, 54, 9, 0), item('cat', 50, 74, 6.5, 1),
    item('crate', 27, 75, 7, 0), item('crate', 60, 76, 7.4, 1), item('barrel', 34, 76, 6.4, 0),
    item('barrel', 83, 75, 6.4, 1), item('bench', 12, 78, 10, 0), item('sign', 72, 74, 8, 1),
    item('umbrella', 96, 52, 9, 1), item('kite', 45, 22, 6.6, 1),
    ...scatter(2202, [
      ['flower', 6, 4, 96, 80, 82.5, 3.4, 4.4, 4],
      ['pot', 5, 6, 94, 70, 72, 4, 5, 3],
    ]),
  ];
}

function garden() {
  nextId = 1;
  return [
    item('sun', 16, 12, 11, 0), item('cloud', 46, 9, 12, 0), item('cloud', 80, 12, 11, 0, 0, true),
    item('bird', 32, 19, 4.8, 0), item('bird', 63, 16, 4.4, 1, 0, true),
    item('tree', 10, 40, 18, 0), item('tree', 90, 38, 17, 1), item('tree', 50, 34, 13, 0),
    item('house', 72, 46, 15, 1), item('bench', 30, 58, 11, 0), item('lamp', 42, 52, 9, 0),
    item('lamp', 60, 54, 9, 0), item('cat', 24, 66, 6.8, 2), item('umbrella', 82, 60, 10, 2),
    item('kite', 38, 26, 7, 2), item('balloon', 58, 24, 7.6, 2), item('sign', 66, 64, 8, 0),
    item('mushroom', 14, 70, 6, 0), item('mushroom', 88, 72, 5.4, 1), item('pot', 46, 68, 5.4, 0),
    item('pot', 54, 69, 5, 1), item('boat', 36, 78, 11, 2), item('fish', 62, 79, 5.6, 0),
    item('buoy', 74, 78, 5, 0),
    ...scatter(3303, [
      ['flower', 14, 4, 96, 62, 82, 3.6, 5, 4],
      ['mushroom', 4, 6, 94, 74, 81, 3.6, 4.8, 2],
    ]),
  ];
}

function festival() {
  nextId = 1;
  return [
    item('moon', 86, 12, 11, 0), item('cloud', 20, 10, 11, 1), item('cloud', 55, 8, 10, 1, 0, true),
    item('house', 13, 44, 18, 3), item('house', 38, 41, 16, 2), item('house', 63, 44, 17, 1),
    item('house', 88, 42, 15, 0), item('tree', 26, 54, 11, 1), item('tree', 76, 55, 12, 0),
    item('lamp', 6, 58, 9, 0), item('lamp', 50, 57, 9, 0), item('lamp', 95, 58, 9, 0),
    item('stall', 20, 68, 16, 1), item('stall', 50, 70, 17, 0), item('stall', 80, 68, 16, 3),
    item('cat', 36, 78, 6.5, 0), item('bench', 64, 79, 10, 0), item('balloon', 32, 26, 7.6, 3),
    item('balloon', 68, 24, 8.2, 0), item('kite', 48, 20, 6.6, 3), item('sign', 90, 76, 8, 1),
    item('crate', 8, 78, 7, 1), item('barrel', 42, 79, 6.2, 1), item('umbrella', 58, 62, 9, 3),
    ...scatter(4404, [
      ['star', 16, 3, 97, 4, 34, 2.6, 4.2, 2],
      ['lantern', 9, 6, 94, 30, 38, 4.4, 5.6, 4],
      ['flower', 5, 5, 95, 81, 82.8, 3.2, 4.2, 4],
    ]),
  ];
}

export const SCENES = {
  harbor:   { title: 'Dawn Harbor',     build: harbor },
  market:   { title: 'Market Morning',  build: market },
  garden:   { title: 'The Long Garden', build: garden },
  festival: { title: 'Lantern Night',   build: festival },
};
