import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { lastMarks, moveWord, openPlaces } from '../lib/rules';
import { Cross, Grip, Missed, Tick } from './icons';

// The five words of a daily board. Drag one, tap two to swap, or use the arrow keys.
// `stage` is the moment between the last check and the result screen (see App).
export default function WordStrip({ stripRef, board, game, over, stage, sel, flash, onOrder, onTap, onKey }) {
  const [held, setHeld] = useState(null);          // the word under the finger, and where it started
  const [dom, setDom] = useState(game.order);      // reading order, for VoiceOver
  const drag = useRef(null);
  const dragEnd = useRef(0);
  const chips = useRef({});

  const order = stage && !stage.glide ? stage.order : game.order;
  const lost = over && !game.won;
  const marks = lost ? lastMarks(game) : [];
  const busy = !!held;

  // Keep the page's order in step with the screen, but only once things have stopped moving.
  useEffect(() => {
    if (busy) return undefined;
    const t = setTimeout(() => {
      const f = document.activeElement;
      flushSync(() => setDom(order));
      if (f && f !== document.activeElement && stripRef.current?.contains(f)) f.focus({ preventScroll: true });
    }, stage ? 1200 : 420);
    return () => clearTimeout(t);
  }, [order, busy, stage, stripRef]);

  // While playing, a finger on the strip never scrolls or bounces the page. Once it's over, it may.
  useEffect(() => {
    if (over) return undefined;
    const el = stripRef.current;
    const stop = (e) => e.preventDefault();
    el.addEventListener('touchmove', stop, { passive: false });
    return () => el.removeEventListener('touchmove', stop);
  }, [over, stripRef]);

  const down = (e, k) => {
    const from = game.order.indexOf(k);
    if (game.over || stage || drag.current || e.button > 0 || game.lock.includes(from)) return;
    drag.current = { k, id: e.pointerId, y: e.clientY, on: false, from, start: game.order, now: game.order };
  };
  const move = (e, k) => {
    const d = drag.current;
    if (!d || d.k !== k || e.pointerId !== d.id) return;
    const el = chips.current[k];
    const dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dy) < 6) return;
      d.on = true;
      setHeld({ k, from: d.from });
      try { el.setPointerCapture(e.pointerId); } catch { /* fine without */ }
    }
    const step = el.offsetHeight + 6;
    const y = Math.max(-d.from * step - 14, Math.min((4 - d.from) * step + 14, dy));
    el.style.setProperty('--dy', `${y}px`);
    const at = d.from + y / step;
    const near = openPlaces(game.lock).reduce((a, p) => (Math.abs(p - at) < Math.abs(a - at) ? p : a));
    if (d.now.indexOf(k) !== near) {
      d.now = moveWord(d.start, game.lock, k, near);
      onOrder(d.now, false);
    }
  };
  const drop = (e, k) => {
    const d = drag.current;
    if (!d || d.k !== k || e.pointerId !== d.id) return;
    drag.current = null;
    if (!d.on) return;
    dragEnd.current = Date.now();
    const el = chips.current[k];
    flushSync(() => setHeld({ k, from: d.from, dropped: true }));
    void el.offsetWidth;                           // so the drop glides from where the finger let go
    el.style.removeProperty('--dy');
    setHeld(null);
    onOrder(e.type === 'pointercancel' ? d.start : d.now, true, k);
  };

  return (
    <div className={`strip${stage?.glide ? ' slow' : ''}`} id="strip" ref={stripRef} role="group" aria-label={`Words to order, ${board.from} to ${board.to}`}>
      {dom.map((k) => {
        const [word, meaning] = board.words[k];
        const p = order.indexOf(k);
        const locked = game.lock.includes(p) || over;
        const wasRight = stage?.lose ? stage.ok[stage.order.indexOf(k)] : null;
        const missed = lost ? !marks[p] : stage?.glide && !wasRight;
        const cls = ['chip', sel === k && 'sel', locked && 'lock', missed && 'miss', held?.k === k && !held.dropped && 'drag',
          stage?.lose && (wasRight ? 'good' : 'bad'), stage?.win && 'win', flash[k]].filter(Boolean).join(' ');
        const icon = stage ? (stage.win || wasRight ? <Tick /> : <Cross />)
          : lost ? (marks[p] ? <Tick /> : <Missed />) : over ? null : locked ? <Tick /> : <Grip />;
        const told = over ? `${lost ? (marks[p] ? ', you had this' : ', you missed this') : ''}, ${meaning}` : locked ? ', in the right place' : '';
        return (
          <button
            key={k} ref={(el) => { chips.current[k] = el; }} className={cls} data-k={k} data-c={p}
            style={{ '--i': held?.k === k ? held.from : p, '--n': p }}
            aria-label={`${word}, place ${p + 1} of 5${told}`} aria-pressed={sel === k}
            onPointerDown={(e) => down(e, k)} onPointerMove={(e) => move(e, k)} onPointerUp={(e) => drop(e, k)} onPointerCancel={(e) => drop(e, k)}
            onClick={() => { if (!game.over && Date.now() - dragEnd.current >= 350) onTap(k); }}
            onKeyDown={(e) => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d && !game.over) { e.preventDefault(); onKey(k, d); } }}
          >
            <span><span className="w">{word}</span><span className="d" hidden={!over}>{meaning}</span></span>
            <span className="ic">{icon}</span>
          </button>
        );
      })}
    </div>
  );
}
