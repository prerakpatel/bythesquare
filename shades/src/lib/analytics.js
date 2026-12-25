// Anonymous, cookie-free analytics via Umami Cloud, exactly as in MELD. Inert until
// VITE_UMAMI_WEBSITE_ID is set in Vercel. Practice games are never tracked.
const WEBSITE_ID = import.meta.env.VITE_UMAMI_WEBSITE_ID;

export function initAnalytics() {
  if (!WEBSITE_ID || import.meta.env.DEV || import.meta.env.MODE === 'page') return;
  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://cloud.umami.is/script.js';
  script.dataset.websiteId = WEBSITE_ID;
  document.head.appendChild(script);
}
export function track(event, data) {
  try { window.umami?.track(event, data); } catch { /* never in the way of the game */ }
}
