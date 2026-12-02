import React from 'react';
import { AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  declare props: Readonly<ErrorBoundaryProps>;
  declare setState: (state: Partial<ErrorBoundaryState>) => void;
  state: ErrorBoundaryState;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: ''
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.'
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  handleReload = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.reload();
  };

  handleResetAndReload = (): void => {
    try {
      const localKeys = [
        'dhakaiya_layout_config',
        'dhakaiya_pos_products',
        'dhakaiya_smoke_orders',
        'dhakaiya_smoke_coupons',
        'dhakaiya_pos_sales',
        'dhakaiya_pos_movements',
        'dhakaiya_smoke_cart',
        'dhakaiya_smoke_reviews',
        'dhakaiya_smoke_customers',
        'dhakaiya_customer_accounts',
        'dhakaiya_smoke_age_verified'
      ];
      localKeys.forEach((k) => window.localStorage.removeItem(k));

      const sessionKeys = [
        'dhakaiya_active_customer_id',
        'dhakaiya_owner_session_v2'
      ];
      sessionKeys.forEach((k) => window.sessionStorage.removeItem(k));
    } catch {
      // Ignore storage access errors
    }
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-2xl p-6 sm:p-8 text-center space-y-5 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-400 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-xl font-extrabold text-white">Something went wrong</h1>
              <p className="text-xs sm:text-sm text-neutral-400">
                Dhakaiya Smoke ran into an unexpected error. You can reload the page or reset saved browser data to recover cleanly.
              </p>
              {this.state.errorMessage && (
                <p className="text-[11px] font-mono text-red-300/90 bg-red-950/40 border border-red-500/20 rounded-xl p-2.5 mt-3 break-words">
                  {this.state.errorMessage}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reload Store
              </button>
              <button
                type="button"
                onClick={this.handleResetAndReload}
                className="flex-1 py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
                Reset &amp; Recover
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
