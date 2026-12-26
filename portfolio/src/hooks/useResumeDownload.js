import { useCallback, useState } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData';

/**
 * Checks whether the configured resume PDF actually exists before downloading.
 * Note: Dev servers and SPA hosts may return 200 OK with text/html for missing files,
 * so we verify the content-type is PDF (or octet-stream) rather than HTML.
 */
export function useResumeDownload(onUnavailable) {
  const [checking, setChecking] = useState(false);

  const handleResumeDownload = useCallback(async () => {
    const url = PERSONAL_INFO.resumePath;
    if (!url) {
      onUnavailable?.();
      return;
    }

    setChecking(true);
    try {
      const response = await fetch(url, { method: 'HEAD', cache: 'no-store' });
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
    } catch {
      onUnavailable?.();
    } finally {
      setChecking(false);
    }
  }, [onUnavailable]);

  return { handleResumeDownload, checking };
}
