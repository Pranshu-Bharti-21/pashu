/* Progress reflects real work: web fonts and the portrait. Capped so it never holds the page. */
import { useEffect, useState } from 'react';
import { assets } from '../data.js';

export default function Loader({ onDone }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let done = false;
    let timer;
    const tasks = [document.fonts?.ready ?? Promise.resolve()];
    if (assets.profile) {
      const img = new Image();
      img.src = assets.profile;
      tasks.push(img.decode ? img.decode().catch(() => {}) : Promise.resolve());
    }
    let n = 0;
    tasks.forEach((t) => t.then(() => { n += 1; if (!done) setProgress(n / tasks.length); }));
    const finish = () => {
      if (done) return;
      done = true;
      setProgress(1);
      timer = setTimeout(onDone, 450);
    };
    const cap = setTimeout(finish, 2200);
    Promise.all(tasks).then(finish);
    return () => { done = true; clearTimeout(cap); clearTimeout(timer); };
  }, [onDone]);
  return (
    <div className="loader" role="status">
      <p className="loader-name">PRANSHU BHARTI</p>
      <p>{progress < 1 ? 'INITIALIZING DIGITAL EXPERIENCE' : 'SYSTEM READY'}</p>
      <div className="loader-bar"><i style={{ transform: `scaleX(${Math.max(0.08, progress)})` }} /></div>
    </div>
  );
}
