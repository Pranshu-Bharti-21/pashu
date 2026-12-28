import { useEffect, useRef } from 'react';
import { LuDownload } from 'react-icons/lu';
import { assets } from '../data.js';

/* 3D tilt + optional magnetic pull. Works with mouse and touch; never blocks scrolling. */
export function Tilt({ as: Tag = 'div', className = '', max = 8, magnet = 0, children, ...rest }) {
  const ref = useRef(null);
  const move = (e) => {
    const el = ref.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`);
    el.style.setProperty('--tx', `${(x * magnet).toFixed(1)}px`);
    el.style.setProperty('--ty', `${(y * magnet).toFixed(1)}px`);
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`);
  };
  const reset = () => ['--rx', '--ry', '--tx', '--ty', '--mx', '--my'].forEach((p) => ref.current.style.removeProperty(p));
  return (
    <Tag ref={ref} className={`tilt ${className}`} onPointerMove={move} onPointerDown={move}
      onPointerLeave={reset} onPointerUp={(e) => e.pointerType === 'touch' && reset()} onPointerCancel={reset} {...rest}>
      {children}
    </Tag>
  );
}

export function Reveal({ children, delay = 0, from = 'up', className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); }
    }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal from-${from} ${className}`} style={{ '--d': `${delay}ms` }}>{children}</div>;
}

export function Section({ id, eyebrow, title, children }) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <Reveal>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={`${id}-title`}>{title}</h2>
      </Reveal>
      {children}
    </section>
  );
}

export function ResumeButton({ className = 'btn' }) {
  if (!assets.resume) {
    return (
      <span className={`${className} disabled`} aria-disabled="true" title="Resume file not added yet">
        <LuDownload aria-hidden="true" /> Resume soon
      </span>
    );
  }
  return (
    <a className={className} href={assets.resume} download="Pranshu-Bharti-Resume.pdf">
      <LuDownload aria-hidden="true" /> Resume
    </a>
  );
}

export function Portrait({ label }) {
  const motes = Array.from({ length: 10 }, (_, i) => <b key={i} style={{ '--i': i }} />);
  return (
    <Tilt className="portrait" max={16}>
      <div className="halo" aria-hidden="true" />
      <div className="ring r1" aria-hidden="true" />
      <div className="ring r2" aria-hidden="true" />
      <div className="motes" aria-hidden="true">{motes}</div>
      <div className="face">
        {assets.profile ? (
          <img src={assets.profile} alt="Portrait of Pranshu Bharti" decoding="async" />
        ) : (
          <div className="face-empty" role="img" aria-label="Profile photograph placeholder">
            <strong>PB</strong><span>Photo coming soon</span>
          </div>
        )}
        <div className="light" aria-hidden="true" />
        <div className="scan" aria-hidden="true" />
      </div>
      {label && <span className="holo-tag">{label}</span>}
    </Tilt>
  );
}
