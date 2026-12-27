let youtubeApiPromise = null;

export function loadYouTubeIframeApi() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }
  if (youtubeApiPromise) {
    return youtubeApiPromise;
  }

  youtubeApiPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById('tansen-yt-iframe-api');
    const prevCallback = window.onYouTubeIframeAPIReady;

    const timeout = setTimeout(() => {
      youtubeApiPromise = null;
      reject(new Error('YouTube IFrame API timed out while loading.'));
    }, 12000);

    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      if (typeof prevCallback === 'function') prevCallback();
      if (window.YT && typeof window.YT.Player === 'function') {
        resolve(window.YT);
      } else {
        youtubeApiPromise = null;
        reject(new Error('YouTube IFrame API initialized without Player constructor.'));
      }
    };

    const handleError = () => {
      clearTimeout(timeout);
      youtubeApiPromise = null;
      const node = document.getElementById('tansen-yt-iframe-api');
      if (node) node.remove();
      reject(new Error('Could not load YouTube IFrame Player API. Check network or ad-blocker settings.'));
    };

    if (existing) {
      existing.addEventListener('error', handleError, { once: true });
    } else {
      const script = document.createElement('script');
      script.id = 'tansen-yt-iframe-api';
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = handleError;
      document.head.appendChild(script);
    }
  });

  return youtubeApiPromise;
}
