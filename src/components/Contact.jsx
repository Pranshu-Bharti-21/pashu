import { useState } from 'react';
import { LuCopy, LuGithub, LuLinkedin, LuMail, LuPhone } from 'react-icons/lu';
import { links } from '../data.js';
import { Reveal, ResumeButton, Section, Tilt } from './ui.jsx';

export default function Contact() {
  const [copied, setCopied] = useState('');
  const copy = async () => {
    try { await navigator.clipboard.writeText(links.email); setCopied('Email address copied'); }
    catch { setCopied('Copy not available. Select the address above.'); }
  };
  return (
    <Section id="contact" eyebrow="06 · Contact" title="Let's Build Something Meaningful.">
      <div className="contact">
        <Reveal from="left">
          <p className="lead">Open to Software Engineer, Backend Developer and Full-Stack Developer roles.</p>
          <p className="email">
            <a href={`mailto:${links.email}`}>{links.email}</a>
            <button onClick={copy} aria-label="Copy email address"><LuCopy /></button>
          </p>
          <p className="note" role="status">{copied}</p>
          <p className="phone"><a href={`tel:${links.phone}`}>{links.phoneLabel}</a></p>
          <div className="actions">
            <Tilt as="a" className="btn primary" magnet={12} max={0} href={`mailto:${links.email}`}><LuMail aria-hidden="true" /> Email</Tilt>
            <Tilt as="a" className="btn" magnet={12} max={0} href={`tel:${links.phone}`}><LuPhone aria-hidden="true" /> Call</Tilt>
            <Tilt as="a" className="btn" magnet={12} max={0} href={links.linkedin} target="_blank" rel="noreferrer"><LuLinkedin aria-hidden="true" /> LinkedIn</Tilt>
            <Tilt as="a" className="btn" magnet={12} max={0} href={links.github} target="_blank" rel="noreferrer"><LuGithub aria-hidden="true" /> GitHub</Tilt>
            <ResumeButton />
          </div>
        </Reveal>
        <Reveal from="right">
          <Tilt className="envelope-stage" max={28} aria-hidden="true">
            <div className="orbit" /><div className="orbit o2" />
            <div className="envelope"><div className="back" /><div className="letter">&lt;hello /&gt;</div><div className="front" /><div className="flap" /></div>
          </Tilt>
        </Reveal>
      </div>
    </Section>
  );
}
