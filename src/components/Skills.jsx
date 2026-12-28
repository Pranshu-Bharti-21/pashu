import { LuBrainCircuit, LuCloud, LuCodeXml, LuCpu, LuDatabase, LuPanelsTopLeft, LuServer, LuShieldCheck, LuWrench } from 'react-icons/lu';
import { skills } from '../data.js';
import Ecosystem from './Ecosystem.jsx';
import { Reveal, Section, Tilt } from './ui.jsx';

const icons = { code: LuCodeXml, layout: LuPanelsTopLeft, server: LuServer, cpu: LuCpu, brain: LuBrainCircuit, shield: LuShieldCheck, tool: LuWrench, cloud: LuCloud, database: LuDatabase };

export default function Skills() {
  return (
    <Section id="stack" eyebrow="02 · Skills" title="My Technology Stack">
      <Ecosystem />
      <div className="skills">
        {skills.map(([name, icon, items], i) => {
          const Icon = icons[icon];
          return (
            <Reveal key={name} delay={(i % 3) * 110}>
              <Tilt className="glass skill" magnet={8}>
                <div className="skill-head">
                  <span className="skill-icon" style={{ '--i': i }}><Icon aria-hidden="true" /></span>
                  <h3>{name}</h3>
                </div>
                <ul className="chips">{items.map((s) => <li key={s}>{s}</li>)}</ul>
              </Tilt>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
