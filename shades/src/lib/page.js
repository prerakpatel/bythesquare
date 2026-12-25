// Only for the private one-file page (`npm run build:page`): keeps a practice game going when the
// page is updated under the player. On the real site none of this runs.
export const IS_PAGE = import.meta.env.MODE === 'page';
export const latest = { snapshot: () => ({}) };

export function whenReady(start) {
  const hot = IS_PAGE ? window.claude?.hot : null;
  if (!hot) return start({});
  hot.snapshot?.(() => latest.snapshot());
  if (hot.ready) hot.ready((d) => start(d ?? {})); else start(hot.data ?? {});
}
