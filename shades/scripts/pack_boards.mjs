// Packs boards/*.txt into src/data/boards.data.js, lightly scrambled so that nobody
// reads tomorrow's answer by accident. `npm run boards:pack` checks them first.
import { readFileSync, writeFileSync } from 'node:fs';

const at = (p) => new URL(`../${p}`, import.meta.url);
const pack = (name) => {
  const text = readFileSync(at(`boards/${name}.txt`), 'utf8').trim();
  return Buffer.from(text, 'utf8').toString('base64').split('').reverse().join('');
};
writeFileSync(at('src/data/boards.data.js'),
  `// Made by scripts/pack_boards.mjs. Edit boards/*.txt instead.\nexport const DAILY = '${pack('daily')}';\nexport const BLIND = '${pack('blind')}';\n`);
console.log('packed');
