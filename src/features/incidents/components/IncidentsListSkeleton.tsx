import React from 'react';

export const IncidentsListSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-label="Đang tải danh sách sự cố"
      className="w-full flex flex-col gap-5 animate-pulse"
    >
      <div className="flex flex-col gap-2">
        <div className="h-4 w-32 rounded-xs bg-surface-muted/70" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-8 w-52 rounded-sm bg-surface-muted/80" />
            <div className="h-4 w-72 max-w-full rounded-xs bg-surface-muted/60" />
          </div>
          <div className="h-10 w-32 rounded-md bg-surface-muted/70" />
        </div>
      </div>

      <div className="h-14 w-full rounded-lg bg-brand-50/70 border border-settled-border" />

      <div className="w-full bg-surface-card border border-border-subtle rounded-lg p-4 shadow-soft-xs flex flex-col xl:flex-row gap-3">
        <div className="h-10 w-full xl:flex-1 rounded-sm bg-surface-muted/60" />
        <div className="h-10 w-full xl:w-[520px] rounded-md bg-surface-muted/60" />
      </div>

      <div className="flex flex-col gap-3.5">
        {[1, 2, 3].map((index) => (
          <div
            key={index}
            className="bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex-1 space-y-2.5">
              <div className="h-5 w-72 max-w-full rounded-xs bg-surface-muted/80" />
              <div className="h-4 w-80 max-w-full rounded-xs bg-surface-muted/60" />
              <div className="h-3.5 w-48 max-w-full rounded-xs bg-surface-muted/50" />
            </div>
            <div className="h-9 w-36 rounded-md bg-surface-muted/70" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default IncidentsListSkeleton;
