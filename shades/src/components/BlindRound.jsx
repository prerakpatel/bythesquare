import { useEffect, useRef, useState } from 'react';
import { Cross, Grip, Missed, Pin, Tick } from './icons';

// The five places of a blind round. Words stay where they're put, with one swap at the end.
export function BlindStrip({ stripRef, board, round, over, stage, sel, flash, hover, onTap }) {
  const lost = over && !round.won;
  const canSwap = round.i > 4 && !round.swapped && !round.over;
  return (
    <div className={`strip${stage?.glide ? ' slow' : ''}`} id="strip" ref={stripRef} role="group" aria-label="Places for the words">
      {[0, 1, 2, 3, 4].map((p) => {
        const k = stage ? stage.order[p] : round.slots[p];
        const key = `${over ? 'over' : 'play'}${p}`;
        if (k === null) {
          return <button key={key} className={`slot${hover === p ? ' over' : ''}`} style={{ '--i': p }} data-p={p} aria-label={`Space ${p + 1} of 5, empty`} onClick={() => onTap(p)} />;
        }
        const [word, meaning] = board.words[k];
        const at = stage?.glide ? round.slots.indexOf(k) : p;
        const right = stage?.lose ? stage.ok[p] : lost ? round.marks[p] : true;
        const cls = ['chip', !canSwap && 'fixed', sel === p && 'sel', (lost || stage?.glide) && !right && 'miss',
          stage?.lose && (right ? 'good' : 'bad'), stage?.win && 'win', flash[p]].filter(Boolean).join(' ');
        const icon = stage ? (right ? <Tick /> : <Cross />) : lost ? (right ? <Tick /> : <Missed />) : over ? null : canSwap ? <Grip /> : <Pin />;
        return (
          <button key={key} className={cls} style={{ '--i': at, '--n': p }} data-p={p} data-c={at} aria-label={`${word}, place ${p + 1} of 5${canSwap || over ? '' : ', fixed'}`} onClick={() => onTap(p)}>
            <span><span className="w">{word}</span><span className="d" hidden={!over}>{meaning}</span></span>
            <span className="ic">{icon}</span>
          </button>
        );
      })}
    </div>
  );
}

// The word in your hand: drag it up to a space, or tap the space.
export function Hand({ word, round, stripRef, dealt, onHover, onPlace, onHint }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const dragEnd = useRef(0);
  const [over, setOver] = useState(null);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const stop = (e) => e.preventDefault();
    el.addEventListener('touchmove', stop, { passive: false });
    return () => el.removeEventListener('touchmove', stop);
  }, []);

  const spot = (x, y) => {
    const r = stripRef.current.getBoundingClientRect();
    if (x < r.left - 24 || x > r.right + 24) return null;
    const p = Math.floor((y - r.top) / (r.height / 5));
    return p >= 0 && p < 5 && round.slots[p] === null ? p : null;
  };
  const hover = (p) => { setOver(p); onHover(p); };
  const down = (e) => { if (!drag.current && !(e.button > 0)) drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, p: null }; };
  const move = (e) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const x = e.clientX - d.x;
    const y = e.clientY - d.y;
    if (!d.on) {
      if (Math.hypot(x, y) < 6) return;
      d.on = true;
      setHeld(true);
      try { ref.current.setPointerCapture(e.pointerId); } catch { /* fine without */ }
    }
    ref.current.style.transform = `translate(${x}px,${y}px) scale(1.03)`;
    d.p = spot(e.clientX, e.clientY);
    hover(d.p);
  };
  const up = (e) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    drag.current = null;
    setHeld(false);
    hover(null);
    if (!d.on) return;
    dragEnd.current = Date.now();
    ref.current.style.transform = '';
    if (e.type === 'pointerup' && d.p !== null) onPlace(d.p);
  };
  return (
    <button
      ref={ref} id="hand" className={`hand${held ? ' drag' : ''}${dealt ? ' deal' : ''}`} data-c={over ?? undefined}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onClick={() => { if (Date.now() - dragEnd.current > 350) onHint(); }}
    ><span className="w">{word}</span></button>
  );
}
