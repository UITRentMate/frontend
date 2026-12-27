import React from 'react';

export const PaymentHistorySkeleton: React.FC = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải lịch sử thanh toán"
      className="w-full flex flex-col gap-6 animate-pulse"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-2">
          <div className="h-4 w-48 rounded-xs bg-surface-muted" />
          <div className="h-9 w-64 rounded-sm bg-surface-muted" />
          <div className="h-4 w-80 rounded-xs bg-surface-muted" />
        </div>
        <div className="h-5 w-44 rounded-xs bg-surface-muted" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="bg-surface-card border border-brand-200 rounded-sm p-4 space-y-3"
          >
            <div className="h-4 w-28 rounded-xs bg-surface-muted" />
            <div className="h-7 w-36 rounded-xs bg-surface-muted" />
            <div className="h-3.5 w-52 rounded-xs bg-surface-muted" />
          </div>
        ))}
      </div>

      <div className="bg-surface-card border border-brand-200 rounded-sm p-4 flex flex-col lg:flex-row gap-3">
        <div className="h-11 flex-1 rounded-sm bg-surface-muted" />
        <div className="h-11 w-full lg:w-40 rounded-sm bg-surface-muted" />
        <div className="h-11 w-full lg:w-44 rounded-sm bg-surface-muted" />
        <div className="h-11 w-full lg:w-24 rounded-sm bg-surface-muted" />
      </div>

      <div className="bg-surface-card border border-brand-200 rounded-sm p-4 space-y-4">
        <div className="h-6 w-full rounded-xs bg-surface-muted" />
        {[1, 2, 3].map((row) => (
          <div key={row} className="h-16 w-full rounded-xs bg-surface-muted" />
        ))}
      </div>
    </div>
  );
};

export default PaymentHistorySkeleton;
