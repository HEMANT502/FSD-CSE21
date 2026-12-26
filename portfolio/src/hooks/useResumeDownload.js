import { useCallback, useEffect, useRef, useState } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';

/**
 * Checks whether the configured resume PDF actually exists before downloading.
 * Uses an AbortController timeout and unmount guard so pending requests never
 * update state after unmount. Also verifies content-type because SPA servers
 * return 200 OK with text/html for missing static files.
 */
export function useResumeDownload(onUnavailable, onNotify) {
  const [checking, setChecking] = useState(false);
  const mountedRef = useRef(true);
  const abortRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
  }, []);

  const handleResumeDownload = useCallback(async () => {
    const url = PERSONAL_INFO.resumePath;
    if (!url) {
      onUnavailable?.();
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    setChecking(true);
    try {
      const response = await fetch(url, {
        method: 'HEAD',
        cache: 'no-store',
        signal: controller.signal,
      });
      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      const isValidPdf =
        response.ok &&
        (contentType.includes('application/pdf') ||
          contentType.includes('application/octet-stream'));

      if (!isValidPdf) {
        onUnavailable?.();
        return;
      }

      const link = document.createElement('a');
      link.href = url;
      link.download = PERSONAL_INFO.resumeFileName || 'resume.pdf';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onNotify?.({ type: 'success', message: 'Resume download started.' });
    } catch {
      if (mountedRef.current) {
        onUnavailable?.();
      }
    } finally {
      window.clearTimeout(timeoutId);
      if (mountedRef.current) {
        setChecking(false);
      }
    }
  }, [onUnavailable, onNotify]);

  return { handleResumeDownload, checking };
}
