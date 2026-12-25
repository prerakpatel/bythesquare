const Icon = ({ w = 2, children }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
export const Grip = () => <Icon><path d="M4 7h12M4 13h12" /></Icon>;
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
