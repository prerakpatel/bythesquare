import { useEffect, useRef } from 'react';

// The popup every dialog uses: tap outside, press Escape or the cross to close.
export default function Sheet({ boxId, id, labelledBy, label, closeId, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className="scrim" id={boxId} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet" id={id} ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={labelledBy} aria-label={label}>
        <button className="x" id={closeId} aria-label="Close" onClick={onClose}>&times;</button>
        {children}
      </div>
    </div>
  );
}
