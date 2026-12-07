import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import type { ToastMessage } from '../types/library';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 flex flex-col gap-3 max-w-md w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const isWarning = toast.tone === 'warning';
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto animate-toast rounded-lg border bg-surface/95 backdrop-blur-sm px-4 py-3.5 shadow-[0_12px_30px_-8px_rgba(43,42,41,0.22)] flex items-start justify-between gap-3 text-sm ${
              isWarning
                ? 'border-ochre/65'
                : 'border-ochre/45'
            }`}
          >
            <div className="flex items-start gap-3 min-w-0">
              <span
                aria-hidden="true"
                className="h-7 w-7 rounded-full flex items-center justify-center shrink-0 bg-ochre/15 text-ochre-dark"
              >
                {isWarning ? (
                  <AlertCircle className="h-4 w-4" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
              </span>
              <span className="leading-snug font-medium text-ink pt-0.5">
                {toast.text}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Закрыть уведомление"
              className="h-7 w-7 rounded-md flex items-center justify-center text-muted hover:text-ochre hover:bg-sand transition-colors shrink-0"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
