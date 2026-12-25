// Checks boards/daily.txt and boards/blind.txt: format, lengths, repeats. Run before packing.
import { readFileSync } from 'node:fs';

let problems = 0;
const seen = new Map();
for (const [file, levels] of [['daily', 'MH'], ['blind', 'B']]) {
  const lines = readFileSync(new URL(`../boards/${file}.txt`, import.meta.url), 'utf8').split('\n').filter(Boolean);
  const count = {};
  lines.forEach((line, i) => {
    const bad = [];
    const [level, theme, from, to, either, ...words] = line.split('|');
    if (!levels.includes(level) || level.length !== 1) bad.push(`level "${level}"`);
    count[level] = (count[level] ?? 0) + 1;
    if (words.length !== 5) bad.push(`${words.length} words`);
    if (!theme || from.length > 15 || to.length > 15) bad.push('theme or end label');
    if (!/^[-0-3]$/.test(either)) bad.push(`either "${either}"`);
    const names = words.map((w) => {
      const [word, meaning, more] = w.split('=');
      if (!word || !meaning || more !== undefined || word.length > 14 || meaning.length > 36) bad.push(w);
      return word.toLowerCase();
    });
    if (new Set(names).size !== 5) bad.push('a word repeats');
    const key = [...names].sort().join(',');
    if (seen.has(key)) bad.push(`same words as ${seen.get(key)}`);
    seen.set(key, `${file} ${i + 1}`);
    if (bad.length) { problems++; console.error(`${file} line ${i + 1} (${theme}): ${bad.join('; ')}`); }
  });
  console.log(`${file}: ${lines.length} boards`, count);
}
if (problems) { console.error(`${problems} boards need fixing`); process.exit(1); }
