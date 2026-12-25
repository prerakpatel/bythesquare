import { BLIND, DAILY } from '../data/boards.data';
import { loadBlindSeen, saveBlindSeen } from './storage';

// One board per line: level|theme|from|to|either|word=meaning x5, words in the right order.
// `either` is the index of the first word of a neighbouring pair that is too close to call.
const unpack = (packed) => {
  const bytes = Uint8Array.from(atob(packed.split('').reverse().join('')), (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes).split('\n');
};
const daily = unpack(DAILY);
const blind = unpack(BLIND);
function parse(line) {
  const [level, theme, from, to, either, ...words] = line.split('|');
  return { level, theme, from, to, either: either === '-' ? undefined : Number(either), words: words.map((w) => w.split('=')) };
}

// Once there are plenty, the last few daily boards are kept off the calendar for "Play another",
// so practice never gives away a coming day.
const RESERVE = daily.length > 200 ? 40 : 0;
export const DAYS = daily.length - RESERVE;
export const dayLabel = (day) => ((day - 1) % DAYS + DAYS) % DAYS + 1;
export const boardFor = (day, practice) => parse(daily[(practice ? (day - 1) % daily.length : dayLabel(day) - 1)]);
export const nextPractice = (day) => (RESERVE ? DAYS + 1 + Math.floor(Math.random() * RESERVE) : dayLabel(day) % DAYS + 1);

export const blindBoard = (n) => parse(blind[((n - 1) % blind.length + blind.length) % blind.length]);
// Blind boards are drawn at random, never one you've had until you've had them all,
// and never the scale you just played.
export function drawBlind(avoidTheme) {
  let seen = loadBlindSeen();
  let left = blind.map((_, i) => i + 1).filter((n) => !seen.includes(n));
  if (!left.length) { seen = []; left = blind.map((_, i) => i + 1); }
  const other = left.filter((n) => blindBoard(n).theme.toLowerCase() !== avoidTheme?.toLowerCase());
  const pool = other.length ? other : left;
  const n = pool[Math.floor(Math.random() * pool.length)];
  saveBlindSeen([...seen, n]);
  return n;
}
