import { LuCar, LuCloudRain, LuGithub, LuShieldCheck, LuWind } from 'react-icons/lu';
import { links, projects } from '../data.js';
import { Reveal, Section, Tilt } from './ui.jsx';

function ArkaVisual() {
  return (
    <div className="preview arka" role="img" aria-label="Concept illustration of an insurance risk dashboard with weather, air quality and traffic signals">
      <div className="bar"><i /><i /><i /><span>arka · risk console</span></div>
      <div className="tiles">
        {[[LuCloudRain, 'Weather'], [LuWind, 'AQI'], [LuCar, 'Traffic']].map(([Icon, t], i) => (
          <div className="tile" key={t}>
            <Icon /><span>{t}</span>
            <div className="meter">{Array.from({ length: 10 }, (_, j) => <b key={j} style={{ '--i': j + i * 3 }} />)}</div>
          </div>
        ))}
      </div>
      <div className="arka-mid">
        <div className="panel">
          <h4>Air quality bands</h4>
          <div className="aqi"><i /><i /><i /><i /><i /><b /></div>
          <h4>Traffic</h4>
          <svg viewBox="0 0 160 56" className="roads">
            <path d="M0 14H60L84 42H160" /><path d="M0 44H40L72 14H160" />
            <path d="M0 14H60L84 42H160" className="cars" /><path d="M0 44H40L72 14H160" className="cars alt" />
          </svg>
        </div>
        <div className="panel">
          <h4>Prediction model</h4>
          <svg viewBox="0 0 160 90" className="predict">
            <path d="M4 70 L24 58 L44 64 L64 44 L84 50 L100 36" className="actual" />
            <path d="M100 36 L122 40 L140 24 L156 28" className="forecast" />
            <path d="M100 36 L122 30 L140 10 L156 12 L156 46 L140 40 L122 50 Z" className="band" />
          </svg>
          <span className="legend">income trend · forecast</span>
        </div>
      </div>
      <div className="arka-main">
        <svg viewBox="0 0 120 80" className="gauge">
          <path d="M12 70a48 48 0 0 1 96 0" fill="none" strokeWidth="9" className="gauge-track" />
          <path d="M12 70a48 48 0 0 1 96 0" fill="none" stroke="url(#g)" strokeWidth="9" className="gauge-fill" pathLength="100" />
          <line x1="60" y1="70" x2="60" y2="34" strokeWidth="2" className="needle" />
          <defs><linearGradient id="g"><stop className="g-from" /><stop offset="1" className="g-to" /></linearGradient></defs>
          <text x="60" y="79" textAnchor="middle" className="gauge-label" fontSize="7">RISK ASSESSMENT</text>
        </svg>
        <div className="protect"><LuShieldCheck /><span>Income protection</span></div>
      </div>
    </div>
  );
}

function AstraVisual() {
  const layers = [[40, [50, 90, 130]], [100, [30, 70, 110, 150]], [160, [60, 120]]];
  const tools = [['Web search', 40], ['SQL', 90], ['Python', 140]];
  return (
    <div className="preview astra" role="img" aria-label="Concept illustration of an AI agent reasoning over a network and calling search, SQL and Python tools">
      <div className="bar"><i /><i /><i /><span>astra · agent command center</span></div>
      <svg viewBox="0 0 400 180">
        {layers.slice(0, -1).map(([x, ys], l) => ys.map((y) => layers[l + 1][1].map((y2) => <line key={`${x}-${y}-${y2}`} x1={x} y1={y} x2={layers[l + 1][0]} y2={y2} className="synapse" />)))}
        {layers.map(([x, ys], l) => ys.map((y, i) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" className="neuron" style={{ '--i': l * 2 + i }} />))}
        <line x1="165" y1="90" x2="200" y2="90" className="wire" />
        {tools.map(([n, y], i) => (
          <g key={n}>
            <path d={`M262 90 C290 90 280 ${y} 306 ${y}`} className="wire" style={{ '--i': i }} fill="none" />
            <circle r="3.5" className="packet"><animateMotion dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" path={`M262 90 C290 90 280 ${y} 306 ${y}`} /></circle>
            <rect x="306" y={y - 15} width="84" height="30" rx="8" className="node" />
            <text x="348" y={y + 4} textAnchor="middle">{n}</text>
          </g>
        ))}
        <circle cx="231" cy="90" r="42" className="core-pulse" />
        <circle cx="231" cy="90" r="31" className="node" />
        <text x="231" y="94" textAnchor="middle" className="core">ReAct</text>
      </svg>
      <ol className="flow">{['Reason', 'Act', 'Observe', 'Log'].map((n, i) => <li key={n} style={{ '--i': i }}>{n}</li>)}</ol>
      <pre aria-hidden="true">{['> thought: plan the next step', '> action: call a tool', '> observation: read the result', '> trajectory logged to SQLite'].map((l, i) => <span key={l} style={{ '--i': i }}>{l}</span>)}</pre>
    </div>
  );
}

const visuals = { arka: ArkaVisual, astra: AstraVisual };

export default function Projects() {
  return (
    <Section id="projects" eyebrow="03 · Projects" title="Things I've Built">
      {projects.map((p, i) => {
        const Visual = visuals[p.id];
        return (
          <article key={p.id} className={`project glass ${i % 2 ? 'flip' : ''}`}>
            <Reveal from={i % 2 ? 'right' : 'left'}>
              <Tilt max={6}><Visual /></Tilt>
              <p className="note">Concept illustration, not a product screenshot</p>
            </Reveal>
            <Reveal delay={120}>
              <h3>{p.name}</h3>
              <p>{p.description}</p>
              <ul className="features">{p.features.map((f, j) => <li key={f} style={{ '--i': j }}>{f}</li>)}</ul>
              <ul className="chips" aria-label="Technology stack">{p.tech.map((t) => <li key={t}>{t}</li>)}</ul>
              <Tilt as="a" className="btn" magnet={10} max={0} href={p.repo || links.github} target="_blank" rel="noreferrer">
                <LuGithub aria-hidden="true" /> {p.repo ? 'View on GitHub' : 'GitHub profile'}
              </Tilt>
              {!p.repo && <p className="note">Repository link coming soon</p>}
            </Reveal>
          </article>
        );
      })}
    </Section>
  );
}
