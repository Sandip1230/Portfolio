import { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';

const TABS = [
  { id: 'hero', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

export default function Navbar() {
  const [active, setActive] = useState('hero');

  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      const current = [...TABS].reverse().find(tab => {
        const section = document.getElementById(tab.id);
        return section && section.getBoundingClientRect().top <= line;
      });
      if (current) setActive(current.id);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="nav">
      <a href="#hero" className="nav-logo" aria-label="Sandip Maitra, home">
        SM <span>/ PORTFOLIO</span>
      </a>
      <nav className="nav-pill" aria-label="Primary">
        <ul className="nav-tabs">
          {TABS.map(tab => (
            <li key={tab.id}>
              <a href={`#${tab.id}`} className={tab.id === active ? 'active' : ''} aria-current={tab.id === active ? 'location' : undefined}>
                {tab.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="nav-right">
        <ThemeToggle />
        <a href="#contact" className="nav-cta">Let's talk <span aria-hidden="true">↗</span></a>
      </div>
    </header>
  );
}