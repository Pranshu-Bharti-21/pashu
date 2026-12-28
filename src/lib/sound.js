/* All audio is synthesised in the browser with the Web Audio API: original sounds, no files to
   download, nothing to license. Nothing is created until the visitor switches sound on. */

const VOLUME_KEY = 'pb-volume';
const TYPING_KEY = 'pb-typing';
const read = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage blocked */ } };

const AC = typeof window !== 'undefined' ? window.AudioContext || window.webkitAudioContext : null;
const savedVolume = parseFloat(read(VOLUME_KEY));

/* "enabled" is deliberately not stored: every visit starts silent. */
let state = {
  supported: Boolean(AC),
  enabled: false,
  volume: Number.isFinite(savedVolume) ? Math.min(1, Math.max(0, savedVolume)) : 0.6,
  typing: read(TYPING_KEY) === '1',
};
const listeners = new Set();
const set = (patch) => { state = { ...state, ...patch }; listeners.forEach((fn) => fn()); };
export const getSoundState = () => state;
export const subscribeSound = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

let ctx = null;
let master; let ambient; let sfx; let noise;
let pad = null;
let chordTimer = 0;
let shimmerTimer = 0;
let suspendTimer = 0;
const lastPlayed = {};

const level = () => state.volume * state.volume * 1.4; // squared so the slider feels even

function ramp(param, value, time) {
  const t = ctx.currentTime;
  param.cancelScheduledValues(t);
  param.setTargetAtTime(value, t, time);
}

function build() {
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0;
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -12;
  limiter.ratio.value = 8;
  master.connect(limiter).connect(ctx.destination);
  ambient = ctx.createGain();
  ambient.gain.value = 0;
  ambient.connect(master);
  sfx = ctx.createGain();
  sfx.connect(master);
  noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
}

/* One oscillator note with a soft attack and an exponential tail. */
function tone({ freq, to, dur = 0.1, gain = 0.05, type = 'sine', attack = 0.005, delay = 0, out = sfx }) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.02);
}

/* A slice of filtered noise, for key presses and sweeps. */
function hiss({ freq, to, q = 1, dur = 0.05, gain = 0.05, attack = 0.002, delay = 0 }) {
  const t = ctx.currentTime + delay;
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = noise;
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  if (to) f.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(sfx);
  s.start(t, Math.random() * 0.5);
  s.stop(t + dur + 0.02);
}

/* name: [minimum gap in ms, sound]. The gap keeps rapid input from becoming noise. */
const effects = {
  click: [45, () => { tone({ freq: 1150, to: 640, dur: 0.06, gain: 0.09 }); hiss({ freq: 3200, q: 2, dur: 0.018, gain: 0.04 }); }],
  hover: [110, () => tone({ freq: 2100, to: 2500, dur: 0.045, gain: 0.018 })],
  nav: [120, () => { tone({ freq: 392, to: 587, dur: 0.22, gain: 0.07, type: 'triangle', attack: 0.02 }); tone({ freq: 784, dur: 0.26, gain: 0.025, delay: 0.07, attack: 0.02 }); }],
  project: [350, () => [523.25, 783.99, 1174.66].forEach((freq, i) => tone({ freq, dur: 0.2, gain: 0.032, delay: i * 0.055, attack: 0.012 }))],
  node: [60, (i = 0) => tone({ freq: 440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16][i % 8] / 12), dur: 0.16, gain: 0.06 })],
  key: [55, () => { hiss({ freq: 1800 + Math.random() * 1400, q: 1.4, dur: 0.028, gain: 0.05 + Math.random() * 0.025 }); tone({ freq: 150 + Math.random() * 60, dur: 0.025, gain: 0.025, type: 'triangle' }); }],
  transition: [2600, () => { hiss({ freq: 260, to: 2400, q: 3.5, dur: 0.75, gain: 0.05, attack: 0.3 }); tone({ freq: 110, to: 220, dur: 0.7, gain: 0.025, attack: 0.25 }); }],
  on: [0, () => { tone({ freq: 523.25, dur: 0.14, gain: 0.07 }); tone({ freq: 783.99, dur: 0.2, gain: 0.07, delay: 0.08 }); }],
  theme: [200, (light) => { hiss({ freq: light ? 500 : 2600, to: light ? 3000 : 400, q: 2.5, dur: 0.45, gain: 0.045, attack: 0.16 }); tone({ freq: light ? 440 : 660, to: light ? 880 : 330, dur: 0.4, gain: 0.035, attack: 0.08 }); }],
};

const audible = () => state.enabled && ctx && state.volume > 0 && !document.hidden;

export function play(name, arg) {
  if (!audible() || ctx.state !== 'running') return;
  const [gap, fn] = effects[name];
  const now = performance.now();
  if (now - (lastPlayed[name] || 0) < gap) return;
  lastPlayed[name] = now;
  if (name === 'nav') lastPlayed.transition = now; // one sound per navigation, not two
  fn(arg);
}

/* Ambient bed: a slow four-chord pad plus an occasional distant note. */
const CHORDS = [
  [110, 164.81, 246.94, 329.63],
  [87.31, 174.61, 220, 329.63],
  [130.81, 196, 246.94, 392],
  [82.41, 164.81, 246.94, 293.66],
];
const SPARKS = [659.25, 783.99, 880, 987.77, 1174.66, 1318.51];

function buildPad() {
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 750;
  filter.connect(ambient);
  const lfo = ctx.createOscillator();
  const depth = ctx.createGain();
  lfo.frequency.value = 0.045;
  depth.gain.value = 320;
  lfo.connect(depth).connect(filter.frequency);
  lfo.start();
  let chord = 0;
  const voices = CHORDS[0].map((freq, i) => [-4, 4].map((cents) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = i < 2 ? 'sine' : 'triangle';
    o.frequency.value = freq;
    o.detune.value = cents;
    g.gain.value = [0.075, 0.055, 0.035, 0.028][i];
    o.connect(g).connect(filter);
    o.start();
    return o;
  }));
  return {
    advance() {
      chord = (chord + 1) % CHORDS.length;
      voices.forEach((pair, i) => pair.forEach((o) => ramp(o.frequency, CHORDS[chord][i], 1.8)));
    },
  };
}

function shimmer() {
  shimmerTimer = setTimeout(() => {
    if (audible()) tone({ freq: SPARKS[Math.floor(Math.random() * SPARKS.length)], dur: 2.8, gain: 0.014, attack: 0.6, out: ambient });
    shimmer();
  }, 7000 + Math.random() * 9000);
}

function stopTimers() {
  clearInterval(chordTimer);
  clearTimeout(shimmerTimer);
}

function wake() {
  clearTimeout(suspendTimer);
  ctx.resume();
  pad ||= buildPad();
  stopTimers();
  chordTimer = setInterval(() => pad.advance(), 16000);
  shimmer();
  ramp(master.gain, level(), 0.03);
  ramp(ambient.gain, 0.5, 1.2);
}

/* Fades out, then suspends the audio context so it uses no CPU or battery. */
function sleep(fade = 0.02) {
  stopTimers();
  const t = ctx.currentTime;
  const g = master.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(g.value, t);
  g.linearRampToValueAtTime(0, t + fade); // reaches true silence, unlike an exponential tail
  clearTimeout(suspendTimer);
  suspendTimer = setTimeout(() => ctx.suspend(), fade * 1000 + 100);
}

/* Must be called from a click or key press the first time (browser autoplay rules). */
export function setEnabled(value) {
  if (!state.supported) return;
  set({ enabled: value });
  if (!value) { if (ctx) sleep(); return; }
  if (!ctx) build();
  ambient.gain.value = 0;
  wake();
  ctx.resume().then(() => play('on'));
}

export function setVolume(value) {
  const volume = Math.min(1, Math.max(0, value));
  set({ volume });
  write(VOLUME_KEY, String(volume));
  if (ctx && state.enabled) ramp(master.gain, level(), 0.02);
}

export function setTyping(value) {
  set({ typing: value });
  write(TYPING_KEY, value ? '1' : '0');
}

/* Page-wide wiring: interaction sounds by event delegation, silence while the tab is hidden. */
export function bindSound() {
  let hovered = null;
  const onClick = (e) => {
    const t = e.target;
    if (t.closest('[data-sound="self"]')) return; // the control plays its own sound
    if (t.closest('a[href^="#"]')) play('nav');
    else if (t.closest('.project')) play('project');
    else if (t.closest('a,button')) play('click');
  };
  const onOver = (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target.closest('a,button,.project,.cert,.skill,.mini');
    if (el === hovered) return;
    // Moving back out of a button into its surrounding card is not a new hover.
    const leaving = el && hovered && el.contains(hovered);
    hovered = el;
    if (!el || leaving || el.matches('.node-btn')) return;
    play(el.matches('.project') ? 'project' : 'hover');
  };
  const onSection = () => play('transition');
  const onVisibility = () => {
    if (!ctx || !state.enabled) return;
    if (document.hidden) sleep(0.15); else wake();
  };
  // Some mobile browsers interrupt audio (calls, app switching); resume on the next touch.
  const onDown = () => { if (ctx && state.enabled && ctx.state !== 'running') ctx.resume(); };
  window.addEventListener('click', onClick);
  window.addEventListener('pointerover', onOver, { passive: true });
  window.addEventListener('section', onSection);
  window.addEventListener('pointerdown', onDown, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);
  return () => {
    window.removeEventListener('click', onClick);
    window.removeEventListener('pointerover', onOver);
    window.removeEventListener('section', onSection);
    window.removeEventListener('pointerdown', onDown);
    document.removeEventListener('visibilitychange', onVisibility);
  };
}
