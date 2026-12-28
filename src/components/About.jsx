import { LuCalendar, LuGraduationCap, LuMapPin, LuSchool } from 'react-icons/lu';
import { summary } from '../data.js';
import Terminal from './Terminal.jsx';
import { Reveal, Section, Tilt } from './ui.jsx';

const facts = [
  [LuGraduationCap, 'Degree', 'B.Tech Computer Science and Engineering'],
  [LuSchool, 'University', 'Parul University'],
  [LuCalendar, 'Years', '2023–2027 (Expected)'],
  [LuMapPin, 'Location', 'Vadodara, Gujarat'],
];

export default function About({ aboutPortrait }) {
  return (
    <Section id="about" eyebrow="01 · About" title="Beyond the Code">
      <div className="about">
        <div className="about-text">
          <Reveal delay={100}><p className="summary">{summary}</p></Reveal>
          <ul className="facts">
            {facts.map(([Icon, k, v], i) => (
              <li key={k}>
                <Reveal delay={i * 90}>
                  <Tilt className="glass fact">
                    <Icon aria-hidden="true" /><span>{k}</span><strong>{v}</strong>
                  </Tilt>
                </Reveal>
              </li>
            ))}
          </ul>
          <Reveal delay={150}><Terminal /></Reveal>
        </div>
        <div className="about-slot" id="portrait-about">{aboutPortrait}</div>
      </div>
    </Section>
  );
}
