import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { BlindStrip, Hand } from './components/BlindRound';
import Header from './components/Header';
import { HomeInvite, HomeSheet } from './components/HomeInvite';
import HowToPlay from './components/HowToPlay';
import Result from './components/Result';
import RingSheet from './components/RingSheet';
import ShareSheet from './components/ShareSheet';
import StatusBar from './components/StatusBar';
import WordStrip from './components/WordStrip';
import { track } from './lib/analytics';
import { blindBoard, boardFor, dayLabel, drawBlind, nextPractice } from './lib/boards';
import { dateKey, dayNo, getVerifiedDate, nextIn, today } from './lib/clock';
import { fontsIn } from './lib/drawChip';
import { flecks, isStill } from './lib/flecks';
import { askToAdd, leaveCopy, mayInvite } from './lib/home';
import { IS_PAGE, latest } from './lib/page';
import { ring, sampleRing } from './lib/ring';
import { accepts, blindOrder, flawless, jumble, lastMarks, mark, moveWord, openPlaces, solve, SWAPS, swapsLeft, TRIES } from './lib/rules';
import { settleInto } from './lib/settle';
import { outcome, sharePicture, shareText } from './lib/shareCard';
import { alive, answerHome, bumpStreak, hasAnsweredHome, hasLifeToday, hasSeenHowTo, liveStreak, loadGame, loadStats, markHowToSeen, memory, recordResult, resetDay, saveGame, saveLife } from './lib/storage';

// A game that hasn't been touched. A life saved yesterday gives today one extra try.
function freshGame(day, practice = false) {
  const max = TRIES + (!practice && hasLifeToday() ? 1 : 0);
  return { v: 2, day, practice, max, order: jumble(boardFor(day, practice), day), lock: [], tries: max, log: [], tried: [], over: false, won: false, bonus: null };
}
const freshRound = (n, day, practice) => ({ kind: 'blind', n, day, practice, seq: blindOrder(n), slots: [null, null, null, null, null], i: 0, swaps: 0, over: false, won: false, right: 0 });
const openingLine = (g) => (g.over ? '' : g.max > TRIES && !g.log.length ? 'You saved a life, so you have 4 tries.' : 'Drag the words into order, or tap two to swap.');
// What to say while there are swaps to use. The first line is the headline, the second says how, and that it's optional.
const swapLine = (left) => `${left === SWAPS ? 'You get two swaps. Make them count.' : 'One swap left.'}\nDrag a word onto another, or finish as is.`;
const cap = (w) => w[0].toUpperCase() + w.slice(1);
const pairNote = (b) => (b.either === undefined ? '' : `${cap(b.words[b.either][0])} and ${b.words[b.either + 1][0]} count either way.`);
const swap = (list, a, b) => { const next = [...list]; [next[a], next[b]] = [next[b], next[a]]; return next; };
const count = (marks) => marks.filter(Boolean).length;

export default function App({ resume = {} }) {
  const [ready, setReady] = useState(undefined);      // undefined: checking the date. null: couldn't.
  useEffect(() => { let on = true; getVerifiedDate().then((d) => { if (on) setReady(d); }); return () => { on = false; }; }, []);
  if (ready === undefined) return null;
  if (ready === null) {
    return (
      <main className="app wait">
        <p>Couldn&apos;t load today&apos;s board. Check your connection, then try again.</p>
        <button className="go" onClick={() => { setReady(undefined); getVerifiedDate().then(setReady); }}>Try again</button>
      </main>
    );
  }
  return <Game resume={resume} />;
}

function Game({ resume }) {
  const [game, setGame] = useState(() => (resume.g?.v === 2 && resume.g.practice ? resume.g : loadGame(dayNo()) ?? freshGame(dayNo())));
  const [round, setRound] = useState(() => resume.bl ?? (game.bonus?.kind === 'blind' && !game.practice ? game.bonus : null)); // the blind round, when one is on screen
  const [deal, setDeal] = useState(0);                // a new number for each new board
  const [stage, setStage] = useState(null);           // the moment between the last check and the result
  const [fused, setFused] = useState(false);         // the words closed up just now, not on an earlier visit
  const [sel, setSel] = useState(null);
  const [flash, setFlash] = useState({});
  const [hover, setHover] = useState(null);
  const [msg, setMsg] = useState(() => (round ? roundLine(round) : openingLine(game)));
  const [live, setLive] = useState('');
  const [streak, setStreak] = useState(() => ({ n: liveStreak(), grew: false }));
  const [open, setOpen] = useState(() => (hasSeenHowTo() ? null : { sheet: 'help', first: true }));
  const [creator, setCreator] = useState(import.meta.env.DEV || IS_PAGE);
  const [answered, setAnswered] = useState(hasAnsweredHome); // the Home Screen invitation
  const [, tick] = useState(0);
  const strip = useRef(null);
  const timer = useRef(0);
  const flashTimer = useRef(0);

  const board = round ? blindBoard(round.n) : boardFor(game.day, game.practice);
  const over = !stage && (round ? round.over : game.over);
  const won = round ? round.won : game.won;

  useEffect(() => { latest.snapshot = () => ({ g: game, bl: round, mem: memory.get() }); }, [game, round]);
  useEffect(leaveCopy, [game, round]);
  useEffect(() => () => { clearTimeout(timer.current); clearTimeout(flashTimer.current); }, []);

  const say = (t) => { setMsg(t); setLive(t); };
  const keep = (g) => { setGame(g); if (!g.practice) saveGame(g); };
  const keepRound = (r) => { setRound(r); if (!r.practice) keep({ ...game, bonus: r }); };
  const settleStreak = () => { const n = liveStreak(); setStreak((s) => ({ n, grew: n > s.n })); };
  const blink = (map) => { setFlash(map); clearTimeout(flashTimer.current); flashTimer.current = setTimeout(() => setFlash({}), 450); };

  // ---- dealing
  const clear = () => { clearTimeout(timer.current); setStage(null); setFused(false); setSel(null); setHover(null); setFlash({}); setDeal((n) => n + 1); };
  const openGame = (g) => { clear(); setGame(g); setRound(null); settleStreak(); say(openingLine(g)); };
  const openDay = (day) => openGame(loadGame(day) ?? freshGame(day));
  const openPractice = (day) => openGame(freshGame(day, true));
  const openRound = (r, base = game) => { clear(); setGame(base); setRound(r); settleStreak(); say(roundLine(r)); };
  const openToday = () => { const g = loadGame(dayNo()) ?? freshGame(dayNo()); if (g.bonus?.kind === 'blind') openRound(g.bonus, g); else openGame(g); };

  function roundLine(r) {
    if (r.over) return '';
    if (r.i === 0) return 'Tap a space for this word. It locks there, but you get two swaps at the end.';
    if (r.i < 5) return `“${blindBoard(r.n).words[r.seq[r.i - 1]][0]}” is locked. Now place this word.`;
    return swapsLeft(r) ? swapLine(swapsLeft(r)) : 'Locked in. Finish to see how you did.';
  }

  // A new day while the page stayed open deals the new board. Otherwise the countdown refreshes.
  const wake = useEffectEvent(async (looked) => {
    if (document.hidden || stage) return;
    if (looked || dateKey(new Date()) !== dateKey(today())) await getVerifiedDate();
    const stale = game.day !== dayNo();
    if (stale && (round ? round.over && !round.practice : !game.practice)) openDay(dayNo());
    else tick((n) => n + 1);
  });
  useEffect(() => {
    const look = () => wake(true);
    const t = setInterval(() => wake(false), 30000);
    document.addEventListener('visibilitychange', look);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', look); };
  }, []);

  // ---- the moment a board ends
  function celebrate(order, big) {
    if (isStill()) return settle();
    say('');
    setStage({ win: true, order });
    timer.current = setTimeout(() => { settle(); flecks(strip.current, big ? 44 : 16); }, 1050);
    return undefined;
  }
  // Out of tries, one beat at a time: show what was right and wrong, let it land,
  // walk the missed words to their places, and only then change the screen.
  function lose(order, ok) {
    if (isStill()) return settle();
    setStage({ lose: true, order, ok });
    const n = count(ok);
    say(n ? `Not this time. ${n} of 5 right.` : 'Not this time.');
    timer.current = setTimeout(() => {
      setStage({ lose: true, order, ok, glide: true });
      timer.current = setTimeout(settle, 1050);
    }, 1500);
    return undefined;
  }
  function settle() { setStage(null); setFused(true); settleStreak(); setMsg(''); }

  // ---- the daily board
  function finish(g, isWon, ok) {
    const was = g.order;
    const next = { ...g, order: isWon ? was : solve(board, was, ok), over: true, won: isWon };
    if (!g.practice) {
      recordResult(isWon);
      track('game_finished', { result: isWon ? 'won' : 'lost', day: g.day, tries: next.log.length });
    }
    setSel(null);
    keep(next);
    if (isWon) celebrate(was, flawless(next)); else lose(was, ok);
  }
  function check() {
    if (game.over || stage) return;
    setSel(null);
    const key = game.order.join('');
    if (game.tried.includes(key)) { say('You already checked this order. No try used.'); return; }
    const ok = mark(board, game.order);
    const g = { ...game, tried: [...game.tried, key], log: [...game.log, ok.map(Number)] };
    if (ok.every(Boolean)) { finish(g, true); return; }
    g.tries--;
    if (!g.tries) { finish(g, false, ok); return; }
    const n = count(ok);
    const last = g.tries === 1;
    if (last) g.lock = [0, 1, 2, 3, 4].filter((p) => ok[p]);
    keep(g);
    blink(Object.fromEntries(g.order.map((k, p) => [k, g.lock.includes(p) ? (game.lock.includes(p) ? '' : 'yes') : 'no'])));
    const left = last ? 'Last try.' : `${g.tries} tries left.`;
    say(!n ? `None in the right place yet. ${left}`
      : last ? `${n} of 5 in the right place, now locked. ${left}` : `${n} of 5 in the right place. ${left}`);
  }
  // As often as they like, a try each time. The last try is always kept for the player's own check.
  function hint() {
    if (game.over || stage || game.tries < 2) return;
    const answer = solve(board, game.order, [0, 1, 2, 3, 4].map((p) => game.lock.includes(p)));
    const free = openPlaces(game.lock);
    const p = free.find((q) => !accepts(board, game.order[q], q)) ?? free[0];
    const g = { ...game, order: swap(game.order, p, game.order.indexOf(answer[p])), lock: [...game.lock, p], tries: game.tries - 1, log: [...game.log, 'h'] };
    setSel(null);
    if (mark(board, g.order).every(Boolean) && openPlaces(g.lock).length < 2) { finish({ ...g, lock: [0, 1, 2, 3, 4] }, true); return; }
    keep(g);
    blink({ [answer[p]]: 'yes' });
    say(`“${board.words[answer[p]][0]}” is in place.${g.tries === 1 ? ' Last try.' : ''}`);
  }
  function onOrder(order, done, word) {
    setSel(null);
    if (!done) { setGame((g) => ({ ...g, order })); return; }
    keep({ ...game, order });
    setLive(`${board.words[word][0]}, place ${order.indexOf(word) + 1} of 5`);
  }
  function tapWord(k) {
    const p = game.order.indexOf(k);
    const word = board.words[k][0];
    if (stage) return;
    if (game.lock.includes(p)) { say(`“${word}” is already in place.`); return; }
    if (sel === null) { setSel(k); say(`Now tap a word to swap with “${word}”.`); return; }
    if (sel !== k) keep({ ...game, order: swap(game.order, p, game.order.indexOf(sel)) });
    setSel(null);
    say('');
  }
  function keyWord(k, d) {
    const free = openPlaces(game.lock);
    const at = free.indexOf(game.order.indexOf(k));
    const to = free[at + d];
    if (stage || at < 0 || to === undefined) return;
    setSel(null);
    keep({ ...game, order: moveWord(game.order, game.lock, k, to) });
    setLive(`${board.words[k][0]}, place ${to + 1} of 5`);
  }

  // ---- the two rewards for a perfect board
  function startBlind() {
    const r = freshRound(drawBlind(board.theme), game.day, game.practice);
    if (!game.practice) { const g = { ...game, bonus: r }; keep(g); openRound(r, g); } else openRound(r);
  }
  function takeLife() {
    if (game.bonus || game.practice || !flawless(game)) return;
    saveLife();
    keep({ ...game, bonus: { kind: 'life' } });
  }

  // ---- the blind round
  function place(p) {
    if (stage || round.slots[p] !== null || round.i > 4) return;
    const slots = [...round.slots];
    slots[p] = round.seq[round.i];
    const r = { ...round, slots, i: round.i + 1 };
    settleInto(strip.current, p, document.getElementById('hand'), () => { keepRound(r); say(roundLine(r)); });
  }
  function tapPlace(p) {
    if (round.over || stage) return;
    if (round.slots[p] === null) { place(p); return; }
    if (round.i < 5 || !swapsLeft(round)) { stuck(p); return; }
    if (sel === null) { setSel(p); say('Now tap the word to swap it with.'); return; }
    if (sel === p) { setSel(null); say(roundLine(round)); return; }
    swapPlaces(p, sel);
    blink({ [p]: 'land', [sel]: 'land' });
  }
  // A placed word that can't move says why, instead of doing nothing.
  function stuck(p) {
    if (round.over || stage) return;
    blink({ [p]: 'no' });
    say(round.i < 5 ? 'Words stay put for now. You get two swaps at the end.' : 'Both swaps are used. Finish to see how you did.');
  }
  function swapPlaces(a, b) {
    if (round.over || stage || round.i < 5 || !swapsLeft(round)) return;
    const r = { ...round, slots: swap(round.slots, a, b), swaps: SWAPS - swapsLeft(round) + 1 };
    setSel(null);
    keepRound(r);
    say(roundLine(r));
  }
  function finishBlind() {
    if (round.over || stage || round.i < 5) return;
    const was = round.slots;
    const marks = mark(board, was);
    const right = count(marks);
    const isWon = right === 5;
    setSel(null);
    if (isWon && !round.practice) bumpStreak();
    if (!round.practice) track('blind_finished', { result: isWon ? 'won' : 'lost', day: round.day });
    keepRound({ ...round, marks, right, won: isWon, over: true, slots: isWon ? was : solve(board, was, marks) });
    if (isWon) celebrate(was, true); else lose(was, marks);
  }

  // ---- what the result says
  function result() {
    const real = round ? !round.practice : !game.practice;
    const link = { again: ['blindAgain', 'See blind round'], today: ['today', "See today's board"], ring: ['ringLink', 'See your ring'], more: ['another', 'Play another'], back: ['back', 'Back to today'] };
    if (round) {
      return {
        top: round.won, title: round.won ? 'You did it blind!' : 'Not this time',
        text: round.won ? (real ? '+1 to your streak.' : pairNote(board)) : `You got ${round.right} of 5 right.${real ? ' Your streak is safe.' : ''}`,
        links: real ? [link.today] : [link.more, link.back],
      };
    }
    const links = [game.bonus?.over && link.again, real && link.ring];
    if (flawless(game) && !game.bonus) return { top: true, pick: true, title: 'Perfect!', ...(real ? { text: 'Pick your reward', links: [] } : { practice: true, text: "Practice, so rewards don't count", links: [link.more, link.back] }) };
    if (game.bonus?.kind === 'life') {
      return { life: true, title: 'Life saved', text: 'You start tomorrow with 4 tries.', links: links.filter(Boolean) };
    }
    links.push(link.more, !real && link.back);
    if (game.won) {
      const perfect = flawless(game);
      return { top: true, title: perfect ? 'Perfect!' : 'Solved!', text: pairNote(board) || [perfect ? '' : `In ${game.log.length} tries.`, real ? nextIn() : ''].filter(Boolean).join(' '), links: links.filter(Boolean) };
    }
    const before = loadStats().prev;
    const gone = real && before && alive(before) && before.currentStreak > 1 && before.currentStreak; // one day isn't a streak yet
    return { title: 'Out of tries', text: `You got ${count(lastMarks(game))} of 5 right.${gone ? ` Your streak of ${gone} ends here.` : real ? ` ${nextIn()}` : ''}`, links: links.filter(Boolean) };
  }
  const r = over ? result() : null;

  // ---- the Home Screen invitation: after a real board, once any reward is chosen
  const invite = over && !r.pick && !(round ?? game).practice && !answered && mayInvite();
  const answer = (how) => { answerHome(); setAnswered(true); setOpen(null); track('home_screen', { how }); };
  const addHome = async () => {
    const added = await askToAdd();
    if (added) answer('added'); else if (added === null) setOpen({ sheet: 'home' });
  };

  // ---- popups
  const close = useCallback(() => setOpen((o) => { if (o?.sheet === 'help') markHowToSeen(); return null; }), []);
  const showRing = async (R) => { await fontsIn(); setOpen({ sheet: 'ring', ring: R }); };
  const showShare = async () => {
    const o = outcome(game, round?.practice ? board : boardFor(game.day, game.practice), round?.practice ? round : null);
    setOpen({ sheet: 'share', canvas: await sharePicture(o), text: shareText(o) });
  };
  const another = () => (round ? openRound(freshRound(drawBlind(board.theme), round.day, true)) : openPractice(nextPractice(game.day)));

  const label = round ? (over ? 'Blind round' : round.i < 5 ? `Word ${round.i + 1} of 5` : 'All placed') : 'Tries left';
  const practice = round ? round.practice : game.practice;
  const tag = practice ? 'Practice' : `#${dayLabel(game.day)}`;
  const cls = ['app', over && 'done', over && !won && 'lost', stage?.lose && 'ending', over && fused && 'fusing', invite && 'inviting'].filter(Boolean).join(' ');
  return (
    <>
      <main className={cls} id="app" inert={!!open}>
        <Header
          tag={tag} rest={round ? 'Blind round' : practice ? board.theme : today().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
          onHelp={() => setOpen({ sheet: 'help' })} onSecret={() => setCreator((c) => !c)}
        >
          {invite && <HomeInvite onOpen={addHome} onDismiss={() => answer('dismissed')} />}
        </Header>
        <StatusBar label={label} tries={round ? undefined : game.tries} max={round ? undefined : game.max} streak={streak.n} grew={streak.grew} onRing={() => showRing(ring())} />
        <section className="card" id="card" aria-label={round ? 'Blind round' : practice ? 'Practice words' : "Today's words"}>
          <p className="end" id="from">{board.from}</p>
          {round
            ? <BlindStrip key={`b${deal}`} stripRef={strip} board={board} round={round} over={over} stage={stage} sel={sel} flash={flash} hover={hover} onTap={tapPlace} onSwap={swapPlaces} onStuck={stuck} />
            : <WordStrip key={`d${deal}`} stripRef={strip} board={board} game={game} over={over} stage={stage} sel={sel} flash={flash} onOrder={onOrder} onTap={tapWord} onKey={keyWord} />}
          <p className="end" id="to">{board.to}</p>
        </section>
        {over ? (
          <Result
            r={r} onBlind={startBlind} onLife={takeLife} onShare={showShare}
            on={{ blindAgain: () => openRound(game.bonus), today: () => openGame(game), ringLink: () => showRing(ring()), another, back: openToday }}
          />
        ) : round ? (
          <div className="foot" id="blind">
            {msg.includes('\n')
              ? <p className="msg once" id="msg2" key={msg}><b>{msg.split('\n')[0]}</b><span>{msg.split('\n')[1]}</span></p>
              : <p className="msg" id="msg2">{msg}</p>}
            {round.i < 5
              ? <Hand key={round.i} word={board.words[round.seq[round.i]][0]} round={round} stripRef={strip} onHover={setHover} onPlace={place} onHint={() => say('Tap a space above, or drag this word there.')} />
              : <button className={`go next${swapsLeft(round) ? ' quiet' : ''}`} id="finish" onClick={finishBlind}>Finish</button>}
          </div>
        ) : (
          <div className="foot" id="play">
            <p className="msg" id="msg">{msg}</p>
            <button className="go" id="check" onClick={check}>Check order</button>
            <div className="row"><button className="link hint" id="hint" disabled={game.tries < 2} onClick={hint}>Place one word for me <span>· uses 1 try</span></button></div>
          </div>
        )}
        <p className="sr" id="live" aria-live="polite">{over ? `${r.title}. ${r.text}` : live}</p>
      </main>
      {open?.sheet === 'help' && (
        <HowToPlay
          first={open.first} tools={creator} onClose={close}
          onBoard={(n) => { close(); openPractice(n); }}
          onSample={() => { close(); showRing(sampleRing()); }}
          onBlind={() => { close(); openRound(freshRound(drawBlind(board.theme), 1, true)); }}
          onReset={() => { close(); resetDay(dayNo()); answerHome(false); setAnswered(false); openDay(dayNo()); }}
        />
      )}
      {open?.sheet === 'home' && <HomeSheet streak={streak.n} onAdded={() => answer('added')} onClose={close} />}
      {open?.sheet === 'ring' && <RingSheet ring={open.ring} onClose={close} onShare={(canvas, text) => setOpen({ sheet: 'share', canvas, text, label: 'Share your ring' })} />}
      {open?.sheet === 'share' && <ShareSheet canvas={open.canvas} text={open.text} label={open.label} onClose={close} onSay={setLive} />}
      <div className="fx" id="fx" aria-hidden="true" />
    </>
  );
}
