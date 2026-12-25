// Shared by the board scripts: reads boards/*.txt and knows what a board looks like.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

export const at = (p) => new URL(`../${p}`, import.meta.url);
export const FILES = { daily: 'MH', blind: 'B' };
export const lines = (name) => readFileSync(at(`boards/${name}.txt`), 'utf8').split('\n').filter(Boolean);
export const parse = (line) => {
  const [level, theme, from, to, either, ...words] = line.split('|');
  return { level, theme, from, to, either: either === '-' ? undefined : Number(either), words: words.map((w) => w.split('=')) };
};

// boards/checked.txt lists the boards that passed every check, as fingerprints of the whole line.
// Change one letter of a board and it no longer counts as checked.
export const print = (line) => createHash('sha256').update(line).digest('hex').slice(0, 12);
export const checked = () => new Set(existsSync(at('boards/checked.txt')) ? readFileSync(at('boards/checked.txt'), 'utf8').split('\n').filter(Boolean) : []);
