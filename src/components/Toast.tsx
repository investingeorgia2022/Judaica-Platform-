import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="no-print fixed bottom-20 end-4 z-50 flex w-full max-w-sm flex-col gap-2 md:bottom-6"
    >
      {toasts.map((toast) => {
        const tone =
          toast.variant === 'success'
            ? 'border-emerald-200 bg-white text-slate-900'
            : toast.variant === 'warning'
              ? 'border-amber-200 bg-white text-slate-900'
              : toast.variant === 'error'
                ? 'border-rose-200 bg-white text-slate-900'
                : 'border-indigo-200 bg-white text-slate-900';

        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'warning' || toast.variant === 'error'
              ? AlertTriangle
              : Info;

        const iconColor =
          toast.variant === 'success'
            ? 'text-emerald-600'
            : toast.variant === 'warning'
              ? 'text-amber-600'
              : toast.variant === 'error'
                ? 'text-rose-600'
                : 'text-indigo-600';

        return (
          <div
            key={toast.id}
            role="status"
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-md transition-all duration-200 ${tone}`}
          >
            <div className="flex items-center gap-2.5">
              <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} />
              <p className="text-sm font-medium">{toast.message}</p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
