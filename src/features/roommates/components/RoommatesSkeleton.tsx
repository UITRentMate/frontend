import React from 'react';

const CandidateSkeletonCard: React.FC = () => (
  <div className="bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs flex flex-col xl:flex-row xl:items-center justify-between gap-4">
    <div className="flex items-start gap-4 flex-1">
      <div className="w-12 h-12 rounded-md bg-surface-muted/70 shrink-0" />
      <div className="space-y-2 flex-1">
        <div className="h-5 w-56 max-w-full rounded-xs bg-surface-muted/80" />
        <div className="h-4 w-72 max-w-full rounded-xs bg-surface-muted/60" />
        <div className="h-4 w-40 rounded-xs bg-surface-muted/50" />
      </div>
    </div>
    <div className="flex items-center gap-2.5">
      <div className="h-7 w-28 rounded-pill bg-surface-muted/70" />
      <div className="h-9 w-24 rounded-sm bg-surface-muted/60" />
      <div className="h-9 w-28 rounded-sm bg-surface-muted/80" />
    </div>
  </div>
);

/**
 * Loading skeleton matching the roommate finder two-column layout.
 */
export const RoommatesSkeleton: React.FC = () => (
  <div
    role="status"
    aria-label="Đang tải danh sách tìm bạn ở ghép"
    className="w-full flex flex-col gap-5 animate-pulse"
  >
    <div className="flex flex-col gap-2">
      <div className="h-4 w-44 rounded-xs bg-surface-muted/70" />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-52 rounded-sm bg-surface-muted/80" />
          <div className="h-4 w-96 max-w-full rounded-xs bg-surface-muted/60" />
        </div>
        <div className="h-10 w-64 rounded-md bg-surface-muted/70" />
      </div>
    </div>
    <div className="h-16 w-full rounded-lg bg-surface-muted/60" />
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-3 h-96 rounded-lg bg-surface-muted/60" />
      <div className="lg:col-span-9 flex flex-col gap-3.5">
        <div className="h-14 rounded-lg bg-surface-muted/70" />
        <CandidateSkeletonCard />
        <CandidateSkeletonCard />
        <CandidateSkeletonCard />
      </div>
    </div>
  </div>
);

export default RoommatesSkeleton;
