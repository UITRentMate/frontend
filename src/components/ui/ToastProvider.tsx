import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'error' | 'warning' | 'info';

export interface ToastOptions {
  tone?: ToastTone;
  message: string;
  durationMs?: number;
}

interface ToastItem {
  id: string;
  tone: ToastTone;
  message: string;
  durationMs: number;
}

export interface ToastApi {
  show: (options: ToastOptions) => void;
  success: (message: string, durationMs?: number) => void;
  error: (message: string, durationMs?: number) => void;
  warning: (message: string, durationMs?: number) => void;
  info: (message: string, durationMs?: number) => void;
  dismiss: (id: string) => void;
}

const DEFAULT_DURATION_MS: Record<ToastTone, number> = {
  success: 4000,
  info: 4000,
  warning: 6000,
  error: 6000,
};

const MAX_VISIBLE_TOASTS = 4;

const TONE_STYLES: Record<
  ToastTone,
  { container: string; iconWrap: string; icon: React.ComponentType<{ className?: string }> }
> = {
  success: {
    container: 'border-emerald-200 bg-white text-text-primary',
    iconWrap: 'bg-emerald-50 text-secondary-700 border-emerald-200',
    icon: CheckCircle2,
  },
  error: {
    container: 'border-danger-border bg-white text-text-primary',
    iconWrap: 'bg-danger-soft text-danger border-danger-border',
    icon: AlertCircle,
  },
  warning: {
    container: 'border-warning-border bg-white text-text-primary',
    iconWrap: 'bg-warning-soft text-warning-text border-warning-border',
    icon: AlertTriangle,
  },
  info: {
    container: 'border-brand-200 bg-white text-text-primary',
    iconWrap: 'bg-brand-50 text-brand-600 border-brand-200',
    icon: Info,
  },
};

const noop = () => {};
const fallbackToastApi: ToastApi = {
  show: noop,
  success: noop,
  error: noop,
  warning: noop,
  info: noop,
  dismiss: noop,
};

const ToastContext = createContext<ToastApi>(fallbackToastApi);

let nextToastSeq = 0;

interface ToastCardProps {
  item: ToastItem;
  onDismiss: (id: string) => void;
}

function ToastCard({ item, onDismiss }: ToastCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const paused = isHovered || isFocused;
  const remainingRef = useRef(item.durationMs);
  const startedAtRef = useRef<number>(0);

  useEffect(() => {
    if (paused) return;
    startedAtRef.current = Date.now();
    const timer = window.setTimeout(() => {
      onDismiss(item.id);
    }, Math.max(remainingRef.current, 250));
    return () => {
      window.clearTimeout(timer);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
    };
  }, [paused, item.id, onDismiss]);

  const tone = TONE_STYLES[item.tone];
  const IconComp = tone.icon;
  const isUrgent = item.tone === 'error' || item.tone === 'warning';

  return (
    <div
      role={isUrgent ? 'alert' : 'status'}
      aria-live={isUrgent ? 'assertive' : 'polite'}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
      className={`toast-enter pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border px-4 py-3 shadow-soft-md ${tone.container}`}
    >
      <span
        aria-hidden="true"
        className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-sm border ${tone.iconWrap}`}
      >
        <IconComp className="size-4" />
      </span>
      <p className="min-w-0 flex-1 text-sm leading-5 font-medium text-text-primary">
        {item.message}
      </p>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Đóng thông báo"
        className="mt-0.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-sm text-text-muted transition-colors hover:bg-canvas hover:text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const show = useCallback(({ tone = 'info', message, durationMs }: ToastOptions) => {
    const trimmed = message.trim();
    if (!trimmed) return;
    nextToastSeq += 1;
    const id = `toast-${nextToastSeq}`;
    const resolvedDuration = durationMs ?? DEFAULT_DURATION_MS[tone];
    setToasts((prev) => {
      const next = [...prev, { id, tone, message: trimmed, durationMs: resolvedDuration }];
      return next.length > MAX_VISIBLE_TOASTS ? next.slice(next.length - MAX_VISIBLE_TOASTS) : next;
    });
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (message, durationMs) => show({ tone: 'success', message, durationMs }),
      error: (message, durationMs) => show({ tone: 'error', message, durationMs }),
      warning: (message, durationMs) => show({ tone: 'warning', message, durationMs }),
      info: (message, durationMs) => show({ tone: 'info', message, durationMs }),
      dismiss,
    }),
    [show, dismiss],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        role="region"
        aria-label="Thông báo hệ thống"
        className="pointer-events-none fixed top-20 right-4 z-[80] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:right-6"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  return useContext(ToastContext);
}

export default ToastProvider;
