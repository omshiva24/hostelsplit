// HostelSplit — © 2026 P Om Shiva. All rights reserved.
// Installable app (PWA): register the service worker and offer an "Install app" button.
import { useEffect, useState } from 'react';

type InstallEvent = Event & { prompt: () => Promise<void> };

let waiting: InstallEvent | null = null;
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((f) => f());

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault(); // we show our own button instead of the browser's banner
  waiting = e as InstallEvent;
  changed();
});
window.addEventListener('appinstalled', () => {
  waiting = null;
  changed();
});

/** Returns a function that shows the install prompt, or null when the browser does not offer one. */
export function useInstall(): (() => Promise<void>) | null {
  const [, rerender] = useState(0);
  useEffect(() => {
    const f = () => rerender((n) => n + 1);
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  }, []);
  if (!waiting) return null;
  return async () => {
    const event = waiting;
    waiting = null;
    changed();
    await event?.prompt();
  };
}

export function registerServiceWorker(): void {
  if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Without the service worker the app still works; it just will not open offline.
    });
  });
}
