import { useEffect, useMemo, useRef } from 'react';
import { dayDate } from '../lib/clock';
import { isStill } from '../lib/flecks';
import { coat, drawRing, ringFaces, ringPicture, ringText } from '../lib/ring';
import Sheet from './Sheet';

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

  const told = ring.chips.map((x) => `${dayDate(x.day).toLocaleDateString('en-US', { weekday: 'long' })}, ${coat(x).toLowerCase()}`).join('. ');
  return (
    <Sheet boxId="ringBox" id="ringSheet" labelledBy="ringT" closeId="ringClose" onClose={onClose}>
      <h2 id="ringT">{n === 7 ? 'A full ring' : n ? `${n} of 7 chips` : 'Start a ring'}</h2>
      <p id="ringP">
        {n === 7 ? 'Seven days in a row. Your next board starts a new one.'
          : n ? 'Every day you play hangs a chip. Skip a day and a new ring starts.'
          : 'Every day you play hangs a chip. Seven in a row fill the ring.'}
      </p>
      <canvas id="ringPic" ref={ref} width="1020" height="858" role="img" aria-label={told || 'An empty ring'} />
      {n > 0 && <button className="go" id="ringShare" onClick={() => onShare(ringPicture(ring, faces), ringText(ring))}>Share my ring</button>}
      {(ring.sample || ring.full > 0) && <p className="tip" id="ringTip">{ring.sample ? 'A sample week, so you can see one filled.' : `Rings filled: ${ring.full}`}</p>}
    </Sheet>
  );
}
