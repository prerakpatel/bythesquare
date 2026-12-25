import { useRef } from 'react';
import { HelpIcon } from './icons';

// Seven quick taps on the wordmark switch the creator tools on or off, like MELD's practice mode.
export default function Header({ tag, rest, onHelp, onSecret, children }) {
  const taps = useRef([]);
  const tap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2500), now];
    if (taps.current.length >= 7) { taps.current = []; onSecret(); }
  };
  return (
    <header>
      <h1 aria-label="Shades" onClick={tap}>{[...'Shades'].map((l, i) => <span key={i} aria-hidden="true">{l}</span>)}</h1>
      <p className="sub" id="sub"><b>{tag}</b> · {rest}</p>
      <button className="help" id="help" aria-label="How to play" onClick={onHelp}><HelpIcon /></button>
      {children}
    </header>
  );
}
