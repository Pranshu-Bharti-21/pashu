import { useEffect, useRef } from 'react';
import { LuActivity, LuChartCandlestick, LuDatabaseZap } from 'react-icons/lu';
import { clamp, fitCanvas, onFrame } from '../lib/motion.js';
import { palette } from '../lib/theme.js';
import { Reveal, Section, Tilt } from './ui.jsx';

/* Every number here is randomly generated in the browser. None of it is market data. */
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const next = (prev) => {
  const o = prev.c;
  const c = o + (rnd() - 0.5) * 7 + (100 - o) * 0.05;
  return { o, c, h: Math.max(o, c) + rnd() * 3, l: Math.min(o, c) - rnd() * 3, v: 0.2 + rnd() * 0.8 };
};

function Chart({ reduced }) {
  const ref = useRef(null);
  useEffect(() => {
    let data = [next({ c: 100 })];
    for (let i = 0; i < 140; i++) data.push(next(data[i]));
    let shift = 0;
    let visible = true;
    const fit = fitCanvas(ref.current, () => { if (reduced) requestAnimationFrame(() => draw(0)); });
    if (!fit) return undefined;
    function draw(dt) {
      if (!visible) return;
      const { ctx, size: { w, h } } = fit;
      shift += 0.012 * dt;
      if (shift >= 1) { shift = 0; data = [...data.slice(1), next(data[data.length - 1])]; }
      const step = 13;
      const n = clamp(Math.ceil(w / step) + 1, 10, data.length);
      const view = data.slice(-n);
      const lo = Math.min(...view.map((d) => d.l));
      const hi = Math.max(...view.map((d) => d.h));
      const y = (v) => 14 + (1 - (v - lo) / (hi - lo || 1)) * (h * 0.72 - 14);
      const x = (i) => w - (view.length - i - 1 + shift) * step + step / 2;
      ctx.clearRect(0, 0, w, h);
      const colors = palette();
      ctx.strokeStyle = colors.chartGrid;
      for (let gx = 0; gx < w; gx += 52) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
      for (let gy = 0; gy < h; gy += 40) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
      view.forEach((d, i) => {
        const col = d.c >= d.o ? colors.up : colors.down;
        ctx.strokeStyle = ctx.fillStyle = col;
        ctx.beginPath(); ctx.moveTo(x(i), y(d.h)); ctx.lineTo(x(i), y(d.l)); ctx.stroke();
        ctx.fillRect(x(i) - 3.5, y(Math.max(d.o, d.c)), 7, Math.max(2, Math.abs(y(d.o) - y(d.c))));
        ctx.globalAlpha = 0.3;
        ctx.fillRect(x(i) - 3.5, h - d.v * h * 0.2, 7, d.v * h * 0.2);
        ctx.globalAlpha = 1;
      });
      [[6, colors.avgFast], [18, colors.avgSlow]].forEach(([len, col]) => {
        ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath();
        view.forEach((_, i) => {
          const part = view.slice(Math.max(0, i - len + 1), i + 1);
          const avg = part.reduce((s, d) => s + d.c, 0) / part.length;
          if (i) ctx.lineTo(x(i), y(avg)); else ctx.moveTo(x(i), y(avg));
        });
        ctx.stroke(); ctx.lineWidth = 1;
      });
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(ref.current);
    draw(0);
    const off = reduced ? null : onFrame(draw);
    const onTheme = () => draw(0);
    window.addEventListener('themechange', onTheme);
    return () => { window.removeEventListener('themechange', onTheme); off?.(); io.disconnect(); fit.stop(); };
  }, [reduced]);
  return <canvas ref={ref} className="chart" role="img" aria-label="Animated candlestick chart with simulated data and two moving averages" />;
}

function Lines({ reduced }) {
  const ref = useRef(null);
  useEffect(() => {
    let visible = true;
    const fit = fitCanvas(ref.current, () => { if (reduced) requestAnimationFrame(() => draw()); });
    if (!fit) return undefined;
    function draw() {
      if (!visible) return;
      const { ctx, size: { w, h } } = fit;
      const t = reduced ? 3 : performance.now() / 1600;
      ctx.clearRect(0, 0, w, h);
      const colors = palette();
      [[colors.cyan, 1], [colors.symbol, 1.7], [colors.purple, 2.6]].forEach(([c, k]) => {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 5) {
          const y = h / 2 + (Math.sin(x * 0.02 * k + t * k) * 0.5 + Math.sin(x * 0.047 + t * 0.7 + k * 3) * 0.3 + Math.sin(x * 0.11 * k - t) * 0.12) * h * 0.42;
          if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = `rgba(${c},.8)`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      });
    }
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(ref.current);
    const off = reduced ? null : onFrame(draw);
    window.addEventListener('themechange', draw);
    return () => { window.removeEventListener('themechange', draw); off?.(); io.disconnect(); fit.stop(); };
  }, [reduced]);
  return <canvas ref={ref} className="mini-chart" aria-hidden="true" />;
}

function Panels({ reduced }) {
  return (
    <div className="quant">
      <Tilt className="glass qp"><h4>Signal lines</h4><Lines reduced={reduced} /></Tilt>
      <Tilt className="glass qp">
        <h4>Correlation grid</h4>
        <div className="heat" aria-hidden="true">{Array.from({ length: 64 }, (_, i) => <i key={i} style={{ '--i': (i % 8) + Math.floor(i / 8), '--c': (i * 37) % 3 }} />)}</div>
      </Tilt>
      <Tilt className="glass qp">
        <h4>Depth ladder</h4>
        <div className="depth" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} className={i < 5 ? 'ask' : 'bid'} style={{ '--i': i, '--w': `${30 + Math.abs(4.5 - i) * 14}%` }} />)}</div>
      </Tilt>
      <Tilt className="glass qp">
        <h4>Strategy sketch</h4>
        <pre aria-hidden="true">{'if fast_avg > slow_avg:\n    signal = "watch"\nelse:\n    signal = "wait"'}</pre>
        <p className="note">Illustrative pseudocode, not a trading system</p>
      </Tilt>
    </div>
  );
}

const cards = [
  [LuChartCandlestick, 'Market visualization', 'Candlesticks, trends and moving averages as a way to read price behaviour.'],
  [LuDatabaseZap, 'Financial data analysis', 'An interest in turning raw market data into clean, structured signals.'],
  [LuActivity, 'Algorithmic trading', 'Curiosity about how rules and code can express a trading idea.'],
];

export default function Finance({ reduced }) {
  const stream = Array.from({ length: 16 }, (_, i) => `SIM-${String.fromCharCode(65 + (i % 8))} ${(80 + ((i * 37) % 41) + 0.17 * i).toFixed(2)}`);
  return (
    <Section id="finance" eyebrow="04 · Personal interest" title="Where Technology Meets Finance">
      <Reveal>
        <div className="glass terminal">
          <div className="bar"><i /><i /><i /><span>market sandbox · simulated data, illustrative only</span></div>
          <Chart reduced={reduced} />
          <div className="stream" aria-hidden="true"><div>{[...stream, ...stream].map((s, i) => <span key={i}>{s}</span>)}</div></div>
        </div>
      </Reveal>
      <Reveal><Panels reduced={reduced} /></Reveal>
      <div className="three">
        {cards.map(([Icon, t, d], i) => (
          <Reveal key={t} delay={i * 110}>
            <Tilt className="glass mini" magnet={8}><Icon aria-hidden="true" /><h3>{t}</h3><p>{d}</p></Tilt>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
