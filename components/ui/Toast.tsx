'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { cn } from '@/lib/utils';

// ── Types ─────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

interface ToastContextValue {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => string;
  removeToast: (id: string) => void;
  success: (title: string, description?: string) => string;
  error: (title: string, description?: string) => string;
  info: (title: string, description?: string) => string;
}

// ── Icons ─────────────────────────────────────────────────────────────

const iconMap: Record<ToastType, React.FC<{ className?: string }>> = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
};

const typeBorderClasses: Record<ToastType, string> = {
  success: 'border-l-success-500',
  error: 'border-l-danger-500',
  info: 'border-l-info-500',
};

const typeIconClasses: Record<ToastType, string> = {
  success: 'text-success-500',
  error: 'text-danger-500',
  info: 'text-info-500',
};

// ── Context ───────────────────────────────────────────────────────────

const ToastContext = createContext<ToastContextValue | null>(null);

let toastCounter = 0;
function generateId(): string {
  toastCounter += 1;
  return `toast-${toastCounter}-${Date.now()}`;
}

// ── Provider ──────────────────────────────────────────────────────────

export interface ToastProviderProps {
  children: ReactNode;
  /** Maximum number of visible toasts (default: 5) */
  maxToasts?: number;
  /** Default auto-dismiss duration in ms (default: 5000) */
  defaultDuration?: number;
}

const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  maxToasts = 5,
  defaultDuration = 5000,
}) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const addToast = useCallback(
    (toast: Omit<Toast, 'id'>): string => {
      const id = generateId();
      const duration = toast.duration ?? defaultDuration;
      const newToast: Toast = { ...toast, id };

      setToasts((prev) => {
        const updated = [...prev, newToast];
        // Limit toasts
        if (updated.length > maxToasts) {
          const removed = updated.splice(0, updated.length - maxToasts);
          removed.forEach((t) => {
            const timer = timersRef.current.get(t.id);
            if (timer) {
              clearTimeout(timer);
              timersRef.current.delete(t.id);
            }
          });
        }
        return updated;
      });

      // Auto-dismiss
      if (duration > 0) {
        const timer = setTimeout(() => {
          removeToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [defaultDuration, maxToasts, removeToast],
  );

  const success = useCallback(
    (title: string, description?: string) =>
      addToast({ type: 'success', title, description }),
    [addToast],
  );

  const error = useCallback(
    (title: string, description?: string) =>
      addToast({ type: 'error', title, description }),
    [addToast],
  );

  const info = useCallback(
    (title: string, description?: string) =>
      addToast({ type: 'info', title, description }),
    [addToast],
  );

  return (
    <ToastContext.Provider
      value={{ toasts, addToast, removeToast, success, error, info }}
    >
      {children}

      {/* Toast container — fixed top-right */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed right-4 top-4 z-[100] flex flex-col gap-2 pointer-events-none"
      >
        {toasts.map((toast) => {
          const Icon = iconMap[toast.type];
          return (
            <div
              key={toast.id}
              role="alert"
              className={cn(
                'pointer-events-auto flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-4 shadow-elevated',
                'animate-slide-in-right min-w-[300px] max-w-[400px]',
                'border-l-4',
                typeBorderClasses[toast.type],
              )}
            >
              <Icon
                className={cn('h-5 w-5 flex-shrink-0 mt-0.5', typeIconClasses[toast.type])}
                aria-hidden="true"
              />

              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-neutral-900">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-sm text-neutral-500">{toast.description}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                className="focus-ring -mr-1 -mt-1 inline-flex items-center justify-center rounded-lg p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors duration-150 flex-shrink-0"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

ToastProvider.displayName = 'ToastProvider';

// ── Hook ──────────────────────────────────────────────────────────────

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a <ToastProvider>');
  }
  return ctx;
}

export { ToastProvider };
export default ToastProvider;
