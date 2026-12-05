export default function StackStrip({ items }) {
  return (
    <section className="stack-strip" aria-label="Technology stack">
      <div className="stack-strip-inner">
        {items.map(item => <span key={item} className="stack-item">{item}</span>)}
      </div>
    </section>
  );
}