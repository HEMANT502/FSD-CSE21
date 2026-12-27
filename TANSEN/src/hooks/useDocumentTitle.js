import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    const prev = document.title;
    document.title = title ? `${title} · TANSEN` : 'TANSEN — Feel the Weather. Hear the Mood.';
    return () => {
      document.title = prev;
    };
  }, [title]);
}
