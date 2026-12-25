import { BlindIcon } from './icons';

// What the bottom of the screen says once a board is over. `r` is worked out in App (see result()).
export default function Result({ r, onBlind, onLife, onShare, on }) {
  return (
    <div className="foot" id="over">
      <div className={`res${r.top ? ' top' : ''}`} key={r.title}>
        {r.life && <div className="saved" id="saved"><span className="ember" /></div>}
        <h2 id="resTitle">{r.title}</h2>
        <p id="resText" hidden={!r.text}>{r.text}</p>
      </div>
      {r.pick ? (
        <div className="pick" id="pick">
          <button id="bonus" onClick={onBlind}><BlindIcon /><b>Blind round</b><span>Win for +1 streak</span></button>
          <button id="life" onClick={onLife}><span className="lives" aria-hidden="true"><i /><i /><i /><em className="ember" /></span><b>Save a life</b><span>4 tries tomorrow</span></button>
        </div>
      ) : (
        <>
          <button className="go" id="share" onClick={onShare}>Share result</button>
          <div className="row" id="overRow">
            {r.links.map(([id, text]) => <button key={id} id={id} className="link" onClick={on[id]}>{text}</button>)}
          </div>
        </>
      )}
    </div>
  );
}
