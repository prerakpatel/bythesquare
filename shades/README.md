# Shades

A daily word game from By The Square. You get five words, shuffled, and drag them into order from one
end of a scale to the other: *recent, dated, antique, ancient, prehistoric*. A new board comes at
midnight, the same for everyone.

**Read this first if you are a new session.** It is the full handover.

- **Branch:** start from `main` in `prerakpatel/bythesquare`, and make changes through a pull request to `main`. The old
  `shades` branch is retired.
- **Folder:** `shades/`. The whole game is in here. Work only in this folder.
- **MELD is live and shares this repo.** It has its own folder, `meld/`, and its own Vercel project. Don't move, edit
  or delete anything outside `shades/`.
- **Merging to `main` puts Shades live.** Don't merge until Prerak asks.
- Prerak looks after the design and checks things on an iPhone, without running any code. Send something
  to open, not commands to run. Keep replies short and in plain words.

## Where things stand (December 25, 2026)

The game works from start to finish. It was tested in a WebKit browser (the engine Safari uses) at phone, small
phone and foldable sizes, in light and dark, and over many days with a moved clock. It has **not** been
tried on a real phone or in Chrome.

There are 948 daily boards: 908 on the calendar, through June 18, 2029, and the last 40 kept back for
"Play another", so practice never gives away a coming day. After that the calendar starts over. The blind
round has 322 boards of its own.

It is on Vercel, in its own project, with the root directory set to `shades` and the production branch set to `main`.
It builds only when something in `shades/` changes. Its address is `https://shades.bythesquare.app`. The link preview in `index.html` spells
that address out, so change it there too if the address ever changes.

Still to do:

1. **A try on real phones**: dragging, the share sheet, adding it to the home screen.

Later ideas, not work to start now:

- A sign-in by emailed link, so a streak follows the player to a new phone. Prerak wants the web
  version finished first.
- Other languages, like Spanish, French or German. Each would need its own boards, written and checked in
  that language: translated ones won't hold, because words shade differently. The boards already sit apart
  from the code in `boards/`.
- Prerak has another streak feature in mind and hasn't described it. Ask; don't guess.

## How the game works

- Five words, one right order. Some boards have one close pair that counts either way round.
- **Three tries.** Each check says how many are right, not which. On the last try the right ones
  lock in place. Checking the same order twice doesn't use a try.
- **Place one word for me** puts one word where it belongs and locks it. It uses a try each time, and the last
  try is always kept for the player's own check.
- **Right first time, with no help,** opens one choice:
  - **Blind round:** a different, easier board, one word at a time. Words stay where they're put, with
    two swaps at the end: drag a word onto another, or tap the two. Swaps are final, so a drop that isn't clearly on
    another word puts it back. A padlock means a word can't move, a handle means it can; once
    both swaps are used, all five lock with a small pop and Finish turns solid. Winning adds 1 to the streak. Losing costs nothing.
  - **Save a life:** four tries tomorrow instead of three.
- **Play another** is practice. It never touches the streak or the ring. A perfect practice board offers a blind
  round for fun, but not Save a life, because nothing carries over to tomorrow.
- **The ring:** every day played hangs a paint chip, seven to a ring. Lost days stay on it. A skipped
  day starts a new ring.
- Everything is saved in the player's own browser. There are no accounts.
- **The Home Screen card** floats over the title after a finished daily board, once any reward is chosen. Closing it, or
  tapping "I've added it", puts it away for good. It never shows in the Home Screen version, on a computer, or inside
  apps like Instagram. "Start today over" in the creator tools brings it back.
  - An iPhone's Home Screen version starts with empty storage, but since iOS 17.2 it gets one copy of the site's cookies.
    So in iPhone browsers a small copy of the streak, the ring and today's board waits in the cookie `shades_carry_v1`,
    and the Home Screen version unpacks it the first time it opens, only if it has nothing saved. The cookie goes along with
    requests to the game's own address; nothing there reads or stores it.
  - After that the two keep separate counts, and the card says so.
  - On an iPhone older than 17.2 only players on their first board see the card.
  - Android shares one storage between both, so nothing needs to move.

## Design decisions Prerak has settled

Please don't reopen these unless Prerak does.

- **Difficulty:** daily boards are medium to hard. People should win often enough to come back. The
  easy ones belong in the blind round. Not three boards a day: it burns through boards.
- **Keep it light.** The first popup is short and shaped like MELD's, with the same credits. The
  words in it sort themselves, to show the idea.
- **Its own look, not MELD's.** The share is a rounded laminate paint chip, slightly crooked, with a small corner hole. No
  medals: they looked cheap. Tries are "coats" of paint.
- **Missed words** are covered in crisscross mesh in a mauve gray, never yellowish, with a small
  "Missed" pill. The pills line up, and the hole may clip the top one.
- **The ring** is a silver beaded chain.
- **Color:** plum shades from light to deep. In light mode every background is off-white with a touch of
  mauve: no cream, no dirty yellow, nothing dull or dark. The lightest shade has a fine edge so it doesn't
  vanish into the background, and its letters are heavy enough to read.
- **Light and dark** follow the phone's setting.
- **Winning and losing** each have a moment of their own. A win ticks every word, sweeps a shine and
  throws paint flecks. A loss shows what was right and wrong, then walks the missed words home before
  the screen changes.
- **The saved life** is MELD's flame.
- **Wide screens:** an open foldable shows two pages side by side.
- **Finished words are never squashed.** Each keeps clear space above and below its text (`--pad` in `index.css`). When a
  screen is too short, the page scrolls. **Once the words fuse, they never move or resize again**, whatever is tapped:
  every ending shares one space below them, sized to the reward cards (`Result.jsx`). Check every ending at about 390 by 664 and
  402 by 718, the room Safari leaves with its bars showing.

## Run it

```bash
cd shades
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the game on this computer |
| `npm run build` | Builds the site into `dist/` |
| `npm run build:page` | Builds one file, `dist-page/shades.html`, for a private preview page |
| `npm run lint` | Checks the code |
| `npm run boards:check` | Checks the board files, then every board as the game shows it |
| `npm run boards:cold` | Makes the sheets for a cold reading of new or changed boards |
| `npm run boards:pack` | Checks the files, packs them, checks the game |

It is React and Vite like MELD, but with plain CSS instead of Tailwind, because the five shades drive
nearly every style. Like MELD, the site asks its own server for the date (`api/today.js`), so changing a phone's clock
doesn't open tomorrow's board.

**Creator tools** (jump to a board, see a full ring, try a blind round, start today over) are at the
bottom of How to play. They always show with `npm run dev`. On the real site, tap the Shades name seven times.

**MELD's build ignores this folder.** Tailwind only reads files inside `meld/` now. On December 25, 2026, MELD's build came out
identical with and without `shades/` beside it.

## Boards

Two text files, one board per line, both easy to read and edit:

- `boards/daily.txt`: line 1 is December 24, 2026, line 2 is December 25, and so on. **Never reorder
  or remove a line whose day has passed or is close**, or players see a board change.
- `boards/blind.txt`: the blind round, drawn at random without repeats. Add new ones at the end.

```
M|Age|Newest|Oldest|-|recent=from not long ago|dated=a little out of fashion|...
```

That is: level (`M` medium, `H` hard, `B` blind), theme, the two ends, the close pair, then the five
words in the right order with a short meaning each. The close pair is the place of its first word,
counting from 0, or `-` for none.

- `boards/checked.txt`: a fingerprint of every board that passed the checks below. Change one letter of
  a board and it no longer counts as checked, so the game won't build until it is. Don't add to it by hand.

`npm run boards:pack` writes `src/data/boards.data.js`, with the letters shifted so nobody reads
tomorrow's answer by accident. Don't edit that file by hand.

What makes a board fair:

- The ends say exactly what is being measured, and all five words belong to it.
- Anyone who knows the words would put them in the same order. If two are too close, mark the
  pair or change a word.
- The ends alone must say what is measured, because the theme isn't shown during play.
- Sizes, speeds and dates need gaps that hold for any typical example, and get looked up.
- Medium has one close call. Hard has two or more, or a word people half know. No trick words.

### Adding or changing boards

Nobody checks the boards by hand, so every new or changed one goes through all of this. When in doubt, drop it.

1. **Two cold readings.** `npm run boards:cold` writes `cold/a.txt` and `cold/b.txt`: only the ends and the
   shuffled words, the second one running the other way. Give each sheet to a separate reader (a fresh Claude session
   or a person) who sees nothing else. They write `cold/a.out.txt` and `cold/b.out.txt`, one line per
   board: its number, the five letters in order, then `~AB` for any two neighbors that could be swapped, then `?`
   and a reason if the board is unclear.
2. **Every meaning.** Read each one against its word and its place on the scale: right word, true, no swaps.
   Look up any fact or number. Do this before step 3, because a changed meaning needs a new check.
3. **Score it.** `npm run boards:cold -- score` passes a board only when both readers got the listed order (or its one
   allowed swap), marked no other close pair and had no doubt. It adds the ones that pass to `boards/checked.txt`
   and says why the rest failed.
4. **Pack it.** `npm run boards:pack` checks the files, packs them, then checks the game itself.

What the scripts check, on every `npm run build` too:

- `scripts/check_boards.mjs`, the files: five different words, five different meanings, lengths, odd characters,
  repeated boards, and that each board is letter for letter the one that was checked. Two words swapped between
  boards fail here.
- `scripts/check_game.mjs`, the finished game: every date and every blind board, loaded through the game's own
  code and compared with the approved list. Of all 120 possible orders, only the listed one may win, plus the one
  allowed swap. The answer shown after a loss must be right, and no word may start in its place.

How the first set was made: 1,752 boards were written and 504 dropped. 202 repeated another board, 180 had ends that
didn't make the scale clear, 63 had more than one pair too close to call, 26 came out in another order, and
33 had a wrong meaning, a word that didn't belong or a fact that didn't hold. Each of the rest was then played on
screen in a browser: won, lost, and with the close pair both ways round.

What this can't prove: some orders are a matter of taste, and the readers were all Claude, so they can share a
blind spot. When a player disputes a board, look at it with an open mind, and drop or fix it if they have a point.

## Where things are

```
api/today.js            today's date from the server
boards/                 the board files, and the list of checked ones
scripts/                the board checks, packing, and the one-file page
src/App.jsx             the game: dealing, checking, winning, losing, the blind round
src/components/         what's on screen
src/lib/rules.js        what counts as right
src/lib/boards.js       which board goes with which day
src/lib/clock.js        the day, and the countdown to midnight
src/lib/storage.js      what's saved: games, streak, saved life
src/lib/home.js         the Home Screen card: who sees it, and carrying the streak
src/lib/ring.js         the ring of chips
src/lib/shareCard.js    the share picture and text
src/lib/drawChip.js     draws one paint chip
src/lib/flecks.js       paint flecks after a win
src/lib/settle.js       a word settling into its space in the blind round
src/lib/analytics.js    Umami, off until it has a site id
src/index.css           all the styles, with the colors at the top
```

Saved data uses the keys `shades_games_v2`, `shades_stats_v1` and `shades_howto_seen_v4`, plus `shades_home_v1` for the Home Screen card. Changing
their shape would lose people's streaks.
