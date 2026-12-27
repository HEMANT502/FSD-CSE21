let soundcloudApiPromise = null;

export function loadSoundCloudWidgetApi() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.SC && typeof window.SC.Widget === 'function') {
    return Promise.resolve(window.SC);
  }
  if (soundcloudApiPromise) {
    return soundcloudApiPromise;
  }

  soundcloudApiPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('tansen-sc-widget-api');

    const timeout = setTimeout(() => {
      soundcloudApiPromise = null;
      reject(new Error('SoundCloud Widget API timed out while loading.'));
    }, 10000);

    const handleLoad = () => {
      clearTimeout(timeout);
      if (window.SC && typeof window.SC.Widget === 'function') {
        resolve(window.SC);
      } else {
        soundcloudApiPromise = null;
        reject(new Error('SoundCloud Widget API loaded without SC.Widget constructor.'));
      }
    };

    const handleError = () => {
      clearTimeout(timeout);
      soundcloudApiPromise = null;
      const node = document.getElementById('tansen-sc-widget-api');
      if (node) node.remove();
      reject(new Error('Could not load SoundCloud Widget API.'));
    };

    if (existing) {
      existing.addEventListener('load', handleLoad, { once: true });
      existing.addEventListener('error', handleError, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = 'tansen-sc-widget-api';
    script.src = 'https://w.soundcloud.com/player/api.js';
    script.async = true;
    script.onload = handleLoad;
    script.onerror = handleError;
    document.head.appendChild(script);
  });

  return soundcloudApiPromise;
}
