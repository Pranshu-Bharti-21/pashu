import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useReducedMotion } from '../lib/motion.js';
import { getSoundState, play, subscribeSound } from '../lib/sound.js';

const lines = [
  [['p', '$ '], ['', 'initializing portfolio...']],
  [['p', '$ '], ['', 'loading development environment...']],
  [['p', '$ '], ['', 'connecting intelligent systems...']],
  [['p', '$ '], ['', 'status: '], ['s', 'ready']],
  [['k', 'from '], ['', 'fastapi '], ['k', 'import '], ['', 'FastAPI']],
  [['k', 'const '], ['', 'stack = ['], ['s', "'Python'"], ['', ', '], ['s', "'React'"], ['', '];']],
  [['k', 'SELECT '], ['', 'name '], ['k', 'FROM '], ['', 'projects;']],
];
const total = lines.reduce((n, l) => n + l.reduce((m, [, t]) => m + t.length, 0), 0);

export default function Terminal() {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const [count, setCount] = useState(0);
  const { enabled, typing } = useSyncExternalStore(subscribeSound, getSoundState);
  const onScreen = useRef(false);
  const heard = useRef(false);
  // Key sounds play for one typing pass each time the terminal comes into view, not on every loop.
  // Entering view, or switching typing sounds on, restarts the pass so it is heard from the start.
  useEffect(() => { heard.current = false; if (enabled && typing && !reduced) setCount(0); }, [enabled, typing, reduced]);
  useEffect(() => {
    if (count === 0) return;
    if (count > total) heard.current = true;
    else if (typing && !reduced && onScreen.current && !heard.current && count % 2) play('key');
  }, [count, typing, reduced]);
  useEffect(() => {
    if (reduced) { setCount(total); return undefined; }
    let timer;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      onScreen.current = e.isIntersecting;
      if (e.isIntersecting && getSoundState().enabled && getSoundState().typing) { heard.current = false; setCount(0); }
      // Types while on screen, holds, then repeats.
      if (e.isIntersecting) timer = setInterval(() => setCount((c) => (c > total + 80 ? 0 : c + 1)), 38);
    });
    io.observe(ref.current);
    return () => { clearInterval(timer); io.disconnect(); };
  }, [reduced]);
  let left = count;
  return (
    <div className="glass shell" ref={ref} aria-hidden="true">
      <div className="bar"><i /><i /><i /><span>decorative animation · nothing is running</span></div>
      <pre>
        {lines.map((line, i) => (
          <code key={i}>
            {line.map(([cls, text], j) => {
              const shown = text.slice(0, Math.max(0, left));
              left -= text.length;
              return <span key={j} className={cls}>{shown}</span>;
            })}
          </code>
        ))}
      </pre>
    </div>
  );
}
