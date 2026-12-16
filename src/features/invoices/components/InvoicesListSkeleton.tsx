import React from 'react';

export const InvoicesListSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-label="Đang tải danh sách hóa đơn"
      className="w-full flex flex-col gap-5 animate-pulse"
    >
      <div className="flex flex-col gap-2">
        <div className="h-4 w-32 rounded-xs bg-surface-muted/70" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-8 w-56 rounded-sm bg-surface-muted/80" />
            <div className="h-4 w-80 max-w-full rounded-xs bg-surface-muted/60" />
          </div>
          <div className="h-10 w-48 rounded-sm bg-surface-muted/70" />
        </div>
      </div>

      <div className="w-full bg-surface-card border border-border-subtle rounded-lg p-4 shadow-soft-xs flex flex-col xl:flex-row gap-3">
        <div className="h-11 flex-1 rounded-sm bg-surface-muted/60" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 xl:w-[600px]">
          <div className="h-11 rounded-sm bg-surface-muted/60" />
          <div className="h-11 rounded-sm bg-surface-muted/60" />
          <div className="h-11 rounded-sm bg-surface-muted/60" />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {[1, 2, 3, 4].map((index) => (
          <div
            key={index}
            className="bg-surface-card border border-border-subtle border-l-4 border-l-surface-muted rounded-lg p-5 shadow-soft-xs flex flex-col xl:flex-row xl:items-center justify-between gap-5"
          >
            <div className="flex-1 space-y-2.5">
              <div className="h-5 w-64 max-w-full rounded-xs bg-surface-muted/80" />
              <div className="h-4 w-52 max-w-full rounded-xs bg-surface-muted/60" />
              <div className="h-3.5 w-72 max-w-full rounded-xs bg-surface-muted/50" />
            </div>
            <div className="grid grid-cols-3 gap-6 xl:w-[360px]">
              <div className="h-10 rounded-xs bg-surface-muted/60" />
              <div className="h-10 rounded-xs bg-surface-muted/60" />
              <div className="h-10 rounded-xs bg-surface-muted/60" />
            </div>
            <div className="flex xl:flex-col items-end justify-between gap-3 xl:w-[220px]">
              <div className="h-6 w-28 rounded-pill bg-surface-muted/70" />
              <div className="h-9 w-44 rounded-sm bg-surface-muted/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default InvoicesListSkeleton;
