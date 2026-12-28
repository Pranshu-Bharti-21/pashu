/* Theme and sound controls, grouped in the navigation bar. */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { LuChevronDown, LuMoon, LuSun, LuVolume2, LuVolumeX } from 'react-icons/lu';
import { getSoundState, play, setEnabled, setTyping, setVolume, subscribeSound } from '../lib/sound.js';
import { getTheme, subscribeTheme, toggleTheme } from '../lib/theme.js';

function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  return (
    <button type="button" className="ctl" data-sound="self" aria-label={label} title={label}
      onClick={(e) => { play('theme', theme === 'dark'); toggleTheme(e.currentTarget); }}>
      {theme === 'dark' ? <LuSun aria-hidden="true" /> : <LuMoon aria-hidden="true" />}
    </button>
  );
}

function SoundControls({ onOpen }) {
  const { supported, enabled, volume, typing } = useSyncExternalStore(subscribeSound, getSoundState);
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const more = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const outside = (e) => { if (!box.current.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === 'Escape') { setOpen(false); more.current.focus(); } };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', key); };
  }, [open]);

  if (!supported) return null;
  const Icon = enabled && volume > 0 ? LuVolume2 : LuVolumeX;
  const percent = Math.round(volume * 100);
  return (
    <div className="sound" ref={box}>
      <button type="button" className="ctl" data-sound="self" aria-pressed={enabled} aria-label="Sound"
        title={enabled ? 'Sound on. Click to mute everything' : 'Sound off. Click to turn on'} onClick={() => setEnabled(!enabled)}>
        <Icon aria-hidden="true" />
      </button>
      <button type="button" ref={more} className="ctl narrow" aria-expanded={open} aria-controls="sound-panel" aria-label="Volume and sound settings"
        title="Volume and sound settings" onClick={() => { if (!open) onOpen?.(); setOpen(!open); }}>
        <LuChevronDown aria-hidden="true" />
      </button>
      {open && (
        <div id="sound-panel" className="sound-panel" role="group" aria-label="Sound settings">
          <label className="row">
            <span>Sound</span>
            <input type="checkbox" role="switch" data-sound="self" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />
          </label>
          <label className="stack">
            <span>Volume <output>{percent}%</output></span>
            <input type="range" min="0" max="100" step="5" value={percent} aria-valuetext={`${percent}%`}
              onChange={(e) => setVolume(e.target.value / 100)} onPointerUp={() => play('click')} onKeyUp={() => play('click')} />
          </label>
          <label className="row">
            <span>Terminal typing</span>
            <input type="checkbox" role="switch" checked={typing} onChange={(e) => setTyping(e.target.checked)} />
          </label>
          <p>{enabled ? 'Typing is heard while the terminal in About is on screen.' : 'Sound is off. Nothing plays until you turn it on.'}</p>
        </div>
      )}
    </div>
  );
}

export default function Controls({ onOpen }) {
  return (
    <div className="controls" role="group" aria-label="Appearance and sound">
      <ThemeToggle />
      <SoundControls onOpen={onOpen} />
    </div>
  );
}
