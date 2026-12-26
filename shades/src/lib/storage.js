// Everything lives on the player's device (localStorage), like MELD. Same field names too.
import { dateKey, shift, today } from './clock';

const GAMES = 'shades_games_v2';       // one saved game per day number
const STATS = 'shades_stats_v1';
const HOWTO = 'shades_howto_seen_v4';
const BLIND_SEEN = 'shades_blind_seen_v1';
const HOME = 'shades_home_v1';          // true once the Home Screen invitation is turned down or taken up
const MAX_SAVED_GAMES = 400;           // the ring is read back from these, so keep plenty

const mem = {};                        // stands in when the phone won't store anything
function read(key) {
  try { return JSON.parse(localStorage.getItem(key)) ?? mem[key] ?? null; } catch { return mem[key] ?? null; }
}
function write(key, value) {
  mem[key] = value;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* play on without saving */ }
}
export const memory = { get: () => mem, restore: (m) => Object.assign(mem, m) };

export const loadGames = () => read(GAMES) ?? {};
export const loadGame = (day) => loadGames()[day] ?? null;
export function saveGame(game) {
  const all = loadGames();
  all[game.day] = game;
  const days = Object.keys(all).map(Number).sort((a, b) => a - b);
  for (const day of days.slice(0, days.length - MAX_SAVED_GAMES)) delete all[day];
  write(GAMES, all);
}

export const hasSeenHowTo = () => read(HOWTO) === true;
export const markHowToSeen = () => write(HOWTO, true);

export const loadBlindSeen = () => read(BLIND_SEEN) ?? [];
export const saveBlindSeen = (list) => write(BLIND_SEEN, list);

export const hasAnsweredHome = () => read(HOME) === true;
export const answerHome = (done = true) => write(HOME, done);

export const loadStats = () => ({
  currentStreak: 0, longestStreak: 0, gamesPlayed: 0, gamesWon: 0, lastPlayedDate: null, ...(read(STATS) ?? {}),
});
const saveStats = (s) => write(STATS, s);

// A streak is alive if the last game was today or yesterday.
export const alive = (s) => s.lastPlayedDate === dateKey(today()) || s.lastPlayedDate === dateKey(shift(today(), -1));
export const liveStreak = () => { const s = loadStats(); return alive(s) ? s.currentStreak : 0; };

// Same rules as MELD: a loss or a skipped day ends the streak, one result a day counts.
export function recordResult(won) {
  const s = loadStats();
  const key = dateKey(today());
  if (s.lastPlayedDate === key) return;
  const { prev: _, ...old } = s;
  const currentStreak = !won ? 0 : s.lastPlayedDate === dateKey(shift(today(), -1)) ? s.currentStreak + 1 : 1;
  saveStats({
    ...old, currentStreak,
    longestStreak: Math.max(s.longestStreak, currentStreak),
    gamesPlayed: s.gamesPlayed + 1, gamesWon: s.gamesWon + (won ? 1 : 0),
    lastPlayedDate: key, prev: old,
  });
}
// Winning the blind round adds one more.
export function bumpStreak() {
  const s = loadStats();
  const n = s.currentStreak + 1;
  saveStats({ ...s, currentStreak: n, longestStreak: Math.max(s.longestStreak, n) });
}
// A saved life is one extra try tomorrow.
export const saveLife = () => saveStats({ ...loadStats(), lifeFor: dateKey(shift(today(), 1)) });
export const hasLifeToday = () => loadStats().lifeFor === dateKey(today());

// The Home Screen version on an iPhone starts empty and is filled once (see home.js).
export const hasSaved = () => read(STATS) !== null || read(GAMES) !== null;
export function restoreSaved({ games, stats, blind }) {
  write(GAMES, games);
  saveStats(stats);
  saveBlindSeen(blind);
  markHowToSeen();
}

// For the creator tools only.
export function resetDay(day) {
  const all = loadGames();
  delete all[day];
  write(GAMES, all);
  const s = loadStats();
  if (s.lastPlayedDate === dateKey(today()) && s.prev) saveStats(s.prev);
}
