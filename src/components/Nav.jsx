import { useEffect, useState } from 'react';
import { LuMenu, LuX } from 'react-icons/lu';
import { nav } from '../data.js';
import Controls from './Controls.jsx';
import { ResumeButton } from './ui.jsx';

export default function Nav() {
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);

  useEffect(() => { window.dispatchEvent(new Event('section')); }, [active]);

  useEffect(() => {
    let queued = false;
    const update = () => {
      queued = false;
      const doc = document.documentElement;
      doc.style.setProperty('--progress', window.scrollY / Math.max(1, doc.scrollHeight - window.innerHeight));
      let current = 'home';
      for (const [id] of nav) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) current = id;
      }
      if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) current = 'contact';
      setActive(current);
    };
    const onScroll = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <header className="nav">
      <a className="logo" href="#home" onClick={() => setOpen(false)}><span>&lt;</span>PB<span>/&gt;</span></a>
      <nav aria-label="Main">
        <ul id="menu" className={open ? 'open' : ''}>
          {nav.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`} className={active === id ? 'active' : ''} aria-current={active === id ? 'true' : undefined}
                onClick={() => setOpen(false)}>{label}</a>
            </li>
          ))}
          <li className="menu-resume"><ResumeButton className="btn small" /></li>
        </ul>
      </nav>
      <div className="nav-end">
        <Controls onOpen={() => setOpen(false)} />
        <ResumeButton className="btn small nav-resume" />
        <button className="menu-btn" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          {open ? <LuX /> : <LuMenu />}
        </button>
      </div>
      <div className="progress" aria-hidden="true" />
    </header>
  );
}
