/* One portrait that moves from the hero into the About composition with the scroll, and back. */
import { useEffect, useRef } from 'react';
import { clamp, ease, lerp, onFrame } from '../lib/motion.js';
import { Portrait } from './ui.jsx';

export default function PortraitTravel() {
  const ref = useRef(null);
  useEffect(() => {
    let p = null;
    let prev = '';
    return onFrame((dt) => {
      const a = document.getElementById('portrait-home');
      const b = document.getElementById('portrait-about');
      const el = ref.current;
      if (!a || !b || !el) return;
      const sy = window.scrollY;
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const end = Math.max(1, rb.top + sy + rb.height / 2 - window.innerHeight * 0.55);
      const target = clamp(sy / end);
      p = p === null ? target : lerp(p, target, Math.min(1, 0.16 * dt));
      if (Math.abs(p - target) < 0.001) p = target;
      const k = ease(p);
      const w = lerp(ra.width, rb.width, k);
      const x = lerp(ra.left, rb.left, k);
      const y = lerp(ra.top + sy, rb.top + sy, k);
      const next = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${(Math.sin(k * Math.PI) * 4).toFixed(2)}deg)`;
      if (next + w === prev) return;
      prev = next + w;
      el.style.width = `${w}px`;
      el.style.transform = next;
      el.style.visibility = 'visible';
    });
  }, []);
  return (
    <div ref={ref} className="traveller">
      <div className="bob"><Portrait label="< developer />" /></div>
    </div>
  );
}
