import { homePhone, streakTravels } from '../lib/home';
import { AppIcon, ShareIcon } from './icons';
import Sheet from './Sheet';

// Floats over the title once a board is over, so the result, the streak and Share all stay in view.
export function HomeInvite({ onOpen, onDismiss }) {
  return (
    <div className="invite" id="invite">
      <button id="inviteOpen" onClick={onOpen}>
        <AppIcon />
        <span>Play tomorrow&apos;s board from your Home Screen. <b>Add it</b></span>
      </button>
      <button className="x" id="inviteClose" aria-label="Don't show this again" onClick={onDismiss}>&times;</button>
    </div>
  );
}

// Browsers move these buttons around from version to version, so each step names the button and
// the small print says where it may be hiding.
const STEPS = {
  iphone: [
    [<>Tap <b>Share</b> <ShareIcon /></>, "Can't see it? Open the menu by the address bar first."],
    [<>Tap <b>Add to Home Screen</b></>, "Can't see it? Tap View More or scroll down."],
    [<>Tap <b>Add</b></>, 'If you see Open as Web App, leave it on.'],
  ],
  android: [
    [<>Open your browser&apos;s <b>menu</b></>, 'Look for three dots or three lines.'],
    [<>Tap <b>Add to Home screen</b></>, 'It may also say Install or Add page to.'],
    [<>Tap <b>Add</b> or <b>Install</b></>, null],
  ],
};

export function HomeSheet({ streak, onAdded, onClose }) {
  return (
    <Sheet boxId="homeBox" id="homeSheet" labelledBy="homeT" closeId="homeClose" onClose={onClose}>
      <AppIcon />
      <h2 id="homeT">Add Shades to your Home Screen</h2>
      <ol className="steps">
        {STEPS[homePhone].map(([step, help], i) => <li key={i}><span>{step}</span>{help && <small>{help}</small>}</li>)}
      </ol>
      {streakTravels && streak > 0 && <p className="mid" id="homeStreak">Your streak comes with you. After that, always play from the icon, because your browser keeps a separate count.</p>}
      <button className="go" id="homeDone" onClick={onAdded}>I&apos;ve added it</button>
    </Sheet>
  );
}
