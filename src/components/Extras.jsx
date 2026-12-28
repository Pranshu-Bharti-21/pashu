import { useEffect, useState } from 'react';
import { LuArrowUp } from 'react-icons/lu';

export default function Extras() {
  const [top, setTop] = useState(false);
  useEffect(() => {
    const on = () => setTop(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div className="extras">
      <button type="button" className={`totop ${top ? 'show' : ''}`} aria-label="Back to top" tabIndex={top ? 0 : -1} onClick={() => window.scrollTo({ top: 0 })}>
        <LuArrowUp />
      </button>
    </div>
  );
}
