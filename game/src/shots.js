// Screenshot scenes (?shot=name&seed=N), staged through the real rules:
// the autopilot marks real differences, spends a real hint, and so on,
// then freezes the clock so the frame is reproducible.
export const SHOTS = {
  cover:   { round: 1, found: 3, wrong: 1, secondsLeft: 96,  combo: 3 },
  title:   { round: 0, found: 0, wrong: 0, secondsLeft: 150, combo: 0, mode: 'title' },
  hint:    { round: 3, found: 5, wrong: 1, secondsLeft: 71,  combo: 2, hint: true },
  clear:   { round: 2, found: 99, wrong: 1, secondsLeft: 58, combo: 4, mode: 'roundclear' },
};
