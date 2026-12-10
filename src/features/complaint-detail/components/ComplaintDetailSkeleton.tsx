import React from 'react';

const SidebarCardSkeleton: React.FC = () => (
  <div className="bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs space-y-4">
    <div className="h-5 w-40 rounded-sm bg-surface-muted/80" />
    <div className="space-y-3">
      {[1, 2, 3, 4].map((idx) => (
        <div key={idx} className="flex justify-between gap-3">
          <div className="h-4 w-24 rounded-xs bg-surface-muted/60" />
          <div className="h-4 w-32 rounded-xs bg-surface-muted/70" />
        </div>
      ))}
    </div>
  </div>
);

/**
 * Loading skeleton matching the 2-column complaint detail layout.
 */
export const ComplaintDetailSkeleton: React.FC = () => (
  <div
    role="status"
    aria-label="Đang tải chi tiết khiếu nại"
    className="w-full flex flex-col gap-5 animate-pulse"
  >
    <div className="flex flex-col gap-2.5">
      <div className="h-4 w-72 max-w-full rounded-xs bg-surface-muted/70" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-52 rounded-sm bg-surface-muted/80" />
          <div className="h-6 w-28 rounded-xs bg-surface-muted/70" />
          <div className="h-6 w-32 rounded-pill bg-surface-muted/70" />
        </div>
        <div className="h-6 w-48 rounded-sm bg-surface-muted/60" />
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-8 bg-surface-card border border-border-subtle rounded-lg p-6 shadow-soft-xs space-y-6">
        <div className="h-6 w-44 rounded-sm bg-surface-muted/80" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div key={idx} className="space-y-1.5">
              <div className="h-3.5 w-28 rounded-xs bg-surface-muted/60" />
              <div className="h-5 w-44 max-w-full rounded-xs bg-surface-muted/80" />
            </div>
          ))}
        </div>
        <div className="h-28 w-full rounded-md bg-surface-muted/60" />
      </div>
      <div className="lg:col-span-4 flex flex-col gap-5">
        <SidebarCardSkeleton />
        <SidebarCardSkeleton />
      </div>
    </div>
  </div>
);

export default ComplaintDetailSkeleton;
