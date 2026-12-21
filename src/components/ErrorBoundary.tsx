import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { FirestoreErrorInfo } from '../lib/firestore-errors';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  parsedInfo: FirestoreErrorInfo | null;
}

function tryParseFirestoreError(message: string): FirestoreErrorInfo | null {
  try {
    const parsed = JSON.parse(message) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed === 'object' && 'operationType' in parsed && 'error' in parsed) {
      return parsed as FirestoreErrorInfo;
    }
    return null;
  } catch {
    return null;
  }
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      message: '',
      parsedInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
      parsedInfo: tryParseFirestoreError(error.message),
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      message: '',
      parsedInfo: null,
    });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { parsedInfo, message } = this.state;

    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-semibold text-slate-900">
                {parsedInfo ? 'Firestore Permission or Operation Error' : 'Application Error'}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                {parsedInfo ? parsedInfo.error : message}
              </p>

              {parsedInfo && (
                <div className="mt-4 border-t border-slate-200 pt-4 space-y-2 text-xs font-mono text-slate-700">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Operation</span>
                    <span>{parsedInfo.operationType}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Path</span>
                    <span>{parsedInfo.path ?? 'n/a'}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Signed-in UID</span>
                    <span>{parsedInfo.authInfo.userId ?? 'unauthenticated'}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">Email Verified</span>
                    <span>{String(parsedInfo.authInfo.emailVerified ?? false)}</span>
                  </div>
                </div>
              )}

              <div className="mt-6 flex items-center gap-3">
                <button
                  type="button"
                  onClick={this.handleReset}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Reset View</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
