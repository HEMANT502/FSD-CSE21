import { useEffect, useState } from 'react';

/**
 * Cycles through an array of role strings with a typewriter effect.
 * Immediately renders the first phrase and stays static when the user
 * enables reduced motion (including live OS preference toggles).
 */
export function useTypingEffect(words, { typeSpeed = 80, deleteSpeed = 44, pauseMs = 1700 } = {}) {
  const [wordIndex, setWordIndex] = useState(0);
  const [displayed, setDisplayed] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReducedMotion(event.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (!words || words.length === 0) {
      setDisplayed('');
      return undefined;
    }

    if (reducedMotion) {
      setDisplayed(words[0]);
      return undefined;
    }

    const currentWord = words[wordIndex % words.length];
    let timeoutId;

    if (!isDeleting && displayed === currentWord) {
      timeoutId = window.setTimeout(() => setIsDeleting(true), pauseMs);
    } else if (isDeleting && displayed === '') {
      setIsDeleting(false);
      setWordIndex((prev) => (prev + 1) % words.length);
    } else {
      timeoutId = window.setTimeout(
        () => {
          setDisplayed((prev) =>
            isDeleting
              ? currentWord.slice(0, prev.length - 1)
              : currentWord.slice(0, prev.length + 1)
          );
        },
        isDeleting ? deleteSpeed : typeSpeed
      );
    }

    return () => window.clearTimeout(timeoutId);
  }, [words, wordIndex, displayed, isDeleting, reducedMotion, typeSpeed, deleteSpeed, pauseMs]);

  return displayed;
}
