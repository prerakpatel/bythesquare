// Checks the game itself, not the files: loads the game's own code with the packed boards, goes
// through every day and every blind board, and compares what a player would get with boards/*.txt.
import { createServer } from 'vite';
import { lines, parse } from './read_boards.mjs';

const orders = (list) => (list.length < 2 ? [list] : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((r) => [x, ...r])));
const ALL = orders([0, 1, 2, 3, 4]);
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
let bad = 0;
const fail = (where, what) => { bad++; console.error(`${where}: ${what}`); };
try {
  const game = await server.ssrLoadModule('/src/lib/boards.js');
  const rules = await server.ssrLoadModule('/src/lib/rules.js');
  const compare = (where, shown, line, seeds) => {
    const want = parse(line);
    if (JSON.stringify(shown) !== JSON.stringify(want)) return fail(where, 'shows something other than the approved board');
    // Of all 120 orders, exactly the right one wins, and the one swap where a pair is close.
    const wins = ALL.filter((o) => rules.mark(shown, o).every(Boolean)).map((o) => o.join(''));
    const right = ['01234'];
    if (want.either !== undefined) { const o = [0, 1, 2, 3, 4]; [o[want.either], o[want.either + 1]] = [want.either + 1, want.either]; right.push(o.join('')); }
    if (wins.sort().join() !== right.sort().join()) fail(where, `these orders win: ${wins}`);
    for (const o of ALL) { // after a loss, the answer shown must itself be right, with right words left alone
      const ok = rules.mark(shown, o);
      const end = rules.solve(shown, o, ok);
      if (!rules.mark(shown, end).every(Boolean) || o.some((w, p) => ok[p] && end[p] !== w)) { fail(where, `shows a wrong answer after ${o.join('')}`); break; }
    }
    for (const s of seeds) if (rules.jumble(shown, s).some((w, p) => rules.accepts(shown, w, p))) fail(where, 'starts with a word already in place');
    return undefined;
  };
  const daily = lines('daily');
  const blind = lines('blind');
  for (let day = 1; day <= game.DAYS; day++) compare(`day ${day}`, game.boardFor(day), daily[day - 1], [day, day + game.DAYS]);
  for (let n = 1; n <= daily.length; n++) compare(`practice ${n}`, game.boardFor(n, true), daily[n - 1], [n]);
  for (let n = 1; n <= blind.length; n++) {
    compare(`blind ${n}`, game.blindBoard(n), blind[n - 1], []);
    if ([...rules.blindOrder(n)].sort().join('') !== '01234') fail(`blind ${n}`, 'deals the wrong words');
  }
  if (JSON.stringify(game.boardFor(game.DAYS + 1)) !== JSON.stringify(game.boardFor(1))) fail('after the last day', 'does not start over');
  const last = new Date(2026, 11, 24 + game.DAYS - 1).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  console.log(`game: ${game.DAYS} days, through ${last}, ${daily.length - game.DAYS} more kept for practice, ${blind.length} blind rounds`);
} finally { await server.close(); }
if (bad) { console.error(`${bad} problems in the game`); process.exit(1); }
console.log('every board in the game matches the approved list');
