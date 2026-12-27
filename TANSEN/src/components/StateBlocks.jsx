import { AlertTriangle, Music, RotateCcw } from 'lucide-react';

export function ErrorState({ title = 'Something went wrong', message, onRetry, retryLabel = 'Retry' }) {
  return (
    <div className="state-box" role="alert">
      <div className="state-box-icon" style={{ color: 'var(--color-danger)' }}>
        <AlertTriangle size={22} />
      </div>
      <h3 style={{ fontSize: '1.05rem' }}>{title}</h3>
      {message && (
        <p className="text-sm text-secondary" style={{ maxWidth: 460 }}>
          {message}
        </p>
      )}
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          <RotateCcw size={14} /> {retryLabel}
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon = Music, title, message, action }) {
  return (
    <div className="state-box">
      <div className="state-box-icon">
        <Icon size={22} />
      </div>
      <h3 style={{ fontSize: '1.05rem' }}>{title}</h3>
      {message && (
        <p className="text-sm text-secondary" style={{ maxWidth: 460 }}>
          {message}
        </p>
      )}
      {action}
    </div>
  );
}

export function TrackSkeletonGrid({ count = 6 }) {
  return (
    <div className="track-grid" aria-busy="true" aria-label="Loading tracks">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="track-card">
          <div className="skeleton" style={{ height: 120 }} />
          <div className="skeleton" style={{ height: 18, width: '78%' }} />
          <div className="skeleton" style={{ height: 14, width: '48%' }} />
          <div className="skeleton" style={{ height: 34, width: '100%' }} />
        </div>
      ))}
    </div>
  );
}
