import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle';
import Magnetic from './Magnetic';

const TABS = [
  { id: 'hero', full: 'Home', short: 'Home' },
  { id: 'about', full: 'About', short: 'About' },
  { id: 'skills', full: 'Skills', short: 'Skills' },
  { id: 'work', full: 'Work', short: 'Work' },
  { id: 'achievements', full: 'Achievements', short: 'Awards' },
  { id: 'experience', full: 'Experience', short: 'Exp' },
];

export default function Navbar() {
  const [active, setActive] = useState(0);
  const [hop, setHop] = useState(12);
  const [nx, setNx] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const pillRef = useRef(null);
  const tabRefs = useRef([]);
  const prev = useRef(0);
  const lock = useRef(false);
  const timer = useRef(null);

  const go = idx => {
    if (idx === prev.current) return;
    setHop(Math.min(8 + Math.abs(idx - prev.current) * 3, 20));
    prev.current = idx;
    setActive(idx);
  };

  const lockScroll = () => {
    lock.current = true;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { lock.current = false; }, 1000);
  };

  // notch/ball x = center of the active tab
  useLayoutEffect(() => {
    const measure = () => {
      const el = tabRefs.current[active];
      if (el) setNx(el.offsetLeft + el.offsetWidth / 2);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(pillRef.current);
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [active]);

  // scroll-spy
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 30);
      if (lock.current) return;
      const line = window.innerHeight * 0.4;
      let idx = 0;
      TABS.forEach((t, i) => {
        const el = document.getElementById(t.id);
        if (el && el.getBoundingClientRect().top <= line) idx = i;
      });
      go(idx);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const onTab = (e, i) => {
    e.preventDefault();
    lockScroll();
    go(i);
    document.getElementById(TABS[i].id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <a href="#hero" className="nav-logo" onClick={e => onTab(e, 0)}>
        Sandip<span className="dot">.</span>
      </a>

      <nav className="nav-pill" ref={pillRef} aria-label="Primary" style={nx == null ? undefined : { '--nx': `${nx}px` }}>
        <span className="nav-glass" />
        <ul className="nav-tabs">
          {TABS.map((t, i) => (
            <li key={t.id}>
              <a
                href={`#${t.id}`}
                ref={el => (tabRefs.current[i] = el)}
                className={i === active ? 'active' : ''}
                onClick={e => onTab(e, i)}
              >
                <span className="t-full">{t.full}</span>
                <span className="t-short">{t.short}</span>
              </a>
            </li>
          ))}
        </ul>
        <span className="nav-ball" aria-hidden="true">
          <span className="ball-core" key={active} style={{ '--hop': `${hop}px` }} />
        </span>
      </nav>

      <div className="nav-right">
        <ThemeToggle />
        <Magnetic strength={14}>
          <a href="#contact" className="nav-cta" onClick={lockScroll}>Let's Talk</a>
        </Magnetic>
      </div>
    </header>
  );
}