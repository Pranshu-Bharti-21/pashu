/* Desktop cursor (dot, trailing ring, light) plus click or tap feedback everywhere. */
import { useEffect, useRef } from 'react';
import { lerp, onFrame, pointer, useMedia } from '../lib/motion.js';

export default function Cursor({ reduced }) {
  const fine = useMedia('(hover: hover) and (pointer: fine)');
  const enabled = fine && !reduced;
  const dot = useRef(null);
  const ring = useRef(null);
  const light = useRef(null);

  useEffect(() => {
    const tap = (e) => {
      if (reduced) return;
      const s = document.createElement('span');
      s.className = 'tap';
      s.style.left = `${e.clientX}px`;
      s.style.top = `${e.clientY}px`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 600);
    };
    window.addEventListener('click', tap);
    return () => window.removeEventListener('click', tap);
  }, [reduced]);

  useEffect(() => {
    if (!enabled) return undefined;
    const html = document.documentElement;
    html.classList.add('has-cursor');
    let x = -100;
    let y = -100;
    const over = (e) => {
      const t = e.target;
      ring.current.dataset.state = t.closest('.preview,.thumb') ? 'view' : t.closest('a,button') ? 'link' : t.closest('.tilt') ? 'card' : '';
    };
    window.addEventListener('pointerover', over);
    const off = onFrame((dt) => {
      const show = pointer.active ? 1 : 0;
      x = lerp(x, pointer.x, Math.min(1, 0.22 * dt));
      y = lerp(y, pointer.y, Math.min(1, 0.22 * dt));
      dot.current.style.transform = `translate3d(${pointer.x}px,${pointer.y}px,0)`;
      ring.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      light.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      dot.current.style.opacity = ring.current.style.opacity = light.current.style.opacity = show;
    });
    return () => { off(); window.removeEventListener('pointerover', over); html.classList.remove('has-cursor'); };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <div aria-hidden="true">
      <div ref={light} className="cursor-light" />
      <div ref={ring} className="cursor-ring"><span>View</span></div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
