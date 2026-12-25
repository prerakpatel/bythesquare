// Folds the `page` build into one self-contained HTML file: dist-page/shades.html.
// That file is the private preview page; the real site uses `npm run build`.
import { readFileSync, writeFileSync } from 'node:fs';

const dir = new URL('../dist-page/', import.meta.url);
const read = (p) => readFileSync(new URL(p.replace(/^\//, ''), dir), 'utf8');
let html = read('index.html');
let script = '';
html = html
  .replace(/\s*<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/, (_, src) => { script = read(src).replace(/<\/script/g, '<\\/script'); return ''; })
  .replace(/<link rel="stylesheet"[^>]*href="(\/assets[^"]+)"[^>]*>/, (_, href) => `<style>${read(href)}</style>`)
  .replace(/\s*<!--[\s\S]*?-->/g, '')
  .replace(/\s*<link rel="(icon|apple-touch-icon|manifest)"[^>]*>/g, '')
  .replace(/\s*<meta (property="og:|name="twitter:|name="apple-)[^>]*>/g, '')
  .replace(/<title>[^<]*<\/title>/, '<title>Shades</title>')
  .replace('</body>', () => `<script type="module">${script}</script>\n</body>`);
if (!script || !html.includes('<style>')) throw new Error('could not find the built script or styles');
writeFileSync(new URL('shades.html', dir), html);
console.log(`dist-page/shades.html, ${Math.round(html.length / 1024)} KB`);
