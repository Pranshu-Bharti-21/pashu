import { useCallback, useEffect, useState } from 'react';
import About from './components/About.jsx';
import Certifications from './components/Certifications.jsx';
import Contact from './components/Contact.jsx';
import Cursor from './components/Cursor.jsx';
import Extras from './components/Extras.jsx';
import Finance from './components/Finance.jsx';
import Hero from './components/Hero.jsx';
import Loader from './components/Loader.jsx';
import Nav from './components/Nav.jsx';
import NeuralGlobe from './components/NeuralGlobe.jsx';
import ParticleField from './components/ParticleField.jsx';
import PortraitTravel from './components/PortraitTravel.jsx';
import Projects from './components/Projects.jsx';
import Skills from './components/Skills.jsx';
import { Portrait } from './components/ui.jsx';
import { trackPointer, useMedia, useReducedMotion } from './lib/motion.js';
import { bindSound } from './lib/sound.js';
import { watchTheme } from './lib/theme.js';

export default function App() {
  const reduced = useReducedMotion();
  const [loading, setLoading] = useState(!reduced);

  const wide = useMedia('(min-width: 901px)');
  const travel = wide && !reduced;
  const done = useCallback(() => setLoading(false), []);

  useEffect(() => trackPointer(), []);
  useEffect(() => bindSound(), []);
  useEffect(() => watchTheme(), []);
  useEffect(() => { if (reduced) setLoading(false); }, [reduced]);
  useEffect(() => {
    if (loading) return;
    // Honour a deep link such as /#projects once the page has rendered.
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, [loading]);

  return (
    <div className={loading ? 'app loading' : 'app ready'}>
      <a className="skip" href="#about">Skip to content</a>
      {!reduced && <Loader onDone={done} />}
      <div className="atmosphere" aria-hidden="true" />
      <div className="grid-bg" aria-hidden="true" />
      <ParticleField reduced={reduced} />
      <NeuralGlobe reduced={reduced} />
      <Nav />
      <main>
        <Hero homePortrait={travel ? null : <Portrait label="< developer />" />} />
        <About aboutPortrait={travel ? null : <Portrait label="Vadodara · 2027" />} />
        <Skills />
        <Projects />
        <Finance reduced={reduced} />
        <Certifications />
        <Contact />
      </main>
      {travel && <PortraitTravel />}
      <Extras />
      <Cursor reduced={reduced} />
      <footer>© {new Date().getFullYear()} Pranshu Bharti · Code. Build. Innovate.</footer>
    </div>
  );
}
