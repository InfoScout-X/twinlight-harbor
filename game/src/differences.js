// Round generation: choose well-spread objects and change exactly one
// visible thing about each in the right-hand picture — colour, a detail
// variant, size, a nudge sideways, or the object is gone altogether.
import { SCENES } from './scenes.js';
import { makeRng, shuffled } from './random.js';

const MIN_GAP = 12.5; // stage units between difference centres
const KINDS_NO_REMOVE = new Set(['sun', 'moon', 'house', 'lighthouse', 'stall', 'tree']);
const KINDS_NO_MOVE = new Set(['sun', 'moon', 'house', 'lighthouse', 'stall', 'lamp', 'sign']);

function mutationsFor(item) {
  const kinds = ['color', 'variant', 'resize'];
  if (!KINDS_NO_REMOVE.has(item.kind)) kinds.push('remove');
  if (!KINDS_NO_MOVE.has(item.kind)) kinds.push('move');
  return kinds;
}

function applyMutation(item, kind, rng) {
  const changed = { ...item };
  if (kind === 'color') changed.c = item.c + 1 + Math.floor(rng() * 2);
  else if (kind === 'variant') changed.v = item.v ? 0 : 1;
  else if (kind === 'resize') changed.s = item.s * (rng() < 0.5 ? 1.42 : 0.64);
  else if (kind === 'move') changed.x = item.x + (item.x > 50 ? -1 : 1) * (4.2 + rng() * 1.4);
  else if (kind === 'remove') return null;
  return changed;
}

export function buildRound(sceneKey, diffCount, seed) {
  const rng = makeRng(seed);
  const base = SCENES[sceneKey].build();
  const pool = base.filter((it) => it.s >= 4.2);
  // Greedy packing can paint itself into a corner; retry with fresh
  // shuffles and keep the fullest well-spread set found.
  let chosen = [];
  for (let attempt = 0; attempt < 80 && chosen.length < diffCount; attempt++) {
    const trial = [];
    for (const item of shuffled(rng, pool)) {
      if (trial.length >= diffCount) break;
      if (trial.some((c) => Math.hypot(c.x - item.x, c.y - item.y) < MIN_GAP)) continue;
      trial.push(item);
    }
    if (trial.length > chosen.length) chosen = trial;
  }
  // Extremely defensive: relax the gap rather than ship a short round.
  for (const item of shuffled(rng, pool)) {
    if (chosen.length >= diffCount) break;
    if (!chosen.includes(item)) chosen.push(item);
  }
  const diffs = [];
  const rightById = new Map(base.map((it) => [it.id, { ...it }]));
  const usedKinds = [];
  for (const item of chosen) {
    const options = mutationsFor(item).filter((k) => usedKinds.filter((u) => u === k).length < 3);
    const kind = options[Math.floor(rng() * options.length)] || 'color';
    usedKinds.push(kind);
    const changed = applyMutation(item, kind, rng);
    if (changed) rightById.set(item.id, changed);
    else rightById.delete(item.id);
    const cx = changed ? (item.x + changed.x) / 2 : item.x;
    const cy = changed ? (item.y + changed.y) / 2 : item.y;
    diffs.push({ id: item.id, kind: item.kind, mutation: kind, x: cx, y: cy, found: false });
  }
  return { sceneKey, left: base, right: [...rightById.values()], diffs };
}

// A click (stage units) finds the nearest unfound difference inside the
// round's radius; anything else is a miss. Pure, so tests can drive it.
export function judgeClick(round, radius, x, y) {
  let best = null, bestDist = Infinity;
  for (const diff of round.diffs) {
    if (diff.found) continue;
    const d = Math.hypot(diff.x - x, diff.y - y);
    if (d < bestDist) { best = diff; bestDist = d; }
  }
  if (best && bestDist <= radius) return { hit: best, dist: bestDist };
  return { hit: null, dist: bestDist };
}
