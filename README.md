# By The Square

Small daily games from **By The Square**, created by **Prerak Patel**. Each game lives in its own folder and is self-contained: its own code, dependencies, README and Vercel project.

| Folder | Game | Live at |
|---|---|---|
| [`meld/`](meld/) | MELD, a daily word game | [meld.bythesquare.app](https://meld.bythesquare.app) |

## Working on a game

Run everything from the game's own folder:

```
cd meld
npm install
npm run dev
```

## Deploying

Every game deploys from `main`. Each has its own Vercel project connected to this repo, with **Root Directory** (Settings → Build and Deployment) set to the game's folder, for example `meld`.

That setting also decides where Vercel looks for server functions: `meld/api/today.js` is served at `/api/today`. If a build fails with `vite: command not found` (exit 127), check Root Directory first.

To add a game, give it a new folder here and a new Vercel project with that folder as its Root Directory.
