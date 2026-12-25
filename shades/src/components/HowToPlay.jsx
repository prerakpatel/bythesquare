import { IS_PAGE } from '../lib/page';
import { Grip, Hand } from './icons';
import Sheet from './Sheet';

// Same shape as MELD's How to play. The creator tools only show in development, on the private
// page, or after seven taps on the wordmark.
export default function HowToPlay({ first, tools, onClose, onBoard, onSample, onBlind, onReset }) {
  return (
    <Sheet boxId="scrim" id="sheet" labelledBy="howT" closeId="close" onClose={onClose}>
      <h2 id="howT">How to play</h2>
      <p className="lead">Five words. Put them in order.</p>
      <div className="demo" aria-hidden="true">
        <div>warm<Grip /></div>
        <div>hot<Grip /></div>
        <div>scorching<Grip /><Hand /></div>
      </div>
      <ul className="rules">
        <li>Drag the words to fit the labels at the top and bottom, like Coolest to Hottest.</li>
        <li>Each check counts the words in the right place. You get <b>3 tries</b>.</li>
        <li>Stuck? Have a word placed for you. It uses a try.</li>
        <li>Solved it on your <b>first try</b>? Pick a reward.</li>
      </ul>
      <p className="mid">A new board at midnight, the same for everyone.</p>
      <button className="go" id="start" onClick={onClose}>{first ? 'Play' : 'Got it'}</button>
      <p className="by">An original game from <b>By The Square</b><br />Created by <b>Prerak Patel</b></p>
      {tools && !first && (
        <div id="more">
          <details>
            <summary>Prototype tools</summary>
            <div className="nums" id="nums">
              {Array.from({ length: 14 }, (_, i) => <button key={i} data-n={i + 1} aria-label={`Board ${i + 1}`} onClick={() => onBoard(i + 1)}>{i + 1}</button>)}
            </div>
            <div className="tools">
              <button className="link" id="sample" onClick={onSample}>See a full ring</button>
              <button className="link" id="tryBlind" onClick={onBlind}>Try a blind round</button>
              <button className="link" id="reset" onClick={onReset}>Start today over</button>
              {IS_PAGE && <claude-share />}
            </div>
          </details>
        </div>
      )}
    </Sheet>
  );
}
