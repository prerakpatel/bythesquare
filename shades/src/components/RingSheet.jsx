import { useEffect, useMemo, useRef } from 'react';
import { dayDate } from '../lib/clock';
import { isStill } from '../lib/flecks';
import { drawRing, ringFaces, ringPicture, ringText } from '../lib/ring';
import Sheet from './Sheet';

// The paint names need the picture beside them, so a screen reader gets the plain result.
const told = (x) => { const n = x.marks.filter(Boolean).length; return n < 5 ? `${n} of 5 right` : x.tries === 1 ? 'solved on the first try' : `solved in ${x.tries} tries`; };

export default function RingSheet({ ring, onClose, onShare }) {
  const ref = useRef(null);
  const faces = useMemo(() => ringFaces(ring), [ring]);
  const n = ring.chips.length;

  // The chips fan open.
  useEffect(() => {
    const v = ref.current.getContext('2d');
    const paint = (e) => { v.clearRect(0, 0, 1020, 858); drawRing(v, 556, 158, 0.48, faces, e, '--lay'); };
    if (isStill()) { paint(1); return undefined; }
    let frame = 0;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.max(0, Math.min(1, (t - t0 - 120) / 800));
      const q = p - 1;
      paint(1 + 2.2 * q * q * q + 1.2 * q * q);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    paint(0);
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [faces]);

  const names = ring.chips.map((x) => `${dayDate(x.day).toLocaleDateString('en-US', { weekday: 'long' })}, ${told(x)}`).join('. ');
  return (
    <Sheet boxId="ringBox" id="ringSheet" labelledBy="ringT" closeId="ringClose" onClose={onClose}>
      <h2 id="ringT">{n === 7 ? 'A full ring' : n ? `${n} of 7 chips` : 'Start a ring'}</h2>
      <p id="ringP">
        {n === 7 ? 'Seven days in a row. Your next board starts a new one.'
          : n ? 'You get a chip every day you play, win or lose. Skip a day and a new ring starts.'
          : 'You get a chip every day you play, win or lose. Play seven days in a row to fill the ring.'}
      </p>
      <canvas id="ringPic" ref={ref} width="1020" height="858" role="img" aria-label={names || 'An empty ring'} />
      {n > 0 && <button className="go" id="ringShare" onClick={() => onShare(ringPicture(ring, faces), ringText(ring))}>Share your ring</button>}
      {(ring.sample || ring.full > 0) && <p className="tip" id="ringTip">{ring.sample ? 'A sample week, so you can see one filled.' : `Rings filled: ${ring.full}`}</p>}
    </Sheet>
  );
}
