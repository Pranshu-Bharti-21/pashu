import { LuArrowRight, LuMail } from 'react-icons/lu';
import { heroLabels } from '../data.js';
import { Tilt } from './ui.jsx';

export default function Hero({ homePortrait }) {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="name intro" style={{ '--d': '0ms' }}>Pranshu Bharti</p>
        <h1 id="hero-title">
          {['CODE.', 'BUILD.', 'INNOVATE.'].map((word, i) => (
            <span key={word} className="word intro" style={{ '--d': `${120 + i * 140}ms` }}>{word} </span>
          ))}
        </h1>
        <p className="role intro" style={{ '--d': '560ms' }}>Computer Science Engineer <i>|</i> Software Developer <i>|</i> AI Enthusiast</p>
        <p className="lead intro" style={{ '--d': '660ms' }}>Building intelligent applications, engineering scalable software, exploring cybersecurity, and transforming ideas into real-world technology.</p>
        <div className="actions intro" style={{ '--d': '760ms' }}>
          <Tilt as="a" href="#projects" className="btn primary" magnet={14} max={0}>Explore My Work <LuArrowRight aria-hidden="true" /></Tilt>
          <Tilt as="a" href="#contact" className="btn" magnet={14} max={0}><LuMail aria-hidden="true" /> Contact Me</Tilt>
        </div>
        <ul className="labels" aria-label="Focus areas">
          {heroLabels.map((l, i) => <li key={l} className="intro" style={{ '--d': `${860 + i * 80}ms`, '--i': i }}><span>{l}</span></li>)}
        </ul>
      </div>
      <div className="hero-visual" id="globe-anchor">
        <div className="hero-portrait" id="portrait-home">{homePortrait}</div>
      </div>
      <a className="scroll-cue" href="#about">Scroll</a>
    </section>
  );
}
