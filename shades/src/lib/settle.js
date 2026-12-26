import { flushSync } from 'react-dom';
import { isStill } from './flecks';

const middle = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

// A word leaves the hand for a space. `commit` puts it there; then it's drawn from where the hand
// was on screen and glides the rest of the way in, its letters moving from the middle to the left.
export function settleInto(strip, place, hand, commit) {
  if (isStill() || !hand) { commit(); return; }
  const find = () => strip.querySelector(`[data-p="${place}"]`);
  const from = hand.getBoundingClientRect();
  const wordFrom = hand.querySelector('.w').getBoundingClientRect();
  find().style.transition = 'none';                // the space turns into the word at once, with no fade
  flushSync(commit);
  const chip = find();
  const to = chip.getBoundingClientRect();
  const word = chip.querySelector('.w');
  const a = middle(from);
  const b = middle(to);
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const trim = Math.max(0, (to.height - from.height) / 2);
  const timing = { duration: Math.min(340, 200 + Math.hypot(dx, dy) * 0.3), easing: 'cubic-bezier(.2,.8,.3,1)' };
  const letters = wordFrom.left - word.getBoundingClientRect().left - dx;
  chip.animate([
    { translate: `${dx}px ${dy}px`, clipPath: `inset(${trim}px 0 round 14px)`, zIndex: 6 },
    { translate: '0 0', clipPath: 'inset(0 0 round 14px)', zIndex: 6 },
  ], timing);
  word.animate([{ translate: `${letters}px 0` }, { translate: '0 0' }], timing);
  chip.style.transition = '';
}
