/* Hand-written 3D: a neural sphere, orbit rings with code symbols, shields and candlesticks.
   Scroll moves it progressively to the right, rotates it and shifts the perspective. */
import { useEffect, useRef } from 'react';
import { clamp, ease, fitCanvas, lerp, onFrame, pointer } from '../lib/motion.js';
import { palette } from '../lib/theme.js';

function makeSphere(n) {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    pts.push([Math.cos(golden * i) * r, y, Math.sin(golden * i) * r]);
  }
  const edges = [];
  for (let i = 0; i < n; i++) {
    pts.map((p, j) => [Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), j])
      .sort((a, b) => a[0] - b[0]).slice(1, 4)
      .forEach(([, j]) => { if (j > i) edges.push([i, j]); });
  }
  return { pts, edges };
}

const rotate = ([x, y, z], ax, ay) => {
  const cy = Math.cos(ay), sy = Math.sin(ay), cx = Math.cos(ax), sx = Math.sin(ax);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
};

export default function NeuralGlobe({ reduced }) {
  const ref = useRef(null);
  useEffect(() => {
    const small = window.innerWidth < 768;
    const { pts, edges } = makeSphere(small ? 90 : 170);
    const symbols = ['</>', '{ }', 'λ', '01', '=>', 'def', 'AI', '#!'];
    const fit = fitCanvas(ref.current, () => { if (reduced) requestAnimationFrame(() => draw(1, 0)); });
    if (!fit) return undefined;
    let scroll = window.scrollY;
    let mx = 0, my = 0;

    function draw(dt, now) {
      const { ctx, size: { w, h } } = fit;
      const t = reduced ? 2 : now / 1000;
      scroll = reduced ? window.scrollY : lerp(scroll, window.scrollY, Math.min(1, 0.09 * dt));
      mx = lerp(mx, pointer.active && !reduced ? pointer.nx : 0, 0.05 * dt);
      my = lerp(my, pointer.active && !reduced ? pointer.ny : 0, 0.05 * dt);
      ctx.clearRect(0, 0, w, h);
      const colors = palette();
      const { cyan: CYAN, blue: BLUE, purple: PURPLE, teal: TEAL } = colors;

      const slot = document.getElementById('globe-anchor');
      if (!slot) return;
      const box = slot.getBoundingClientRect();
      const homeX = box.left + box.width / 2;
      const homeY = box.top + window.scrollY + box.height / 2;
      const p = ease(clamp(scroll / (h * 1.1)));
      // Returns towards the centre-right as the contact section arrives.
      const max = document.documentElement.scrollHeight - h;
      const end = ease(clamp((scroll - (max - h)) / h));
      const cx = lerp(lerp(homeX, w * 1.02, p), w * 0.8, end);
      const cy = lerp(lerp(homeY - scroll * 0.35, h * 0.45, p), h * 0.4, end) + Math.sin(t * 0.8) * 8;
      const R = Math.min(box.width * 0.56, w * 0.44) * lerp(1, 0.8, p);
      const alpha = lerp(lerp(1, 0.3, p), 0.4, end) * colors.globe;
      const ay = t * 0.16 + mx * 0.6 + p * 2.4 + end;
      const ax = -0.25 + my * 0.4 + p * 0.55;
      const fov = lerp(3.4, 2.5, p);

      const project = (v, scale = 1) => {
        const [x, y, z] = rotate(v, ax, ay);
        const k = fov / (fov - z * scale);
        return [cx + x * R * scale * k, cy + y * R * scale * k, z, k];
      };

      const glow = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.7);
      glow.addColorStop(0, `rgba(${BLUE},${colors.glow * alpha})`);
      glow.addColorStop(0.55, `rgba(${PURPLE},${0.07 * alpha})`);
      glow.addColorStop(1, `rgba(${PURPLE},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(cx - R * 1.7, cy - R * 1.7, R * 3.4, R * 3.4);

      const P = pts.map((v) => project(v));
      ctx.lineWidth = 0.8;
      for (const [i, j] of edges) {
        const depth = (P[i][2] + P[j][2] + 2) / 4; // 0 back, 1 front
        ctx.strokeStyle = `rgba(${CYAN},${(0.05 + depth * 0.3) * alpha})`;
        ctx.beginPath();
        ctx.moveTo(P[i][0], P[i][1]);
        ctx.lineTo(P[j][0], P[j][1]);
        ctx.stroke();
      }
      P.forEach(([x, y, z, k], i) => {
        const light = clamp((z + 1) / 2);
        ctx.fillStyle = `rgba(${i % 7 === 0 ? PURPLE : CYAN},${(0.2 + light * 0.8) * alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, (0.6 + light * 1.5) * k, 0, 6.283);
        ctx.fill();
      });

      // Orbit rings with particle trails
      [[1.28, 0.42, 0.5, TEAL], [1.45, -0.7, -0.35, BLUE], [1.16, 1.25, 0.7, PURPLE]].forEach(([rad, tilt, speed, col], n) => {
        const ring = (a) => project([Math.cos(a), Math.sin(a) * Math.sin(tilt), Math.sin(a) * Math.cos(tilt)], rad);
        ctx.strokeStyle = `rgba(${col},${0.22 * alpha})`;
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const [x, y] = ring((i / 72) * 6.283);
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.stroke();
        for (let i = 0; i < 18; i++) {
          const [x, y] = ring(t * speed + n * 2 - i * 0.045 * Math.sign(speed));
          ctx.fillStyle = `rgba(${col},${(1 - i / 18) * alpha})`;
          ctx.beginPath();
          ctx.arc(x, y, 3 * (1 - i / 22), 0, 6.283);
          ctx.fill();
        }
      });

      // Floating code symbols, shields and candlesticks on a wider shell
      const count = symbols.length + 6;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < count; i++) {
        const a = (i / count) * 6.283 + t * 0.09;
        const [x, y, z, k] = project([Math.cos(a), Math.sin(i * 2.4) * 0.62, Math.sin(a)], 1.55);
        const o = (0.18 + clamp((z + 1) / 2) * 0.7) * alpha;
        const s = k * (small ? 0.75 : 1);
        if (i % 5 === 1) { // shield
          ctx.strokeStyle = `rgba(${TEAL},${o})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(x, y - 11 * s); ctx.lineTo(x + 9 * s, y - 7 * s);
          ctx.quadraticCurveTo(x + 8 * s, y + 7 * s, x, y + 12 * s);
          ctx.quadraticCurveTo(x - 8 * s, y + 7 * s, x - 9 * s, y - 7 * s);
          ctx.closePath(); ctx.stroke();
        } else if (i % 5 === 3) { // candlesticks
          for (let c = -1; c <= 1; c++) {
            const hgt = (8 + 6 * Math.abs(Math.sin(t + i + c * 2))) * s;
            ctx.fillStyle = ctx.strokeStyle = `rgba(${c === 0 ? PURPLE : CYAN},${o})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(x + c * 7 * s, y - hgt); ctx.lineTo(x + c * 7 * s, y + hgt); ctx.stroke();
            ctx.fillRect(x + c * 7 * s - 2 * s, y - hgt / 2, 4 * s, hgt);
          }
        } else {
          ctx.fillStyle = `rgba(${colors.symbol},${o})`;
          ctx.font = `${Math.round(13 * s)}px "JetBrains Mono", monospace`;
          ctx.fillText(symbols[i % symbols.length], x, y);
        }
      }
      ctx.lineWidth = 1;
    }

    draw(1, performance.now());
    let off;
    let onScroll;
    const onTheme = () => draw(1, performance.now());
    window.addEventListener('themechange', onTheme);
    if (reduced) {
      onScroll = () => draw(1, 0);
      window.addEventListener('scroll', onScroll, { passive: true });
    } else off = onFrame(draw);
    return () => { off?.(); window.removeEventListener('themechange', onTheme); if (onScroll) window.removeEventListener('scroll', onScroll); fit.stop(); };
  }, [reduced]);
  return <canvas ref={ref} className="bg-canvas globe" aria-hidden="true" />;
}
