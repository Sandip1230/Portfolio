import { useState, useEffect, useCallback } from 'react';
import { FaGithub, FaLinkedinIn } from 'react-icons/fa6';
import { FiArrowDown, FiArrowUpRight, FiAward, FiBookOpen, FiDownload, FiFileText, FiGlobe, FiMail } from 'react-icons/fi';
import Preloader from './components/Preloader';
import Toast from './components/Toast';
import BackToTop from './components/BackToTop';
import Navbar from './components/Navbar';
import ProjectModal from './components/ProjectModal';
import Skills from './components/Skills';
import StackStrip from './components/StackStrip';
import Counter from './components/Counter';
import TiltCard from './components/TiltCard';
import TimelineItem from './components/TimelineItem';

const API_URL = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '');
const trackedPageRoots = new WeakSet();
const trackedSections = new WeakSet();

const MARQUEE_ITEMS = ['React', 'Node.js', 'Express.js', 'MongoDB', 'Socket.io', 'Yjs', 'JavaScript', 'Vite', 'MySQL', 'Git', 'Arduino', 'REST APIs'];

const FALLBACK_PROJECTS = [
  { slug: 'syncspace', title: 'SyncSpace', short: 'Real-time collaborative code editor + whiteboard workspace.', full: 'Developed a real-time collaborative code editor and whiteboard workspace using Socket.io and Yjs for state synchronization, with admin handoff logic and custom room approval interfaces.', stack: ['React', 'Socket.io', 'Yjs', 'Vite'], link: 'https://github.com/Sandip1230' },
  { slug: 'rampage-united', title: 'Rampage United', short: 'Multiplayer typing-speed fighting game with combat mechanics.', full: 'Designed a multiplayer typing-speed fighting game featuring dynamic combat mechanics, weapon stores, and complex character animation systems.', stack: ['React', 'Vite', 'Web Audio API', 'Canvas'], link: 'https://github.com/Sandip1230' },
  { slug: 'vayusetu', title: 'VayuSetu', short: 'AI-powered satellite-based air quality intelligence platform.', full: 'Engineered an AI-powered satellite-based air quality intelligence platform for the Bharatiya Antariksh Hackathon 2026.', stack: ['React', 'Flask', 'Machine Learning'], link: 'https://github.com/Sandip1230' },
  { slug: 'matrixon', title: 'Matrixon', short: 'Web app with an interactive terminal interface and local WebGPU model execution.', full: 'Built a web-based learning application featuring an interactive terminal interface and custom CSS themes; integrated local WebGPU model execution and ping status utilities.', stack: ['Node.js', 'Express', 'WebGPU'], link: 'https://github.com/Sandip1230' },
  { slug: 'forma-ai', title: 'Forma AI', short: 'Full-stack internship project with a modular codebase.', full: 'Configured a full-stack internship project within a modular codebase, managing repository settings and client-side package dependencies.', stack: ['React', 'Node.js', 'Express', 'MongoDB'], link: 'https://github.com/Sandip1230' },
  { slug: 'smart-car', title: 'Shape-Shifting Smart Car Prototype', short: 'Bluetooth-controlled robotic vehicle prototype.', full: 'Constructed a Bluetooth-controlled robotic vehicle, including hardware manifests, wiring blueprints, and Arduino control code.', stack: ['Arduino', 'L293D', 'Bluetooth'], link: 'https://github.com/Sandip1230' },
];

const HOBBIES = ['Programming', 'Gaming', 'Web Development', 'Technology'];

const STATS = [
  { num: '10+', label: 'Projects Built' },
  { num: '5', label: 'Hackathons' },
  { num: '2', label: 'Patent application published' },
  { num: '1', label: 'Certification' },
];

const ACHIEVEMENTS = [
  {
    icon: FiFileText,
    title: 'Published Patent Application',
    date: '10 Apr 2026',
    desc: 'Named inventor on JIS College of Engineering application 202631042826 A, published in the Indian Patent Office Journal.',
    link: 'https://drive.google.com/file/d/1ELgxnbjsgKwSLhV9S1tbEylqSqRhmxnJ/view',
    linkLabel: 'View publication',
  },
  {
    icon: FiAward,
    title: 'Quantumard National Hackathon 2026',
    date: '2026',
    desc: 'Phase 2 prototype-round participant with team PENTABOTs (Team ID QNH023).',
    link: 'https://drive.google.com/file/d/1BPdkNlchOwfNMkPBoQSfJ4lwf4aaBpjv/view',
    linkLabel: 'View certificate',
  },
  {
    icon: FiBookOpen,
    title: 'NPTEL Elite — Programming in Java',
    date: 'Jan–Apr 2026',
    desc: 'Earned the Elite certificate with a consolidated score of 77%.',
    link: 'https://drive.google.com/file/d/1f9VgNzl5SG8NQlL5ZgY5O--HCTsSigcF/view',
    linkLabel: 'View certificate',
  },
  {
    icon: FiGlobe,
    title: 'Bharatiya Antariksh Hackathon',
    date: 'July 2026',
    desc: 'Participant — built VayuSetu, an AI-powered satellite-based air quality intelligence platform.',
  },
];

const EXTRACURRICULARS = [
  'NSS Republic Day',
  'Technical Quiz',
  'CSE Seminar',
  'Poster Making',
  'Annual Sports Meet',
];

const EXPERIENCE = [
  { date: 'Aug 2026 — Present', title: 'Engineering Intern, Axlero Solutions', desc: 'Prepared project presentation scripts and authored mid-month review documentation. Coordinated and scheduled final project review milestones and generated internal corporate notices.' },
  { date: 'Sep 2026 — Present', title: 'B.Tech in Computer Science and Engineering', desc: 'JIS College of Engineering, Kolkata.' },
];

function recordAnalytics(event) {
  fetch(`${API_URL}/api/analytics`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(event),
    keepalive: true,
  }).then(response => {
    if (!response.ok) throw new Error(`Analytics request failed (${response.status})`);
  }).catch(error => {
    console.error('Could not record anonymous portfolio analytics:', error);
  });
}

export default function App() {
  const [projects, setProjects] = useState(FALLBACK_PROJECTS);
  const [modalProject, setModalProject] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState(null);
  const [toast, setToast] = useState(null);
  const closeProjectModal = useCallback(() => setModalProject(null), []);
  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/projects`)
      .then(response => {
        if (!response.ok) throw new Error(`Projects request failed (${response.status})`);
        return response.json();
      })
      .then(data => {
        if (active && Array.isArray(data) && data.length) setProjects(data);
      })
      .catch(error => console.error('Could not load projects:', error));

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!trackedPageRoots.has(document.body)) {
      trackedPageRoots.add(document.body);
      recordAnalytics({ type: 'page' });
    }

    if (!('IntersectionObserver' in window)) return undefined;

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || trackedSections.has(entry.target)) return;
        trackedSections.add(entry.target);
        recordAnalytics({ type: 'section', section: entry.target.dataset.analyticsSection });
      });
    }, { threshold: 0.25 });

    document.querySelectorAll('[data-analytics-section]').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  async function submitContact(e) {
    e.preventDefault();
    setStatus('sending');
    try {
      const res = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(`Contact request failed (${res.status})`);
      setStatus('ok'); setForm({ name: '', email: '', message: '' });
      setToast({ type: 'ok', message: 'Message sent — thanks for reaching out!' });
    } catch (error) {
      console.error('Could not send contact message:', error);
      setStatus('err');
      setToast({ type: 'err', message: 'Something went wrong. Try again in a moment.' });
    }
    setTimeout(() => setToast(null), 4000);
  }

  return (
    <>
      <Preloader />
      <Navbar />

      <main>
        <section className="hero" id="hero" data-analytics-section="hero">
          <div className="page-wrap">
            <div className="release-head">
              <span>PORTFOLIO / OPEN LOG</span>
              <span>FULL-STACK DEVELOPER <i aria-hidden="true" /> KOLKATA, INDIA</span>
            </div>

            <div className="hero-grid">
              <div className="hero-copy">
                <h1>Build log.<br />Open book.</h1>
                <p className="hero-byline"><strong>Sandip Maitra</strong><span>B.Tech CSE student · Full-stack developer</span></p>
                <p className="hero-summary">I build collaborative apps, browser games, and satellite-data platforms with the MERN stack.</p>

                <div className="hero-actions">
                  <a href="#contact" className="btn btn-fill">Hire me <FiArrowUpRight aria-hidden="true" /></a>
                  <a href="#work" className="btn btn-outline">See work <FiArrowDown aria-hidden="true" /></a>
                  <a href="/Sandip_Maitra_CV.pdf" download className="hero-cv-link"><FiDownload aria-hidden="true" /> Download CV</a>
                </div>

                <div className="social-row" aria-label="Social profiles">
                  <a className="social-icon" href="https://github.com/Sandip1230" target="_blank" rel="noreferrer" aria-label="GitHub">
                    <FaGithub aria-hidden="true" />
                  </a>
                  <a className="social-icon" href="https://www.linkedin.com/in/sandip-maitra-20016137a/" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                    <FaLinkedinIn aria-hidden="true" />
                  </a>
                  <a className="social-icon" href="mailto:maitrasandip99@gmail.com" aria-label="Email Sandip">
                    <FiMail aria-hidden="true" />
                  </a>
                </div>
              </div>

              <figure className="hero-photo">
                <img src="/profile.png" alt="Sandip Maitra" />
                <figcaption><span>PROFILE / SANDIP MAITRA</span><span>OPEN TO INTERNSHIPS &amp; COLLABORATION</span></figcaption>
              </figure>
            </div>
          </div>
        </section>

        <StackStrip items={MARQUEE_ITEMS} />

        <section className="section about" id="about" data-analytics-section="about">
          <div className="section-heading">
            <h2>About the builder</h2>
            <span className="record-label">PROFILE / KOLKATA</span>
          </div>
          <div className="about-grid">
            <div>
              <p>I'm a Computer Science and Engineering student who likes shipping things that feel alive — real-time collaboration, animated game combat systems, AI-fused data platforms. Comfortable across the stack, from Socket.io state sync to Arduino wiring.</p>
              <p>Based in Kolkata, India. Currently interning as an Engineering Intern at Axlero Solutions.</p>
              <div className="skill-row" style={{ marginTop: 22 }}>
                {HOBBIES.map(h => <span className="pill" key={h}>{h}</span>)}
              </div>
            </div>
            <dl className="facts-list">
              {STATS.map(s => (
                <div className="fact-row" key={s.label}>
                  <dt>{s.label}</dt>
                  <dd><Counter value={s.num} /></dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="section" id="skills" data-analytics-section="skills">
          <div className="section-heading">
            <h2>What I work with</h2>
            <span className="record-label">TOOLS / TECHNOLOGIES</span>
          </div>
          <Skills />
        </section>

        <section className="section" id="work" data-analytics-section="work">
          <div className="section-heading">
            <h2>Project release notes</h2>
            <p>A running log of work across collaborative software, games, data, and hardware.</p>
          </div>
          <div className="project-log">
            {projects.map((p, index) => (
              <TiltCard key={p.slug} onClick={() => setModalProject(p)}>
                <span className="build-index">BUILD {String(index + 1).padStart(2, '0')}</span>
                <span className="build-content">
                  <strong className="build-title">{p.title}</strong>
                  <span className="build-description">{p.short}</span>
                  <span className="build-stack">{p.stack.slice(0, 4).map(s => <span className="tag" key={s}>{s}</span>)}</span>
                </span>
                <FiArrowUpRight className="build-open" aria-hidden="true" />
              </TiltCard>
            ))}
          </div>
        </section>

        <section className="section" id="achievements" data-analytics-section="achievements">
          <div className="section-heading">
            <h2>Recognitions &amp; milestones</h2>
            <span className="record-label">SELECTED RECORDS</span>
          </div>
          <div className="record-list">
            {ACHIEVEMENTS.map((a, index) => (
              <article className="record-row" key={a.title}>
                <span className="record-label">RECORD {String(index + 1).padStart(2, '0')}</span>
                <time>{a.date}</time>
                <div>
                  <h3><span className="achievement-badge"><a.icon aria-hidden="true" /></span>{a.title}</h3>
                  <p>{a.desc}</p>
                  {a.link && (
                    <a className="achievement-link" href={a.link} target="_blank" rel="noreferrer">
                      {a.linkLabel} <FiArrowUpRight aria-hidden="true" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="section" id="activities" data-analytics-section="activities">
          <div className="section-heading">
            <h2>Extra-curricular activities</h2>
            <span className="record-label">SELECTED ACTIVITIES</span>
          </div>
          <div className="activity-list">
            {EXTRACURRICULARS.map(activity => <span className="pill" key={activity}>{activity}</span>)}
          </div>
        </section>

        <section className="section" id="experience" data-analytics-section="experience">
          <div className="section-heading">
            <h2>Experience &amp; education</h2>
            <span className="record-label">WORK / STUDY</span>
          </div>
          <div className="timeline-v2">
            {EXPERIENCE.map((e, i) => <TimelineItem key={i} date={e.date} title={e.title} desc={e.desc} />)}
          </div>
        </section>

        <section className="section" id="contact" data-analytics-section="contact">
          <div className="section-heading">
            <h2>Let's build something</h2>
            <span className="record-label">CONTACT / OPEN</span>
          </div>

          <div className="contact-card">
            <div className="contact-info">
              <p>Open to internships, collabs, and interesting problems.</p>
              <a className="contact-row" href="mailto:maitrasandip99@gmail.com"><FiMail aria-hidden="true" /> maitrasandip99@gmail.com</a>
              <a className="contact-row" href="https://github.com/Sandip1230" target="_blank" rel="noreferrer"><FaGithub aria-hidden="true" /> github.com/Sandip1230</a>
              <a className="contact-row" href="https://www.linkedin.com/in/sandip-maitra-20016137a/" target="_blank" rel="noreferrer"><FaLinkedinIn aria-hidden="true" /> LinkedIn</a>
            </div>
            <div className="form-side">
              <form className="form" onSubmit={submitContact}>
                <label className="field"><span>Your name</span><input required autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
                <label className="field"><span>Your email</span><input required type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
                <label className="field"><span>Message</span><textarea required rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label>
                <button className="btn btn-fill" disabled={status === 'sending'}>{status === 'sending' ? 'Sending…' : 'Send message'} <FiArrowUpRight aria-hidden="true" /></button>
                {status === 'ok' && <p className="status-msg ok" role="status">Message sent — thanks for reaching out.</p>}
                {status === 'err' && <p className="status-msg err" role="alert">Message not sent. Check your connection and try again.</p>}
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer>© 2026 Sandip Maitra — built with the MERN stack.</footer>

      <ProjectModal project={modalProject} onClose={closeProjectModal} />
      <Toast toast={toast} onClose={closeToast} />
      <BackToTop />
    </>
  );
}