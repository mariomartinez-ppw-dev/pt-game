/**
 * Service worker registration.
 *
 * - First install: precaching happens during the worker's `install` phase,
 *   so reaching `activated` means every essential file is cached. Only then
 *   is `onOfflineReady` called.
 * - Updates: a new worker downloads in the background and waits. It is only
 *   activated when the page is hidden, so the app never reloads while in use.
 *   If the download fails, the previous version keeps working.
 */
export function registerServiceWorker(onOfflineReady: () => void): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;

  const firstInstall = !navigator.serviceWorker.controller;
  const base = import.meta.env.BASE_URL;

  window.addEventListener('load', async () => {
    let registration: ServiceWorkerRegistration;
    try {
      registration = await navigator.serviceWorker.register(`${base}sw.js`, { scope: base });
    } catch {
      return; // Without a worker the app still works online.
    }

    const track = (worker: ServiceWorker | null): void => {
      if (!worker) return;
      const check = (): void => {
        if (firstInstall && worker.state === 'activated') onOfflineReady();
        if (!firstInstall && worker.state === 'installed') applyWhenHidden(worker);
      };
      worker.addEventListener('statechange', check);
      check();
    };

    if (registration.waiting && !firstInstall) applyWhenHidden(registration.waiting);
    track(registration.installing);
    registration.addEventListener('updatefound', () => track(registration.installing));

    // Look for updates whenever the app comes back to the foreground.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') registration.update().catch(() => {});
    });
  });
}

function applyWhenHidden(worker: ServiceWorker): void {
  const apply = (): void => {
    if (document.visibilityState !== 'hidden') return;
    document.removeEventListener('visibilitychange', apply);
    navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
    worker.postMessage({ type: 'SKIP_WAITING' });
  };
  document.addEventListener('visibilitychange', apply);
  apply();
}
