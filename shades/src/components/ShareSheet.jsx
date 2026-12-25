import { useEffect, useRef, useState } from 'react';
import { track } from '../lib/analytics';
import Sheet from './Sheet';

// A page inside another page can't open the phone's share sheet, so there it copies instead.
const canSend = (file) => { try { return window.top === window && !!navigator.canShare?.({ files: [file] }); } catch { return false; } };

export default function ShareSheet({ canvas, text, label = 'Share your result', onClose, onSay }) {
  const [src] = useState(() => canvas.toDataURL('image/png'));
  const [file, setFile] = useState(null);
  const [told, setTold] = useState({});
  const box = useRef(null);
  useEffect(() => { canvas.toBlob((b) => setFile(b && new File([b], 'shades.png', { type: 'image/png' }))); }, [canvas]);

  const tell = (button, words) => { setTold((t) => ({ ...t, [button]: words })); onSay(words); setTimeout(() => setTold((t) => ({ ...t, [button]: undefined })), 1800); };
  const send = async () => {
    if (!file) return;
    if (canSend(file)) {
      try { await navigator.share({ files: [file], text }); track('share', { how: 'native' }); } catch { /* closed without sharing */ }
      return;
    }
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': file })]); track('share', { how: 'image' }); tell('pic', 'Copied'); } catch { tell('pic', "Couldn't copy. Hold the picture"); }
  };
  const copy = async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch {
      const a = document.createElement('textarea');
      a.value = text;
      a.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
      box.current.append(a);
      a.select();
      a.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
      a.remove();
    }
    if (ok) track('share', { how: 'text' });
    tell('text', ok ? 'Copied' : "Couldn't copy. Share the picture");
  };
  return (
    <Sheet boxId="shareBox" id="shareSheet" label={label} closeId="shareClose" onClose={onClose}>
      <img id="shot" src={src} alt={text} />
      <button className="go" id="sendPic" onClick={send}>{told.pic ?? (file && canSend(file) ? 'Share picture' : 'Copy picture')}</button>
      <div className="row" ref={box}><button className="link" id="sendText" onClick={copy}>{told.text ?? 'Copy as text'}</button></div>
      <p className="tip" id="tip">Or press and hold the picture to save or share it.</p>
    </Sheet>
  );
}
