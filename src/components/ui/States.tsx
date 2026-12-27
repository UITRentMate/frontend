import type { LoadingStateProps, StatePanelProps } from '@/types/ui.types';

export function LoadingState({ label = 'Đang tải…' }: LoadingStateProps) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-16 text-muted">
      <span className="size-5 animate-spin rounded-full border-2 border-line-strong border-t-brand" />
      {label}
    </div>
  );
}

export function EmptyState(props: StatePanelProps) {
  return <Panel {...props} />;
}

export function ErrorState({
  title = 'Đã có lỗi xảy ra',
  actionLabel = 'Thử lại',
  ...rest
}: Partial<StatePanelProps>) {
  return <Panel title={title} actionLabel={actionLabel} {...rest} tone="error" />;
}

function Panel({
  title,
  message,
  actionLabel,
  onAction,
  tone,
}: StatePanelProps & { tone?: 'error' }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : undefined}
      className={`rounded-xl border p-8 text-center ${
        tone === 'error' ? 'border-red-300 bg-red-50' : 'border-line-strong bg-white'
      }`}
    >
      <p className="font-semibold">{title}</p>
      {message && <p className="mx-auto mt-1 max-w-md text-sm text-muted">{message}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-brand hover:underline"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
