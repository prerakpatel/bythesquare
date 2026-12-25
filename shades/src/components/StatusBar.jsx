import { TRIES } from '../lib/rules';
import { ChipIcon } from './icons';

export default function StatusBar({ label, tries, max, streak, grew, onRing }) {
  return (
    <div className="status">
      <span>
        <span id="triesLabel">{label}</span>
        <span className="dots" id="dots" role="img" hidden={max === undefined} aria-label={`${tries} of ${max}`}>
          {Array.from({ length: max ?? 0 }, (_, i) => (i >= TRIES && i < tries
            ? <em key={i} className="ember" />
            : <i key={i} className={i < tries ? '' : 'off'} />))}
        </span>
      </span>
      <button id="streak" aria-haspopup="dialog" aria-label={`Streak ${streak}. See your ring of chips`} onClick={onRing}>
        Streak <strong key={streak} className={grew ? 'up' : ''}>{streak}</strong><ChipIcon />
      </button>
    </div>
  );
}
