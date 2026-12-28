/* One animation loop, shared pointer state and scroll helpers for the whole page. */
import { useEffect, useState } from 'react';

export const pointer = { x: -9999, y: -9999, nx: 0, ny: 0, active: false, moved: 0 };
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);

const mq = () => window.matchMedia('(prefers-reduced-motion: reduce)');

export function useReducedMotion() {
  const [reduced, set] = useState(() => mq().matches);
  useEffect(() => {
    const m = mq();
    const on = () => set(m.matches);
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

const tasks = new Set();
let raf = 0;
let last = 0;
function tick(now) {
  const dt = Math.min((now - last) / 16.67, 3) || 1;
  last = now;
  tasks.forEach((fn) => fn(dt, now));
  raf = tasks.size ? requestAnimationFrame(tick) : 0;
}
export function onFrame(fn) {
  tasks.add(fn);
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
  return () => tasks.delete(fn);
}

export function trackPointer() {
  const set = (x, y) => {
    pointer.x = x;
    pointer.y = y;
    pointer.nx = (x / window.innerWidth) * 2 - 1;
    pointer.ny = (y / window.innerHeight) * 2 - 1;
    pointer.active = true;
    pointer.moved = performance.now();
  };
  const move = (e) => { if (e.pointerType !== 'touch') set(e.clientX, e.clientY); };
  // Passive touch listeners keep native scrolling uninterrupted.
  const touch = (e) => set(e.touches[0].clientX, e.touches[0].clientY);
  const off = () => { pointer.active = false; };
  const opts = { passive: true };
  window.addEventListener('pointermove', move, opts);
  window.addEventListener('touchstart', touch, opts);
  window.addEventListener('touchmove', touch, opts);
  window.addEventListener('touchend', off, opts);
  window.addEventListener('touchcancel', off, opts);
  document.documentElement.addEventListener('mouseleave', off);
  return () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('touchstart', touch);
    window.removeEventListener('touchmove', touch);
    window.removeEventListener('touchend', off);
    window.removeEventListener('touchcancel', off);
    document.documentElement.removeEventListener('mouseleave', off);
  };
}

/* Size a canvas to its CSS box; DPR is capped to protect mobile GPUs. */
export function fitCanvas(canvas, onResize) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const size = { w: 0, h: 0 };
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
    size.w = canvas.clientWidth;
    size.h = canvas.clientHeight;
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    onResize?.(size);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  return { ctx, size, stop: () => ro.disconnect() };
}

export function useMedia(query) {
  const [match, set] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => set(m.matches);
    on();
    m.addEventListener?.('change', on);
    return () => m.removeEventListener?.('change', on);
  }, [query]);
  return match;
}
