const Icon = ({ w = 2, children }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const Grip = () => <Icon><path d="M4 7h12M4 13h12" /></Icon>;
// The hand in How to play. Its fingertip is at 11,5, where the ring spreads as it presses.
export const Hand = () => (
  <svg className="hand-cue" width="38" height="38" viewBox="0 0 30 30" aria-hidden="true">
    <circle cx="11" cy="5" r="4.5" />
    <path d="M9 16V5a2 2 0 0 1 4 0v6.6a1.9 1.9 0 0 1 3.7.4 1.9 1.9 0 0 1 3.6.8 1.8 1.8 0 0 1 3.4.9V19a8 8 0 0 1-8 8h-1.3a8 8 0 0 1-5.8-2.5l-4.7-5.2a1.9 1.9 0 0 1 2.7-2.7zM16.7 12v3M20.3 12.8v2.6" />
  </svg>
);
export const Pin = () => <Icon><rect x="4.5" y="9" width="11" height="8" rx="2" /><path d="M7 9V6.5a3 3 0 0 1 6 0V9" /></Icon>;
export const Cross = () => <Icon w={2.4}><path d="M5.5 5.5l9 9M14.5 5.5l-9 9" /></Icon>;
export const Tick = () => <Icon w={2.6}><path d="M4 10.5l4 4 8-9" /></Icon>;
export const Missed = () => <em className="pill">Missed</em>;
export const ChipIcon = () => (
  <svg width="15" height="19" viewBox="0 0 15 19" aria-hidden="true">
    <g transform="rotate(-7 7.5 9.5)"><path fillRule="evenodd" d="M4 1.5h7a2.5 2.5 0 0 1 2.5 2.5v11a2.5 2.5 0 0 1-2.5 2.5H4A2.5 2.5 0 0 1 1.5 15V4A2.5 2.5 0 0 1 4 1.5zM10.4 3.4a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z" fill="var(--c3)" /></g>
  </svg>
);
export const HelpIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9.5" /><path d="M9.4 9.3a2.7 2.7 0 1 1 3.9 2.4c-.9.5-1.3 1-1.3 2" /><path d="M12 17h.01" /></svg>
);
export const BlindIcon = () => (
  <svg width="46" height="34" viewBox="0 0 46 34" aria-hidden="true"><rect x="1" y="1" width="44" height="9" rx="3" fill="var(--c2)" /><g fill="none" stroke="var(--plum)" strokeWidth="1.6" strokeDasharray="3.4 2.6"><rect x="1" y="12.5" width="44" height="9" rx="3" /><rect x="1" y="24" width="44" height="9" rx="3" /></g></svg>
);
// The Home Screen icon, drawn as in public/apple-touch-icon.png so people know what to look for.
export const AppIcon = () => (
  <svg className="appicon" width="44" height="44" viewBox="0 0 64 64" aria-hidden="true">
    <defs><clipPath id="appchip"><path clipRule="evenodd" d="M20 5h24a8 8 0 0 1 8 8v38a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8V13a8 8 0 0 1 8-8zm23.5 5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z" /></clipPath></defs>
    <rect width="64" height="64" rx="15" fill="#F6EFF3" />
    <g transform="translate(9.5 9.5) scale(.7) rotate(-6 32 32)"><g clipPath="url(#appchip)">
      {['#F0DAE5', '#E6C3D4', '#CF97B5', '#9A4F7C', '#5E2849'].map((c, i) => <path key={c} fill={c} d={`M12 ${5 + i * 11}h40v12H12z`} />)}
    </g></g>
  </svg>
);
// The iPhone's Share button: a box with an arrow leaving it.
export const ShareIcon = () => (
  <svg className="shareicon" width="18" height="20" viewBox="0 0 18 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 7.5H3v11h12v-11h-3M9 12.5v-11M5.7 4.5L9 1.3l3.3 3.200" /></svg>
);
