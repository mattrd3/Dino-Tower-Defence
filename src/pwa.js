(() => {
  let deferredInstall = null;
  const notify = () => window.dispatchEvent(new Event('jo:pwa-change'));
  window.__JO_PWA = {
    get canInstall() { return !!deferredInstall; },
    async install() {
      if (!deferredInstall) return false;
      deferredInstall.prompt();
      const choice = await deferredInstall.userChoice;
      deferredInstall = null;
      notify();
      return choice.outcome === 'accepted';
    }
  };
  window.__JO_PWA.updateReady = false;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstall = event;
    notify();
  });
  window.addEventListener('appinstalled', () => { deferredInstall = null; notify(); });
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  if (['localhost', '127.0.0.1'].includes(location.hostname)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(registration => {
      const announceUpdate = worker => worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) {
          window.__JO_PWA.updateReady = true;
          notify();
        }
      });
      announceUpdate(registration.installing);
      registration.addEventListener('updatefound', () => announceUpdate(registration.installing));
    }).catch(error => {
      console.warn('[offline] service worker unavailable', error?.message || error);
    });
  });
})();
