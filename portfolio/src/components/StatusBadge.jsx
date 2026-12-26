export default function StatusBadge({ status, tone = 'completed', className = '' }) {
  return (
    <span className={`status-badge status-badge--${tone} ${className}`.trim()}>
      <span className="status-badge-dot" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
