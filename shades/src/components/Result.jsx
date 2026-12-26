import { BlindIcon } from './icons';

// The reward cards. With no handlers it's only a stand-in, there to hold the space (see below).
function Rewards({ practice, onBlind, onLife }) {
  return (
    <div className={`pick${practice ? ' one' : ''}`} id={onBlind && 'pick'}>
      <button id={onBlind && 'bonus'} onClick={onBlind}><BlindIcon /><b>Blind round</b><span>New words, one at a time{practice ? '' : '. Win for +1 streak'}</span></button>
      {!practice && <button id={onLife && 'life'} onClick={onLife}><span className="lives" aria-hidden="true"><i /><i /><i /><em className="ember" /></span><b>Save a life</b><span>Get 4 tries tomorrow instead of 3</span></button>}
    </div>
  );
}

// What the bottom of the screen says once a board is over. `r` is worked out in App (see result()).
// The finished words above must never move, so every ending sits in the same space: an invisible copy of the
// tallest one, the reward cards, always holds it open.
export default function Result({ r, onBlind, onLife, onShare, on }) {
  return (
    <div className="foot" id="over">
      <div className="hold" aria-hidden="true" inert>
        <div className="res top"><h2>Perfect!</h2><p>Pick your reward</p></div>
        <Rewards />
      </div>
      <div className="says">
        <div className={`res${r.top ? ' top' : ''}${r.life ? ' life' : ''}`} key={r.title}>
          {r.life && <div className="saved" id="saved"><span className="ember" /></div>}
          <h2 id="resTitle">{r.title}</h2>
          <p id="resText" hidden={!r.text}>{r.text}</p>
        </div>
        {r.pick ? <Rewards practice={r.practice} onBlind={onBlind} onLife={onLife} /> : <button className="go" id="share" onClick={onShare}>Share result</button>}
        {(r.links.length > 0 || !r.pick) && (
          <div className="row" id="overRow">
            {r.links.map(([id, text]) => <button key={id} id={id} className="link" onClick={on[id]}>{text}</button>)}
          </div>
        )}
      </div>
    </div>
  );
}
