import React from 'react';

export const MessagesListSkeleton: React.FC = () => {
  return (
    <div
      role="status"
      aria-label="Đang tải danh sách tin nhắn"
      className="w-full flex flex-col gap-5 animate-pulse"
    >
      <div className="flex flex-col gap-2">
        <div className="h-4 w-32 rounded-xs bg-surface-muted/70" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="h-8 w-40 rounded-sm bg-surface-muted/80" />
            <div className="h-4 w-80 max-w-full rounded-xs bg-surface-muted/60" />
          </div>
          <div className="h-8 w-28 rounded-pill bg-surface-muted/70" />
        </div>
      </div>

      <div className="w-full bg-surface-card border border-border-subtle rounded-lg p-4 shadow-soft-xs flex flex-col lg:flex-row justify-between gap-3">
        <div className="h-10 w-full lg:max-w-md rounded-sm bg-surface-muted/60" />
        <div className="h-9 w-full lg:w-[340px] rounded-sm bg-surface-muted/60" />
      </div>

      <div className="flex flex-col gap-3.5">
        {[1, 2, 3].map((index) => (
          <div
            key={index}
            className="bg-surface-card border border-border-subtle rounded-lg p-5 shadow-soft-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-4 flex-1">
              <div className="w-11 h-11 rounded-full bg-surface-muted/70 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-5 w-52 max-w-full rounded-xs bg-surface-muted/80" />
                <div className="h-4 w-36 max-w-full rounded-xs bg-surface-muted/60" />
                <div className="h-4 w-72 max-w-full rounded-xs bg-surface-muted/50" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="h-4 w-28 rounded-xs bg-surface-muted/60" />
              <div className="h-8 w-36 rounded-xs bg-surface-muted/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MessagesListSkeleton;
