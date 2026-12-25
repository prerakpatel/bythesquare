// The cold check: two readers put every new or changed board in order without seeing the answer.
//   npm run boards:cold            writes cold/a.txt and cold/b.txt (b runs the other way round)
//   npm run boards:cold -- score   reads cold/a.out.txt and cold/b.out.txt, passes or fails each board
// The readers must be separate sessions or people who see only their own sheet. See the README.
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { FILES, at, checked, lines, parse, print } from './read_boards.mjs';

const LETTERS = 'ABCDE';
const shuffle = (list) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

if (process.argv[2] !== 'score') {
  const done = checked();
  const todo = Object.keys(FILES).flatMap(lines).filter((l) => !done.has(print(l)));
  const key = {};
  mkdirSync(at('cold/'), { recursive: true });
  for (const reader of ['a', 'b']) {
    writeFileSync(at(`cold/${reader}.txt`), shuffle(todo).map((line, i) => {
      const b = parse(line);
      const order = shuffle([0, 1, 2, 3, 4]);
      key[`${reader}${i + 1}`] = { line, order };
      const ends = reader === 'a' ? [b.from, b.to] : [b.to, b.from];
      return `${i + 1} | ${ends.join(' -> ')} | ${order.map((k, n) => `${LETTERS[n]}:${b.words[k][0]}`).join('  ')}\n`;
    }).join(''));
  }
  writeFileSync(at('cold/key.json'), JSON.stringify(key));
  console.log(`${todo.length} boards to check, in cold/a.txt and cold/b.txt`);
} else {
  const key = JSON.parse(readFileSync(at('cold/key.json'), 'utf8'));
  const found = new Map(Object.values(key).map(({ line }) => [line, { a: null, b: null }]));
  for (const reader of ['a', 'b']) {
    for (const row of readFileSync(at(`cold/${reader}.out.txt`), 'utf8').split('\n').filter(Boolean)) {
      const m = row.trim().match(/^(\d+)\s+([A-E]{5})\s*((?:~[A-E]{2}\s*)*)(\?.*)?$/);
      const k = m && key[reader + m[1]];
      if (!k || new Set(m[2]).size !== 5) { console.error(`${reader}: can't read "${row}"`); continue; }
      const order = [...m[2]].map((c) => k.order[LETTERS.indexOf(c)]);
      const close = m[3].split(/\s+/).filter(Boolean).map((p) => [...p.slice(1)].map((c) => k.order[LETTERS.indexOf(c)]).sort().join(''));
      found.get(k.line)[reader] = { order: (reader === 'a' ? order : order.reverse()).join(''), close, doubt: m[4]?.slice(1) };
    }
  }
  let passed = 0;
  for (const [line, r] of found) {
    const b = parse(line);
    const e = b.either;
    const right = ['01234', e === undefined ? '' : [...'01234'].map((c) => (c === String(e) ? e + 1 : c === String(e + 1) ? e : c)).join('')];
    const why = ['a', 'b'].flatMap((x) => (!r[x] ? [`${x}: no answer`]
      : [!right.includes(r[x].order) && `${x} says ${[...r[x].order].map((k) => b.words[k][0]).join(', ')}`,
        r[x].doubt && `${x} doubts it: ${r[x].doubt}`,
        ...r[x].close.filter((p) => p !== `${e}${e + 1}`).map((p) => `${x} finds ${b.words[p[0]][0]} and ${b.words[p[1]][0]} too close`)])).filter(Boolean);
    if (why.length) console.log(`FAILED ${b.theme}: ${why.join('; ')}`);
    else { appendFileSync(at('boards/checked.txt'), `${print(line)}\n`); passed++; }
  }
  console.log(`${passed} of ${found.size} passed. Fix or drop the rest, then run it again.`);
}
