import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { getFriendlyErrorMessage } from '../firebase/config';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('EduFin ErrorBoundary caught:', error, info);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      const friendly = getFriendlyErrorMessage(this.state.error);
      return (
        <div className="min-h-screen bg-[var(--bg-secondary)] flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-lg m3-card p-6 sm:p-8">
            <div className="flex items-center gap-3 mb-4">
              <AlertCircle
                className="w-6 h-6 shrink-0"
                style={{ color: 'var(--semantic-error-text)' }}
              />
              <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
                Something went wrong
              </h1>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">{friendly}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="m3-btn-primary inline-flex items-center gap-2 px-5 py-2.5 min-h-[48px] sm:min-h-[40px] text-sm font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
