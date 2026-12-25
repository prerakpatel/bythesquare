// Each finished day hangs a chip, won or lost, seven to a ring. A skipped day starts a new ring.
// Nothing extra is stored: the ring is read back from the saved games.
import { aleo, canvas, CH, chip, CW, HX, HY, inter, tone, wordmark } from './drawChip';
import { dayDate, dayNo } from './clock';
import { lastMarks } from './rules';
import { COATS, LINK, MOONS } from './shareCard';
import { loadGames } from './storage';

export function ring() {
  const all = loadGames(), done = d => !!all[d]?.over, t = dayNo(), last = done(t) ? t : t - 1;
  let run = 0;
  while (done(last - run)) run++;
  const n = run ? (run - 1) % 7 + 1 : 0;
  return {
    full: Math.floor(run / 7),
    chips: Array.from({ length: n }, (_, i) => {
      const day = last - n + 1 + i, x = all[day];
      return { day, tries: x.log.length, marks: x.won ? [1, 1, 1, 1, 1] : lastMarks(x) };
    }),
  };
}
// A made-up week, for the creator tools.
export const sampleRing = () => ({
  sample: true, full: 1,
  chips: [1, 2, 1, 0, 1, 3, 1].map((tries, i) => ({ day: dayNo() - 6 + i, tries: tries || 3, marks: tries ? [1, 1, 1, 1, 1] : [1, 0, 1, 1, 0] })),
});
export const coat = (x) => x.marks.every(Boolean) ? COATS[Math.min(x.tries, 4) - 1] : 'A bit patchy';
export const ringFaces = R => R.chips.map(x => chip(x.marks, null, (c, T) => {
  c.textAlign = 'left'; c.fillStyle = tone('--ink'); aleo(c, 700, 62); c.fillText(dayDate(x.day).toLocaleDateString('en-US', {weekday:'short'}), 38, T + 96);
  c.fillStyle = tone('--soft'); inter(c, 400, 36); c.fillText(coat(x), 40, T + 152);
  c.fillStyle = tone('--muted'); inter(c, 400, 32); c.fillText(dayDate(x.day).toLocaleDateString('en-US', {month:'short', day:'numeric'}), 40, CH - 56);
}, .8));
// The fan turns on the hole. `e` runs from 0 (a closed stack) to 1 (fanned out).
export function drawRing(v, x, y, k, faces, e, under) {
  const turn = i => (-16 + (3 - i)*11*e)*Math.PI/180;
  v.save(); v.translate(x, y); v.scale(k, k); v.imageSmoothingQuality = 'high';
  // A ball chain: silver beads on a loop, closed by a small clasp at the back.
  const bead = (a, dim) => {
    const bx = 126*Math.cos(a), by = -126 + 126*Math.sin(a), R = 23, q = v.createRadialGradient(bx - 7, by - 8, 1, bx, by, R);
    [[0, '#fff'], [.22, '#F3F3F6'], [.55, '#B9B8C0'], [.85, '#77747E'], [1, '#54505A']].forEach(([t, col]) => q.addColorStop(t, col));
    v.fillStyle = q; v.beginPath(); v.arc(bx, by, R, 0, 7); v.fill();
    if (dim) { v.fillStyle = 'rgba(40,20,32,.42)'; v.fill() }
  };
  const N = 16, at = i => Math.PI/2 - i*2*Math.PI/N, link = (from, to) => { v.lineWidth = 10; v.strokeStyle = '#8B8892'; v.beginPath(); v.arc(0, -126, 126, from, to); v.stroke() };
  link(0, 7); for (let i = 8; i < N; i++) bead(at(i));
  { const c = at(11.5); v.save(); v.translate(126*Math.cos(c), -126 + 126*Math.sin(c)); v.rotate(c + Math.PI/2); const q = v.createLinearGradient(0, -21, 0, 21); [[0, '#8E8B95'], [.3, '#fff'], [.6, '#B9B8C0'], [1, '#5F5B66']].forEach(([t, col]) => q.addColorStop(t, col)); v.fillStyle = q; v.beginPath(); v.roundRect(-44, -21, 88, 42, 14); v.fill(); v.restore() }
  for (let i = 6; i >= faces.length; i--) {               // days still to come
    v.save(); v.rotate(turn(i)); v.beginPath(); v.roundRect(-HX, -HY, CW, CH, 62); v.fillStyle = tone(under); v.fill(); v.setLineDash([20, 16]); v.lineWidth = 6; v.strokeStyle = tone('--spent'); v.stroke(); v.restore();
  }
  faces.forEach((f, i) => {
    const lay = (img, d) => { v.save(); v.translate(0, d); v.rotate(turn(i)); v.drawImage(img, -HX, -HY, CW, CH); v.restore() };
    v.save(); v.shadowColor = 'rgba(30,15,20,.34)'; v.shadowBlur = 40*k; v.shadowOffsetX = -10*k; v.shadowOffsetY = 14*k; lay(f.core, 7); v.restore();
    lay(f.core, 4); lay(f.face, 0);
  });
  // the front half comes over the chips and down through the hole
  v.save(); v.shadowColor = 'rgba(30,15,20,.4)'; v.shadowBlur = 14*k; v.shadowOffsetY = 8*k; link(at(7), at(0)); v.restore();
  v.save(); v.beginPath(); v.arc(0, 0, 25, 0, 7); v.clip(); bead(at(0), true); v.restore();
  for (let i = 7; i > 0; i--) bead(at(i));
  v.restore();
}
export function ringPicture(R, faces) {
  const n = R.chips.length, [cv, v] = canvas(1080, 1350), d = x => dayDate(x.day).toLocaleDateString('en-US', {month:'short', day:'numeric'});
  v.fillStyle = tone('--wall'); v.fillRect(0, 0, 1080, 1350);
  drawRing(v, 590, 226, .5, faces, 1, '--wall');
  v.textAlign = 'left'; v.fillStyle = tone('--ink'); aleo(v, 700, 104); v.fillText(n === 7 ? 'A full ring' : `${n} of 7 chips`, 68, 1092);
  v.fillStyle = tone('--wall-t'); inter(v, 400, 38); v.fillText(n > 1 ? `${n} days in a row, ${d(R.chips[0])} to ${d(R.chips[n-1])}` : `Started ${d(R.chips[0])}`, 72, 1154);
  wordmark(v, 72, 1278, 62);
  v.fillStyle = tone('--wall-a'); v.textAlign = 'right'; inter(v, 700, 38); v.fillText('Your turn?', 1008, 1278);
  return cv;
}
export const ringText = (R) => { const n = R.chips.length; return [`Shades: ${n === 7 ? 'a full ring' : `${n} of 7 chips`} 🖌️`, ...R.chips.map(x => `${x.marks.map((m, i) => m ? MOONS[i] : '❌').join('')} ${dayDate(x.day).toLocaleDateString('en-US', {weekday:'short'})}`), `Your turn? ${LINK}`].join('\n') };
