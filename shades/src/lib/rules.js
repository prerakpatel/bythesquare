// The rules of the game, with no screen in them.
export const TRIES = 3;
export const SWAPS = 2;                            // in a blind round, once all five words are placed
// A round saved before December 26, 2026 has `swapped` (one swap, used or not) in place of a count.
export const swapsLeft = (round) => SWAPS - (round.swaps ?? (round.swapped ? 1 : 0));
const PLACES = [0, 1, 2, 3, 4];

// May word (by index) sit at this place? True for its own place, or either way round in a close pair.
export function accepts(board, word, place) {
  if (word === place) return true;
  const e = board.either;
  return e !== undefined && ((word === e && place === e + 1) || (word === e + 1 && place === e));
}

const random = (seed) => { let s = seed; return () => (s = s * 48271 % 2147483647) / 2147483647; };
function shuffle(rnd) {
  const a = [...PLACES];
  for (let i = 4; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// The day's jumble: the same for everyone, no word already in place, and neither nearly
// solved nor simply upside down.
export function jumble(board, seed) {
  const rnd = random((seed * 48271 + 11) % 2147483647);
  for (;;) {
    const a = shuffle(rnd);
    let flips = 0;
    a.forEach((w, p) => a.slice(p + 1).forEach((x) => { flips += w > x; }));
    if (flips > 3 && flips < 8 && a.every((w, p) => !accepts(board, w, p))) return a;
  }
}
// The order words come in for the blind round. It opens on a middle word: that's the fun part.
export function blindOrder(n) {
  const rnd = random(n * 7919 + 17);
  for (;;) { const a = shuffle(rnd); if (a[0] !== 0 && a[0] !== 4) return a; }
}

export const mark = (board, order) => order.map((w, p) => accepts(board, w, p));

// The right order, leaving every word that is already right where it is.
export function solve(board, order, ok) {
  const e = board.either;
  const out = [...order];
  const left = order.filter((_, p) => !ok[p]);
  PLACES.filter((p) => !ok[p]).forEach((p) => {
    const w = left.includes(p) ? p : p === e ? e + 1 : e;
    out[p] = w;
    left.splice(left.indexOf(w), 1);
  });
  return out;
}

export const openPlaces = (locked) => PLACES.filter((p) => !locked.includes(p));
// Locked words never move: the others travel through the open places only.
export function moveWord(order, locked, word, place) {
  const open = openPlaces(locked);
  const run = open.map((p) => order[p]).filter((w) => w !== word);
  run.splice(open.indexOf(place), 0, word);
  const next = [...order];
  open.forEach((p, i) => { next[p] = run[i]; });
  return next;
}

// Which places were right on the last check.
export const lastMarks = (game) => game.log.filter((r) => r !== 'h').pop() ?? [];
export const flawless = (game) => game.won && game.log.length === 1; // right first time, nothing placed for you
