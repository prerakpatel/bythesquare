// Paint flecks, for a win.
export function flecks(strip, n) {
  const box = document.getElementById('fx');
  if (!strip || !box) return;
  const r = strip.getBoundingClientRect();
  const css = getComputedStyle(document.documentElement);
  const tones = ['--c1', '--c2', '--c3', '--plum', '--c2'];
  for (let i = 0; i < n; i++) {
    const f = document.createElement('i');
    const a = Math.random() * Math.PI * 2;
    const far = 70 + Math.random() * 170;
    const x = Math.cos(a) * far;
    const y = Math.sin(a) * far - 90;
    f.style.cssText = `left:${r.left + r.width / 2 + (Math.random() - 0.5) * r.width * 0.7}px;top:${r.bottom - r.height * Math.random() * 0.7}px;background:${i % 9 ? css.getPropertyValue(tones[i % 5]) : '#F8704E'}`;
    box.append(f);
    f.animate([
      { transform: 'scale(.3)', opacity: 1 },
      { transform: `translate(${x}px,${y}px) rotate(${x * 2}deg)`, opacity: 1, offset: 0.35, easing: 'cubic-bezier(.42,0,1,1)' },
      { transform: `translate(${x * 1.25}px,${y + 420}px) rotate(${x * 5}deg)`, opacity: 0 },
    ], { duration: 1500 + Math.random() * 900, delay: Math.random() * 120, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => f.remove();
  }
}
const still = matchMedia('(prefers-reduced-motion: reduce)');
export const isStill = () => still.matches;
