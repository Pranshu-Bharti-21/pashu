import { useEffect, useRef, useState } from 'react';
import { LuBrainCircuit, LuChartCandlestick, LuCloud, LuDatabase, LuShieldCheck } from 'react-icons/lu';
import { SiFastapi, SiPython, SiReact } from 'react-icons/si';
import { onFrame, useReducedMotion } from '../lib/motion.js';
import { play } from '../lib/sound.js';

const items = [
  ['Python', SiPython, 'A core language across my work, including the ARKA and AstraAgent backends.'],
  ['React', SiReact, 'React.js builds the frontends of ARKA and AstraAgent.'],
  ['FastAPI', SiFastapi, 'The backend framework behind the APIs in ARKA and AstraAgent.'],
  ['AI / ML', LuBrainCircuit, 'Scikit-learn, Pandas and NumPy, plus LLM-based reasoning in AstraAgent.'],
  ['Cybersecurity', LuShieldCheck, 'Practical exposure to VAPT, web application security and the OWASP Top 10.'],
  ['Cloud', LuCloud, 'AWS EC2, S3, IAM and Lambda, with Docker and Kubernetes.'],
  ['Databases', LuDatabase, 'MongoDB and SQLite, with Supabase used in ARKA.'],
  ['Financial data', LuChartCandlestick, 'A personal interest in market data, analysis and algorithmic trading.'],
];

export default function Ecosystem() {
  const reduced = useReducedMotion();
  const stage = useRef(null);
  const [active, setActive] = useState(null);
  const [shown, setShown] = useState(0); // keeps the text in place while the panel fades out
  const state = useRef({ active: null, angle: 0 });
  state.current.active = active;
  const pick = (i) => { setActive(i); if (i !== null) setShown(i); };

  useEffect(() => {
    const root = stage.current;
    const nodes = [...root.querySelectorAll('.node-btn')];
    const wires = [...root.querySelectorAll('line')];
    let visible = true;
    let w = 0;
    let h = 0;
    const place = (dt) => {
      if (!visible) return;
      if (state.current.active === null) state.current.angle += reduced ? 0 : 0.0035 * dt;
      const rx = Math.min(w / 2 - 46, 330);
      const ry = h / 2 - 50;
      nodes.forEach((n, i) => {
        const a = state.current.angle + (i / nodes.length) * Math.PI * 2;
        const depth = (Math.sin(a) + 1) / 2;
        const x = w / 2 + Math.cos(a) * rx;
        const y = h / 2 + Math.sin(a) * ry;
        const on = state.current.active === i;
        n.style.transform = `translate(-50%,-50%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(on ? 1.15 : 0.82 + depth * 0.22).toFixed(2)})`;
        n.style.zIndex = on ? 20 : Math.round(depth * 10);
        n.style.opacity = state.current.active === null || on ? 0.8 + depth * 0.2 : 0.65;
        wires[i].setAttribute('x1', w / 2);
        wires[i].setAttribute('y1', h / 2);
        wires[i].setAttribute('x2', x);
        wires[i].setAttribute('y2', y);
      });
    };
    const ro = new ResizeObserver(() => { w = root.clientWidth; h = root.clientHeight; place(0); });
    ro.observe(root);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(root);
    const off = onFrame(place);
    const outside = (e) => { if (!e.target.closest('.node-btn')) setActive(null); };
    document.addEventListener('pointerdown', outside);
    return () => { off(); ro.disconnect(); io.disconnect(); document.removeEventListener('pointerdown', outside); };
  }, [reduced]);

  return (
    <div className="eco">
      <div className="eco-stage" ref={stage} onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}>
        <svg aria-hidden="true">{items.map(([n], i) => <line key={n} className={active === i ? 'hot' : ''} />)}</svg>
        <div className="core3d" aria-hidden="true"><i /><i /><i /><b>&lt;/&gt;</b></div>
        {items.map(([name, Icon], i) => (
          <button key={name} type="button" className={`node-btn ${active === i ? 'on' : ''}`} aria-pressed={active === i} aria-describedby="eco-info"
            onPointerEnter={(e) => { if (e.pointerType === 'mouse') { pick(i); play('hover'); } }} onFocus={() => pick(i)}
            data-sound="self"
            onClick={() => { pick(i); play('node', i); }} onKeyDown={(e) => e.key === 'Escape' && setActive(null)}>
            <Icon aria-hidden="true" /><span>{name}</span>
          </button>
        ))}
      </div>
      <div id="eco-info" className={`eco-info glass ${active === null ? '' : 'open'}`} aria-live="polite">
        <strong>{items[shown][0]}</strong><p>{items[shown][2]}</p>
      </div>
      <p className="note eco-hint">{active === null ? 'Hover or tap a technology' : ''}</p>
    </div>
  );
}
