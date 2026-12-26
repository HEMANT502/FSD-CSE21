import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleReload = this.handleReload.bind(this);
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('Portfolio runtime error caught by ErrorBoundary:', error, info);
    }
  }

  handleReload() {
    this.setState({ hasError: false });
    window.location.reload();
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="error-boundary-shell" role="alert">
        <div className="glass-card error-boundary-card">
          <div className="modal-icon-badge" aria-hidden="true">
            <AlertTriangle size={22} />
          </div>
          <h1 className="modal-title" style={{ paddingRight: 0 }}>
            Something went wrong
          </h1>
          <p className="modal-text">
            An unexpected rendering issue occurred. Please reload the page to restore the
            portfolio.
          </p>
          <button type="button" className="btn btn-primary btn-sm" onClick={this.handleReload}>
            <RotateCcw size={15} aria-hidden="true" />
            <span>Reload Page</span>
          </button>
        </div>
      </div>
    );
  }
}
