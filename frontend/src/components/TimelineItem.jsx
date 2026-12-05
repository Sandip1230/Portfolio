export default function TimelineItem({ date, title, desc }) {
  return (
    <div className="tl-item-v2">
      <span className="tl-date">{date}</span>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}