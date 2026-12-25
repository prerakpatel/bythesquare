// Checks the board files themselves: format, lengths, odd characters, repeats, and whether every
// board is still exactly the one that passed the cold check. Run before packing.
import { FILES, checked, lines, parse, print } from './read_boards.mjs';

let problems = 0;
const seen = new Map();
const passed = checked();
const small = (w) => w.toLowerCase();
for (const [file, levels] of Object.entries(FILES)) {
  const all = lines(file);
  const count = {};
  all.forEach((line, i) => {
    const bad = [];
    const parts = line.split('|');
    if (parts.length !== 10) bad.push(`${parts.length} parts, not 10`);
    const { level, theme, from = '', to = '', words } = parse(line);
    if (level.length !== 1 || !levels.includes(level)) bad.push(`level "${level}"`);
    count[level] = (count[level] ?? 0) + 1;
    if (!theme || !from || !to || from.length > 15 || to.length > 15 || small(from) === small(to)) bad.push('theme or ends');
    if (!/^[-0-3]$/.test(parts[4])) bad.push(`close pair "${parts[4]}"`);
    if (/[^ -~°éñ]/.test(line) || /["<>\\`]| {2}|[ ][|=]|[|=][ ]/.test(line)) bad.push('an odd character or a stray space');
    for (const [word, meaning, more] of words) {
      if (!word || !meaning || more !== undefined || word.length > 14 || meaning.length > 34 || /[a-z]{2}\.$/.test(meaning)) bad.push(`"${word}"`);
    }
    if (new Set(words.map(([w]) => small(w))).size !== 5) bad.push('a word repeats');
    if (new Set(words.map(([, m]) => small(m ?? ''))).size !== 5) bad.push('a meaning repeats');
    const key = words.map(([w]) => small(w)).sort().join(',');
    if (seen.has(key)) bad.push(`same words as ${seen.get(key)}`);
    seen.set(key, `${file} ${i + 1}`);
    if (!passed.has(print(line))) bad.push('not cold-checked since it last changed (npm run boards:cold)');
    if (bad.length) { problems++; console.error(`${file} line ${i + 1} (${theme}): ${bad.join('; ')}`); }
  });
  console.log(`${file}: ${all.length} boards`, count);
}
if (problems) { console.error(`${problems} boards need a look`); process.exit(1); }
