import React from 'react';

export const InvoiceDetailSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Đang tải chi tiết hóa đơn"
      className="w-full max-w-6xl mx-auto flex flex-col gap-6 animate-pulse"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <div className="h-4 w-48 rounded-xs bg-surface-muted/80" />
          <div className="h-4 w-32 rounded-xs bg-surface-muted/70" />
        </div>
        <div className="flex items-center justify-between gap-4 pt-1">
          <div className="space-y-2">
            <div className="h-8 w-56 rounded-sm bg-surface-muted" />
            <div className="h-4 w-72 rounded-xs bg-surface-muted/70" />
          </div>
          <div className="h-7 w-24 rounded-pill bg-surface-muted/80" />
        </div>
      </div>

      <div className="bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((col) => (
          <div key={col} className="space-y-2">
            <div className="h-3.5 w-24 rounded-xs bg-surface-muted/70" />
            <div className="h-4 w-36 rounded-xs bg-surface-muted" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-surface-card border border-border-subtle rounded-lg p-6 shadow-soft-xs space-y-4">
            <div className="h-5 w-48 rounded-xs bg-surface-muted" />
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-12 w-full rounded-xs bg-surface-muted/60" />
            ))}
          </div>

          <div className="bg-surface-card border border-border-subtle rounded-lg p-6 shadow-soft-xs space-y-4">
            <div className="h-5 w-52 rounded-xs bg-surface-muted" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="h-44 rounded-lg bg-surface-muted/60" />
              <div className="h-44 rounded-lg bg-surface-muted/60" />
            </div>
            <div className="h-28 rounded-lg bg-surface-muted/50" />
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-surface-card border border-border-subtle rounded-lg p-6 shadow-soft-xs space-y-4">
            <div className="h-5 w-44 rounded-xs bg-surface-muted" />
            <div className="h-24 w-full rounded-sm bg-surface-muted/60" />
            <div className="h-11 w-full rounded-sm bg-surface-muted" />
            <div className="h-24 w-full rounded-sm bg-surface-muted/50" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceDetailSkeleton;
