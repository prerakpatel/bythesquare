// Draws one laminate paint chip on a canvas. Colors come from index.css, so light and dark both work.
export const tone = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
export const fontsIn = () => Promise.all(['200','350','400','700','800'].map(w => document.fonts.load(`${w} 60px Aleo`)).concat(document.fonts.load('700 26px Inter')).concat(document.fonts.load('400 26px Inter'))).catch(() => {});

export const CW = 850, CH = 1170, HX = CW - 66, HY = 66, BAND = 164;   // chip size, hole, one shade
export const canvas = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return [v, v.getContext('2d')] };
export const aleo = (c, w, px) => { c.font = `${w} ${px}px Aleo, Rockwell, serif` };
export const inter = (c, w, px) => { c.font = `${w} ${px}px Inter, sans-serif` };
export function wordmark(c, x, y, px) { c.fillStyle = tone('--ink'); c.textAlign = 'left'; [...'Shades'].forEach((l, i) => { aleo(c, [200,300,400,500,650,800][i], px); c.fillText(l, x, y); x += c.measureText(l).width }); return x }
// One laminate chip: its face, and the same shape in the core color for its edge and shadow.
export function chip(marks, ends, label, S) {
  const [face, c] = canvas(CW*S, CH*S), P = 56, h = BAND;
  const fit = (t, w, px, max) => { aleo(c, w, px); const m = c.measureText(t).width; if (m > max) aleo(c, w, px*max/m) };
  c.scale(S, S); c.save(); c.beginPath(); c.roundRect(0, 0, CW, CH, 62); c.clip();
  c.fillStyle = tone('--label'); c.fillRect(0, 0, CW, CH);
  for (let i = 0; i < 5; i++) {
    const y = i*h, ok = marks[i];
    c.fillStyle = tone(ok ? `--c${i}` : '--patch'); c.fillRect(0, y, CW, h);
    if (!ok) {                                            // patching mesh over bare wall
      const line = (x, d) => { c.beginPath(); c.moveTo(x, y - 4); c.lineTo(x + d*(h + 8), y + h + 4); c.stroke() };
      c.save(); c.beginPath(); c.rect(0, y, CW, h); c.clip();
      for (const d of [1, -1]) for (let x = -h; x < CW + h; x += 30) {
        c.lineWidth = 5; c.strokeStyle = 'rgba(40,15,30,.13)'; line(x + 1, d);
        c.lineWidth = 4; c.strokeStyle = tone('--mesh'); line(x, d);
      }
      c.restore();
      if (ends) {
        inter(c, 600, 30); const w = c.measureText('Missed').width + 56, x = HX - 8 - w;   // one line for all: the hole bites the top one's end, never its word
        c.fillStyle = tone('--pill'); c.beginPath(); c.roundRect(x, y + h/2 - 29, w, 58, 29); c.fill();
        c.fillStyle = tone('--pill-t'); c.fillText('Missed', x + 28, y + h/2 + 11);
      }
    }
    // Only the two ends are named. What goes between is the game.
    if (ends && (i === 0 || i === 4)) {
      const t = i ? ends[1] : ends[0]; fit(t, i ? 800 : 350, 104, CW - 2*P - (ok ? i ? 0 : 74 : 270));
      if (!ok) { c.lineJoin = 'round'; c.lineWidth = 34; c.strokeStyle = tone('--patch'); c.strokeText(t, P - 5, y + 116) }
      c.fillStyle = tone(ok ? `--t${i}` : '--ink'); c.fillText(t, P - 5, y + 116);
    }
  }
  label(c, 5*h, P); c.restore();
  // polished edge, then the hole the chip hangs from
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 5; c.beginPath(); c.roundRect(0, 0, CW, CH, 62); c.stroke();
  c.strokeStyle = tone('--edge'); c.lineWidth = 4; c.stroke();   // keeps a white label from melting into a pale background
  c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(HX, HY, 25, 0, 7); c.fill();
  const [core, k] = canvas(CW*S, CH*S); k.drawImage(face, 0, 0); k.globalCompositeOperation = 'source-in'; k.fillStyle = tone('--core'); k.fillRect(0, 0, CW*S, CH*S);
  return {face, core};
}
