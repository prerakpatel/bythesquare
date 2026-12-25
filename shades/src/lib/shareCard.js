// What a finished game looks like when it's shared: a picture of a paint chip, or a few lines of text.
// Neither ever holds a word from the board.
import { aleo, canvas, CH, chip, CW, fontsIn, inter, tone, wordmark } from './drawChip';
import { dayLabel } from './boards';
import { today } from './clock';
import { lastMarks } from './rules';
import { loadStats } from './storage';

export const MOONS = ['🌕', '🌖', '🌗', '🌘', '🌑'];
export const COATS = ['One coat', 'Two coats', 'Three coats', 'Four coats']; // tries are coats of paint
export const LINK = 'shades.bythesquare.app';

// Everything the picture and the text need. `blind` is set only for a practice blind round;
// a daily one is told as part of the day.
export function outcome(game, board, blind) {
  const x = blind ?? game, n = game.log.length, streak = loadStats().currentStreak;
  const marks = x.won ? [1, 1, 1, 1, 1] : blind ? blind.marks : lastMarks(game), right = marks.filter(Boolean).length;
  const extra = blind ? null
    : game.bonus?.kind === 'life' ? ['🔥', 'A life saved for tomorrow', 'Saved a life for tomorrow']
    : game.bonus?.won ? ['🙈', 'The blind round too', 'Won the blind round too']
    : game.won && !game.practice && streak > 2 ? ['📅', `A streak of ${streak}`, `Streak of ${streak}`] : null;
  return {
    marks, extra, from: board.from, to: board.to,
    head: !x.won ? 'A bit patchy' : blind ? 'Painted blind' : COATS[Math.min(n, 4) - 1],
    title: blind ? 'Blind round' : game.practice ? 'Practice' : `#${dayLabel(game.day)}`,
    date: blind || game.practice ? '' : today().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    line: !x.won ? `${right} of 5 right${blind ? ', blind' : ''}` : blind ? 'All 5, one at a time' : n === 1 ? 'Solved on the first try' : `Solved in ${n} tries`,
    ask: x.won ? 'Your turn?' : 'Can you finish it?',
  };
}
export const shareText = (o) => [
  `Shades ${o.title.replace('Blind', 'blind').replace('Practice', 'practice')}: ${o.head.toLowerCase()} 🖌️`,
  o.marks.map((m, i) => (m ? MOONS[i] : '❌')).join(''),
  `${o.from} to ${o.to.toLowerCase()}. ${o.line}.`,
  o.extra ? `${o.extra[0]} ${o.extra[2]}` : '', `${o.ask} ${LINK}`,
].filter(Boolean).join('\n');

export async function sharePicture(o) {
  await fontsIn();
  const one = chip(o.marks, [o.from, o.to], (c, T, P) => {
    c.textAlign = 'left'; c.fillStyle = tone('--ink'); aleo(c, 700, 88); c.fillText(o.head, P - 4, T + 112);
    c.fillStyle = tone('--soft'); inter(c, 400, 32); c.fillText(o.line, P, T + 164); if (o.extra) c.fillText(o.extra[1], P, T + 208);
    const x = wordmark(c, P, CH - 54, 52);
    c.fillStyle = tone('--muted'); inter(c, 400, 27); c.fillText([o.title, o.date].filter(Boolean).join('  ·  '), x + 20, CH - 54);
    c.fillStyle = tone('--plum'); c.textAlign = 'right'; inter(c, 700, 31); c.fillText(o.ask, CW - P, CH - 54);
  }, 2);
  const [cv, v] = canvas(1080, 1350), lay = (img, d) => v.drawImage(img, -CW/2, -CH/2 + d, CW, CH);
  v.fillStyle = tone('--wall'); v.fillRect(0, 0, 1080, 1350); v.imageSmoothingQuality = 'high';
  v.translate(540, 670); v.rotate(-.062);
  v.save(); v.shadowColor = 'rgba(30,15,20,.38)'; v.shadowBlur = 46; v.shadowOffsetY = 30; lay(one.core, 8); v.restore();
  for (let d = 8; d > 0; d--) lay(one.core, d);
  lay(one.face, 0);
  return cv;
}

