import { useEffect, useRef } from 'react';
import { fitCanvas, onFrame, pointer } from '../lib/motion.js';
import { palette } from '../lib/theme.js';

const LINK = 110;
const REPEL = 130;

export default function ParticleField({ reduced }) {
  const ref = useRef(null);
  useEffect(() => {
    let dots = [];
    const trail = [];
    const ripples = [];
    let lastRipple = 0;
    let lastScroll = window.scrollY;
    const ripple = (x, y, power) => { ripples.push({ x, y, r: 6, life: 1, power }); if (ripples.length > 8) ripples.shift(); };
    const onDown = (e) => ripple(e.clientX, e.clientY, 1);
    // A soft outward pulse each time a new section takes over.
    const onSection = () => fit && ripple(fit.size.w / 2, fit.size.h / 2, 0.55);
    let fit;
    const seed = ({ w, h }) => {
      const mobile = w < 768;
      const count = Math.round(Math.min(mobile ? 110 : 360, (w * h) / (mobile ? 3600 : 4200)));
      dots = Array.from({ length: count }, () => {
        const depth = 0.25 + Math.random() * 0.75;
        const a = Math.random() * Math.PI * 2;
        const s = (0.08 + Math.random() * 0.22) * depth;
        const bx = Math.cos(a) * s;
        const by = Math.sin(a) * s;
        return { x: Math.random() * w, y: Math.random() * h, bx, by, vx: bx, vy: by, depth, r: 0.4 + depth * 1.3 };
      });
      if (reduced && fit) draw(0);
    };

    function draw(dt) {
      if (!fit) return;
      const { ctx, size: { w, h } } = fit;
      ctx.clearRect(0, 0, w, h);
      const colors = palette();
      const near = [];
      const sy = window.scrollY;
      const scrolled = reduced ? 0 : Math.max(-80, Math.min(80, sy - lastScroll));
      lastScroll = sy;
      const t = performance.now() / 1000;

      // Slow digital waves along the bottom edge.
      ctx.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        ctx.strokeStyle = `rgba(${colors.wave},${colors.waveAlpha - k * 0.025})`;
        ctx.beginPath();
        for (let x = 0; x <= w + 24; x += 24) {
          const y = h * (0.86 + k * 0.04) + Math.sin(x * 0.006 + t * (0.5 - k * 0.12) + k * 2 + sy * 0.002) * (26 - k * 5);
          if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      // Faint code streams in the side gutters (wide screens only).
      if (w > 1100) {
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.fillStyle = colors.glyph;
        const glyphs = ['01', '{}', 'def', '=>', 'SQL', 'git', 'API', '()', 'py', 'js'];
        [14, 36, w - 46, w - 24].forEach((x, c) => {
          for (let i = 0; i < 14; i++) {
            const y = ((i * 62 + t * (14 + c * 5) + sy * (0.1 + c * 0.04)) % (h + 80)) - 40;
            ctx.globalAlpha = (0.05 + ((i * 7 + c) % 5) * 0.025) * colors.glyphAlpha;
            ctx.fillText(glyphs[(i * 3 + c) % glyphs.length], x, y);
          }
        });
      }
      for (const p of ripples) { p.r += 5 * dt; p.life -= 0.018 * dt; }
      while (ripples.length && ripples[0].life <= 0) ripples.shift();
      for (const d of dots) {
        if (pointer.active && !reduced) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < REPEL) {
            const f = (1 - dist / REPEL) * 0.6 * d.depth * dt;
            d.vx += (dx / dist) * f;
            d.vy += (dy / dist) * f;
          }
          if (dist < REPEL * 1.5) near.push(d);
        }
        for (const p of ripples) {
          if (p.life <= 0) continue;
          const dx = d.x - p.x;
          const dy = d.y - p.y;
          const dist = Math.hypot(dx, dy) || 1;
          if (Math.abs(dist - p.r) < 22) {
            const f = p.life * p.power * d.depth * 0.45 * dt;
            d.vx += (dx / dist) * f;
            d.vy += (dy / dist) * f;
          }
        }
        // Ease back to each dot's natural drift.
        const k = Math.min(1, 0.03 * dt);
        d.vx += (d.bx - d.vx) * k;
        d.vy += (d.by - d.vy) * k;
        d.x = (d.x + d.vx * dt + w) % w;
        // Nearer dots shift more with scrolling, which gives depth.
        d.y = (((d.y + d.vy * dt - scrolled * d.depth * d.depth * 0.35) % h) + h) % h;
        ctx.globalAlpha = colors.dotBase + d.depth * colors.dotGain;
        ctx.fillStyle = d.depth > 0.7 ? colors.dotNear : colors.dotFar;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, 6.283);
        ctx.fill();
        if (d.depth > 0.85) {
          ctx.globalAlpha = 0.08;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r * 3.5, 0, 6.283);
          ctx.fill();
        }
      }
      // Constellation lines only around the pointer, which keeps the cost low.
      ctx.strokeStyle = colors.ink;
      ctx.lineWidth = 0.6;
      const limit = Math.min(near.length, 50);
      for (let i = 0; i < limit; i++) {
        for (let j = i + 1; j < limit; j++) {
          const dist = Math.hypot(near[i].x - near[j].x, near[i].y - near[j].y);
          if (dist < LINK) {
            ctx.globalAlpha = (1 - dist / LINK) * 0.35;
            ctx.beginPath();
            ctx.moveTo(near[i].x, near[i].y);
            ctx.lineTo(near[j].x, near[j].y);
            ctx.stroke();
          }
        }
      }
      for (const p of ripples) {
        if (p.life <= 0) continue;
        ctx.globalAlpha = p.life * 0.16 * p.power;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.stroke();
      }
      if (!reduced) {
        if (pointer.active && performance.now() - pointer.moved < 60 && t - lastRipple > 0.45) { lastRipple = t; ripple(pointer.x, pointer.y, 0.35); }
        if (pointer.active && performance.now() - pointer.moved < 60) trail.push({ x: pointer.x, y: pointer.y, life: 1 });
        if (trail.length > 30) trail.shift();
        ctx.fillStyle = colors.ink;
        for (let i = trail.length - 1; i >= 0; i--) {
          const t = trail[i];
          t.life -= 0.035 * dt;
          if (t.life <= 0) { trail.splice(i, 1); continue; }
          ctx.globalAlpha = t.life * 0.6;
          ctx.beginPath();
          ctx.arc(t.x, t.y, 0.4 + t.life * 2, 0, 6.283);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

    fit = fitCanvas(ref.current, seed);
    if (!fit) return undefined;
    draw(0);
    const off = reduced ? null : onFrame(draw);
    const onTheme = () => draw(0);
    window.addEventListener('themechange', onTheme);
    if (!reduced) { window.addEventListener('pointerdown', onDown, { passive: true }); window.addEventListener('section', onSection); }
    return () => { off?.(); fit.stop(); window.removeEventListener('themechange', onTheme); window.removeEventListener('pointerdown', onDown); window.removeEventListener('section', onSection); };
  }, [reduced]);
  return <canvas ref={ref} className="bg-canvas particles" aria-hidden="true" />;
}
