// Twinlight Harbor — layout, palette and the eight-round difficulty ladder.
export const VIEW = { w: 1280, h: 720 };
export const PANEL = { y: 118, w: 588, h: 494, leftX: 36, rightX: 656, sceneH: 84 };
export const COLORS = {
  ink: '#22303c', paper: '#fdf6e9', cream: '#fffaf0', gold: '#f2b544',
  coral: '#ef6461', teal: '#1f8a8c', deep: '#17384a', soft: '#8fb8c9',
};
export const ROUNDS = [
  { scene: 'harbor',   name: 'Dawn Harbor',     diffs: 5,  seconds: 150, radius: 7.0, hints: 3 },
  { scene: 'market',   name: 'Market Morning',  diffs: 6,  seconds: 150, radius: 6.6, hints: 3 },
  { scene: 'garden',   name: 'The Long Garden', diffs: 7,  seconds: 145, radius: 6.2, hints: 3 },
  { scene: 'festival', name: 'Lantern Night',   diffs: 8,  seconds: 145, radius: 5.9, hints: 3 },
  { scene: 'harbor',   name: 'Harbor, Busier',  diffs: 9,  seconds: 140, radius: 5.6, hints: 2 },
  { scene: 'market',   name: 'Market Rush',     diffs: 10, seconds: 140, radius: 5.3, hints: 2 },
  { scene: 'garden',   name: 'Garden in Bloom', diffs: 11, seconds: 135, radius: 5.0, hints: 2 },
  { scene: 'festival', name: 'Finale of Lights',diffs: 12, seconds: 135, radius: 4.8, hints: 2 },
];
export const SCORE = { find: 100, comboStep: 25, wrongSeconds: 5, hintCost: 150, secondBonus: 4 };
