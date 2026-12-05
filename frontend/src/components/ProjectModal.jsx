import { useEffect, useRef } from 'react';
import { FiArrowUpRight, FiX } from 'react-icons/fi';

export default function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!project) return undefined;
    const previousFocus = document.activeElement;
    closeRef.current?.focus();
    const onKeyDown = event => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [project, onClose]);

  if (!project) return null;
  return (
    <div className="overlay" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="project-title">
        <button ref={closeRef} className="close" onClick={onClose} aria-label="Close project details"><FiX aria-hidden="true" /></button>
        <p className="record-label">PROJECT / DETAILS</p>
        <h2 id="project-title">{project.title}</h2>
        <p>{project.full}</p>
        <div className="modal-stack">{project.stack.map(s => <span className="tag" key={s}>{s}</span>)}</div>
        {project.link && <a href={project.link} target="_blank" rel="noreferrer" className="btn btn-outline modal-link">View repository <FiArrowUpRight aria-hidden="true" /></a>}
      </section>
    </div>
  );
}