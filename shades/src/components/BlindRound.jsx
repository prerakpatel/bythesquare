import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { swapsLeft } from '../lib/rules';
import { Cross, Grip, Missed, Pin, Tick } from './icons';

const GAP = 6;                                     // the strip's --gap while a round is being played

// The five places of a blind round. Words stay where they're put, with two swaps at the end:
// drag a word onto another, or tap the two. A drop anywhere else puts the word back, swap unspent. `onStuck` answers a pull on a word that can't move.
export function BlindStrip({ stripRef, board, round, over, stage, sel, flash, hover, onTap, onSwap, onStuck }) {
  const [held, setHeld] = useState(null);          // { p, to } under the finger, { landed } as it lets go
  const drag = useRef(null);
  const dragEnd = useRef(0);
  const chips = useRef([]);

  const lost = over && !round.won;
  const canSwap = round.i > 4 && swapsLeft(round) > 0 && !round.over;
  const pinned = !canSwap && !over && !stage;      // a padlock means it can't move, a handle means it can

  // While playing, a finger on the strip never scrolls or bounces the page. Once it's over, it may.
  useEffect(() => {
    if (over) return undefined;
    const el = stripRef.current;
    const stop = (e) => e.preventDefault();
    el.addEventListener('touchmove', stop, { passive: false });
    return () => el.removeEventListener('touchmove', stop);
  }, [over, stripRef]);

  const down = (e, p) => {
    if (round.over || stage || drag.current || e.button > 0) return;
    drag.current = { p, id: e.pointerId, y: e.clientY, on: false, to: p, dy: 0 };
  };
  const move = (e, p) => {
    const d = drag.current;
    if (!d || d.p !== p || e.pointerId !== d.id) return;
    const el = chips.current[p];
    const dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dy) < 6) return;
      d.on = true;
      d.stuck = !canSwap;
      try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ }
      if (d.stuck) onStuck(p);
    }
    if (d.stuck) return;
    d.step = el.offsetHeight + GAP;
    d.dy = Math.max(-p * d.step - 14, Math.min((4 - p) * d.step + 14, dy));
    // A swap is final, so it takes a clear aim: near the middle of a word, with the finger on the strip.
    const r = stripRef.current.getBoundingClientRect();
    const on = e.clientX > r.left - 24 && e.clientX < r.right + 24 && e.clientY > r.top - 24 && e.clientY < r.bottom + 24;
    const at = p + d.dy / d.step;
    const near = Math.round(at);
    d.to = on && near >= 0 && near < 5 && Math.abs(at - near) < 0.35 ? near : p;
    el.style.setProperty('--dy', `${d.dy}px`);
    setHeld((h) => (h?.p === p && h.to === d.to ? h : { p, to: d.to }));
  };
  const drop = (e, p) => {
    const d = drag.current;
    if (!d || d.p !== p || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.on) return;
    dragEnd.current = Date.now();
    if (d.stuck) return;
    const from = chips.current[p];
    const to = chips.current[d.to];
    const middle = (el) => { const r = el.getBoundingClientRect(); return r.top + r.height / 2; };
    if (e.type === 'pointerup' && d.to !== p && canSwap && !stage) {
      // The two buttons trade words. Start each one where its new word was just drawn, and let both glide home.
      const a = middle(from);
      const b = middle(to);
      from.style.removeProperty('--dy');
      flushSync(() => { onSwap(p, d.to); setHeld({ landed: d.to }); });
      to.style.setProperty('--dy', `${a - middle(to)}px`);
      from.style.setProperty('--dy', `${b - middle(from)}px`);
      void to.offsetWidth;
      to.style.removeProperty('--dy');
      from.style.removeProperty('--dy');
    } else from.style.removeProperty('--dy');
    setHeld(null);
  };

  return (
    <div className={`strip${stage?.glide ? ' slow' : ''}`} id="strip" ref={stripRef} role="group" aria-label="Places for the words">
      {[0, 1, 2, 3, 4].map((p) => {
        const k = stage ? stage.order[p] : round.slots[p];
        const key = `${over ? 'over' : 'play'}${p}`;
        if (k === null) {
          return <button key={key} className={`slot${hover === p ? ' over' : ''}`} style={{ '--i': p }} data-p={p} aria-label={`Space ${p + 1} of 5, empty`} onClick={() => onTap(p)} />;
        }
        const [word, meaning] = board.words[k];
        const mine = held?.p === p;
        const aside = held && !mine && held.to === p; // the word about to trade places steps aside
        const at = stage?.glide ? round.slots.indexOf(k) : aside ? held.p : p;
        const right = stage?.lose ? stage.ok[p] : lost ? round.marks[p] : true;
        const cls = ['chip', !canSwap && 'fixed', pinned && 'pinned', pinned && !swapsLeft(round) && 'sealed', sel === p && 'sel', mine && 'drag', held?.landed !== undefined && 'still', (lost || stage?.glide) && !right && 'miss',
          stage?.lose && (right ? 'good' : 'bad'), stage?.win && 'win', flash[p]].filter(Boolean).join(' ');
        const icon = stage ? (right ? <Tick /> : <Cross />) : lost ? (right ? <Tick /> : <Missed />) : over ? null : pinned ? <Pin /> : <Grip />;
        return (
          <button
            key={key} ref={(el) => { chips.current[p] = el; }} className={cls} style={{ '--i': at, '--n': p }} data-p={p} data-c={mine ? held.to : at}
            aria-label={`${word}, place ${p + 1} of 5${canSwap || over ? '' : ', locked'}`} aria-pressed={canSwap ? sel === p : undefined}
            onPointerDown={(e) => down(e, p)} onPointerMove={(e) => move(e, p)} onPointerUp={(e) => drop(e, p)} onPointerCancel={(e) => drop(e, p)}
            onClick={() => { if (Date.now() - dragEnd.current >= 350) onTap(p); }}
          >
            <span><span className="w">{word}</span><span className="d" hidden={!over}>{meaning}</span></span>
            <span className="ic">{icon}</span>
          </button>
        );
      })}
    </div>
  );
}

// The word in your hand: drag it up to a space, or tap the space. Each word gets a new one of these,
// so the next word appears in place and never slides back from where the last was dropped.
export function Hand({ word, round, stripRef, onHover, onPlace, onHint }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const dragEnd = useRef(0);
  const [over, setOver] = useState(null);
  const [held, setHeld] = useState(null);           // null until it's first dragged, so it only fades in once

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
    if (e.type === 'pointerup') move(e);           // a quick flick can let go past the last move
    drag.current = null;
    hover(null);
    if (!d.on) return;
    setHeld(false);
    dragEnd.current = Date.now();
    if (e.type === 'pointerup' && d.p !== null) onPlace(d.p);
    else ref.current.style.transform = '';         // a miss glides home
  };
  return (
    <button
      ref={ref} id="hand" className={`hand${held === null ? ' next' : held ? ' drag' : ''}`} data-c={over ?? undefined}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onClick={() => { if (Date.now() - dragEnd.current > 350) onHint(); }}
    ><span className="w">{word}</span></button>
  );
}
