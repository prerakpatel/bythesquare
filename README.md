# By The Square

Small daily games from **By The Square**, created by **Prerak Patel**. Each game lives in its own folder and is self-contained: its own code, dependencies, README and Vercel project.

| Folder | Game | Live at |
|---|---|---|
| [`meld/`](meld/) | MELD, a daily word game | [meld.bythesquare.app](https://meld.bythesquare.app) |
| [`shades/`](shades/) | Shades, a daily word game | [shades.bythesquare.app](https://shades.bythesquare.app) |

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

A push builds only the games whose folder changed. The `ignoreCommand` in each game's `vercel.json` compares the game's folder with its last successful deployment on that branch, and Vercel shows the other games as canceled. On a new branch's first push it looks at the latest commit only, so if a preview you expected was skipped, redeploy it in Vercel with **Use project's Ignore Build Step** unchecked.

To add a game, give it a new folder here with a copy of that `vercel.json`, and a new Vercel project with that folder as its Root Directory. Keep each game's code inside its own folder.
