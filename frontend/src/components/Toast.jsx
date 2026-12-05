export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className={`toast toast-${toast.type}`} role={toast.type === 'err' ? 'alert' : 'status'} aria-live={toast.type === 'err' ? 'assertive' : 'polite'}>
      <span className="toast-icon" aria-hidden="true">{toast.type === 'ok' ? '✓' : '!'}</span>
      <span className="toast-msg">{toast.message}</span>
      <button className="toast-close" onClick={onClose} aria-label="Dismiss notification">Dismiss</button>
    </div>
  );
}