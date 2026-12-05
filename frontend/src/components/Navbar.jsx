import { useEffect, useState } from 'react';
import ThemeToggle from './ThemeToggle';

const TABS = [
  { id: 'hero', label: 'Home' },
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
];

function handleSameSectionClick(event, id) {
  const hasModifier = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  if (event.button !== 0 || hasModifier || window.location.hash !== `#${id}`) return;

  const section = document.getElementById(id);
  if (!section) return;

  event.preventDefault();
  section.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  });
}

export default function Navbar() {
  const [active, setActive] = useState('hero');

  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      const current = TABS.map(tab => {
        const section = document.getElementById(tab.id);
        return section ? { id: tab.id, top: section.getBoundingClientRect().top } : null;
      })
        .filter(tab => tab && tab.top <= line)
        .sort((a, b) => b.top - a.top)[0];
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
              <a
                href={`#${tab.id}`}
                onClick={event => handleSameSectionClick(event, tab.id)}
                className={tab.id === active ? 'active' : ''}
                aria-current={tab.id === active ? 'location' : undefined}
              >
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