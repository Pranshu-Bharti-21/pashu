import { useRef, useState } from 'react';
import { LuAward, LuExpand, LuExternalLink, LuX } from 'react-icons/lu';
import { assets, certificates } from '../data.js';
import { Reveal, Section, Tilt } from './ui.jsx';

export default function Certifications() {
  const dialog = useRef(null);
  const [open, setOpen] = useState(null);
  const show = (c) => { setOpen(c); dialog.current.showModal(); };
  return (
    <Section id="certifications" eyebrow="05 · Credentials" title="Learning & Certifications">
      <div className="certs">
        {certificates.map((c, i) => (
          <Reveal key={c.id} delay={i * 130}>
            <Tilt className="glass cert" max={5}>
              {assets[c.id] ? (
                <button className="thumb" onClick={() => show(c)} aria-label={`Expand certificate: ${c.title}`}>
                  <img src={assets[c.id]} alt={`Certificate: ${c.title}`} loading="lazy" decoding="async" />
                  <span><LuExpand aria-hidden="true" /> Expand</span>
                </button>
              ) : (
                <div className="thumb empty"><LuAward aria-hidden="true" /><p>Certificate image coming soon</p></div>
              )}
              <h3>{c.title}</h3>
              <dl>
                <div><dt>Issuer</dt><dd>{c.issuer}</dd></div>
                {c.details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              {c.badge && (
                <a className="btn small badge" href={c.badge} target="_blank" rel="noreferrer">
                  <LuExternalLink aria-hidden="true" /> Digital badge
                </a>
              )}
            </Tilt>
          </Reveal>
        ))}
      </div>
      <dialog ref={dialog} className="lightbox" aria-label={open?.title || 'Certificate'} onClose={() => setOpen(null)}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}>
        <button className="close" onClick={() => dialog.current.close()} aria-label="Close certificate"><LuX /></button>
        {open && <img src={assets[open.id]} alt={`Certificate: ${open.title}`} />}
      </dialog>
    </Section>
  );
}
