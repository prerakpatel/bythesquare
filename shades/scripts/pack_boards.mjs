// Packs boards/*.txt into src/data/boards.data.js, with the letters shifted so that nobody
// reads tomorrow's answer by accident. `npm run boards:pack` checks them before and after.
import { writeFileSync } from 'node:fs';
import { at, lines } from './read_boards.mjs';

const shift = (s) => s.replace(/[a-z]/gi, (c) => String.fromCharCode(c.charCodeAt(0) + (small(c) < 'n' ? 13 : -13)));
const small = (c) => c.toLowerCase();
const pack = (name) => JSON.stringify(shift(lines(name).join('\n')));
writeFileSync(at('src/data/boards.data.js'),
  `// Made by scripts/pack_boards.mjs. Edit boards/*.txt instead.\nexport const DAILY = ${pack('daily')};\nexport const BLIND = ${pack('blind')};\n`);
console.log('packed');
