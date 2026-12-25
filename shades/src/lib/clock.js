// "Today", from a clock the player can't change: Vercel's own, through /api/today.
// Works the way MELD's serverTime.js does. Local dev and the private one-file page
// have no server, so there the device's clock is used.
const CACHE_KEY = 'shades_verified_date_v1';
const DEVICE = import.meta.env.DEV || import.meta.env.MODE === 'page';
const EPOCH = Date.UTC(2026, 11, 24); // board 1, by the player's own calendar date

export const dateKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromKey = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const shift = (d, days) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);

let verified = null;

// The verified date at local midnight, or null if it was never confirmed.
export async function getVerifiedDate() {
  if (DEVICE) return (verified = fromKey(dateKey(new Date())));
  try {
    const res = await fetch('/api/today', { cache: 'no-store' });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const instant = new Date((await res.json()).now);
    if (Number.isNaN(instant.getTime())) throw new Error('unparseable date');
    const key = dateKey(instant);
    try { localStorage.setItem(CACHE_KEY, key); } catch { /* not cached, still fine for this load */ }
    verified = fromKey(key);
  } catch (err) {
    console.warn('Shades: could not verify the date from the server', err);
    if (!verified) {
      let cached = null;
      try { cached = localStorage.getItem(CACHE_KEY); } catch { /* ignore */ }
      verified = cached ? fromKey(cached) : null;
    }
  }
  return verified;
}

export const today = () => verified ?? fromKey(dateKey(new Date()));
export const dayNo = (d = today()) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - EPOCH) / 864e5) + 1;
export const dayDate = (day) => new Date(2026, 11, 24 + day - 1);

export function nextIn() {
  const now = new Date();
  const m = Math.ceil((shift(now, 1) - now) / 6e4);
  return `Next board in ${m >= 60 ? `${Math.floor(m / 60)}h ` : ''}${m % 60}m.`;
}
