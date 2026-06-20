import { useEffect, useState } from "react";

export function useTypewriter(phrases, typingSpeed = 70, pauseMs = 1800) {
  const [display, setDisplay] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIndex];

    if (!deleting && charIndex <= current.length) {
      const timeout = setTimeout(() => {
        setDisplay(current.slice(0, charIndex));
        setCharIndex((c) => c + 1);
      }, typingSpeed);
      return () => clearTimeout(timeout);
    }

    if (!deleting && charIndex > current.length) {
      const timeout = setTimeout(() => setDeleting(true), pauseMs);
      return () => clearTimeout(timeout);
    }

    if (deleting && charIndex >= 0) {
      const timeout = setTimeout(() => {
        setDisplay(current.slice(0, charIndex));
        setCharIndex((c) => c - 1);
      }, typingSpeed / 2);
      return () => clearTimeout(timeout);
    }

    if (deleting && charIndex < 0) {
      setDeleting(false);
      setPhraseIndex((i) => (i + 1) % phrases.length);
      setCharIndex(0);
    }
  }, [phrases, phraseIndex, charIndex, deleting, typingSpeed, pauseMs]);

  return display;
}

export function useInView(threshold = 0.15) {
  const [ref, setRef] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(ref);
    return () => observer.disconnect();
  }, [ref, threshold]);

  return [setRef, visible];
}
