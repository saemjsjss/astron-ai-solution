import { useEffect, useRef, useState } from 'react';

// Clock for the animated demos. Plays once it is first seen (unless the visitor asked for less motion),
// or at once when `autoStart` is true because the visitor clicked to watch it.
export const useDemoPlayer = (total, { autoStart = false, loop = false } = {}) => {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(autoStart);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (autoStart) return undefined;
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (still || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPlaying(true);
        io.disconnect();
      },
      { threshold: 0.4 }
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [autoStart]);

  useEffect(() => {
    if (!playing) return undefined;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.max(0, (now - last) / 1000);
      last = now;
      setElapsed((p) => (p + dt < total ? p + dt : loop ? 0 : total));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, total, loop]);

  const ended = !loop && elapsed >= total;
  useEffect(() => {
    if (ended) setPlaying(false);
  }, [ended]);

  const toggle = () => {
    if (ended) {
      setElapsed(0);
      setPlaying(true);
    } else setPlaying((p) => !p);
  };

  return { ref, playing, elapsed, setElapsed, ended, toggle };
};
