// The invitation to add Shades to the Home Screen, and the streak's trip there on an iPhone.
//
// An iPhone's Home Screen version starts with empty storage: nothing in localStorage follows it. Since iOS 17.2
// cookies do, copied once as the icon is made (https://webkit.org/blog/14787/webkit-features-in-safari-17-2/).
// So in an iPhone browser a small copy of the streak waits in a cookie, and the Home Screen version unpacks it the
// first time it opens. A streak carries the date it was last played, so an old copy can't revive a dead one.
// On Android both share the same storage, so there is nothing to carry.
import { IS_PAGE } from './page';
import { dayNo } from './clock';
import { lastMarks } from './rules';
import { hasSaved, loadBlindSeen, loadGames, loadStats, restoreSaved } from './storage';

const COOKIE = 'shades_carry_v1';
const UA = navigator.userAgent;
const IPAD = /Macintosh/.test(UA) && navigator.maxTouchPoints > 1; // an iPad says it's a Mac
const IOS = /iPhone|iPad|iPod/.test(UA) || IPAD;
const ANDROID = /Android/.test(UA);
// Browsers inside other apps (Instagram, Facebook, the Google app) can't add to the Home Screen.
const INSIDE_APP = /FBAN|FBAV|Instagram|GSA\/|; wv\)/.test(UA) || (IOS && !/Safari\//.test(UA));
const INSTALLED = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

const [, major = 0, minor = 0] = (UA.match(IPAD ? /Version\/(\d+)\.(\d+)/ : /OS (\d+)_(\d+)/) ?? []).map(Number);
const CARRIES = major > 17 || (major === 17 && minor >= 2);

// Which steps to show: 'iphone', 'android', or null where there's no Home Screen to add to.
export const homePhone = IS_PAGE ? (ANDROID ? 'android' : 'iphone')
  : INSTALLED || INSIDE_APP ? null : IOS ? 'iphone' : ANDROID ? 'android' : null;
export const streakTravels = homePhone === 'iphone' && (CARRIES || IS_PAGE);
// Where a streak can't travel, only someone on their first board is asked: they have next to nothing to lose.
export const mayInvite = () => !!homePhone && (homePhone === 'android' || streakTravels || loadStats().gamesPlayed < 2);

// Chrome on Android offers its own one-tap dialog. Keep it for our button.
let offer = null;
export function listenForOffer(onAdded) {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); offer = e; });
  window.addEventListener('appinstalled', onAdded);
}
// True or false for what they chose, or null when the browser has no dialog and needs the steps instead.
export async function askToAdd() {
  if (!offer) return null;
  const e = offer;
  offer = null; // each one works only once
  try { await e.prompt(); return (await e.userChoice).outcome === 'accepted'; } catch { return null; }
}

// ---- the streak's trip
const two = (n) => n.toString(36).padStart(2, '0');
const pairs = (s) => (s.match(/../g) ?? []).map((x) => parseInt(x, 36));
const setCookie = (value, age) => {
  document.cookie = `${COOKIE}=${value}; path=/; max-age=${age}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
};

// A finished day only needs what the ring shows: how many tries, and which words were right.
const shrink = (g) => (g.log.length - 1) * 32 + (g.won ? 31 : lastMarks(g).reduce((n, m, i) => n + (m ? 1 << i : 0), 0));
function grow(day, n) {
  const marks = [0, 1, 2, 3, 4].map((i) => (n >> i) & 1);
  return { v: 2, day, practice: false, over: true, won: n % 32 === 31, log: [...Array(n >> 5).fill('h'), marks] };
}

export function leaveCopy() {
  if (!IOS || INSTALLED || IS_PAGE) return;
  const games = loadGames();
  const day = dayNo();
  let run = '';
  for (let d = day - 1; games[d]?.over; d--) run += two(shrink(games[d]));
  const copy = { day, stats: loadStats(), game: games[day] ?? null, run, blind: loadBlindSeen().map(two).join('') };
  try { setCookie(btoa(JSON.stringify(copy)).replace(/=+$/, ''), 30 * 86400); } catch { /* the streak just stays here */ }
}
export function unpackCopy() {
  if (!IOS || !INSTALLED) return;
  const packed = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))?.[1];
  if (!packed) return;
  try {
    const { day, stats, game, run, blind } = JSON.parse(atob(packed));
    if (!hasSaved() && Number.isInteger(day) && stats.gamesPlayed > 0) {
      const games = Object.fromEntries(pairs(run).map((n, i) => [day - 1 - i, grow(day - 1 - i, n)]));
      if (game) games[day] = game;
      restoreSaved({ games, stats, blind: pairs(blind) });
    }
  } catch { /* unreadable: start fresh */ }
  setCookie('', 0);
}
