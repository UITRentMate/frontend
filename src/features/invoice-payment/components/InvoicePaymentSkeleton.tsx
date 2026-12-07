import React from 'react';

export const InvoicePaymentSkeleton: React.FC = () => {
  return (
    <div
      aria-busy="true"
      aria-label="Đang tải thông tin thanh toán hóa đơn"
      className="w-full flex flex-col gap-6 animate-pulse"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-2">
          <div className="h-4 w-56 rounded-xs bg-surface-muted" />
          <div className="h-9 w-64 rounded-sm bg-surface-muted" />
        </div>
        <div className="h-5 w-44 rounded-xs bg-surface-muted" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-surface-card border border-brand-200 rounded-md p-6 space-y-4">
            <div className="h-6 w-72 rounded-xs bg-surface-muted" />
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="w-full sm:w-[240px] h-[254px] rounded-sm bg-surface-muted shrink-0" />
              <div className="flex-1 space-y-4 py-2">
                <div className="h-5 w-full rounded-xs bg-surface-muted" />
                <div className="h-5 w-full rounded-xs bg-surface-muted" />
                <div className="h-6 w-full rounded-xs bg-surface-muted" />
                <div className="h-7 w-full rounded-xs bg-surface-muted" />
                <div className="h-6 w-full rounded-xs bg-surface-muted" />
              </div>
            </div>
            <div className="h-4 w-4/5 rounded-xs bg-surface-muted" />
          </div>

          <div className="bg-surface-card border border-brand-200 rounded-md p-6 space-y-4">
            <div className="h-6 w-64 rounded-xs bg-surface-muted" />
            <div className="space-y-3">
              <div className="h-5 w-full rounded-xs bg-surface-muted" />
              <div className="h-5 w-5/6 rounded-xs bg-surface-muted" />
              <div className="h-5 w-4/5 rounded-xs bg-surface-muted" />
            </div>
            <div className="h-11 w-full rounded-sm bg-surface-muted" />
            <div className="h-10 w-full rounded-xs bg-surface-muted" />
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="bg-surface-card border border-brand-200 rounded-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="h-6 w-56 rounded-xs bg-surface-muted" />
              <div className="h-5 w-16 rounded-sm bg-surface-muted" />
            </div>
            <div className="space-y-2.5">
              <div className="h-4 w-full rounded-xs bg-surface-muted" />
              <div className="h-4 w-full rounded-xs bg-surface-muted" />
              <div className="h-4 w-full rounded-xs bg-surface-muted" />
              <div className="h-4 w-full rounded-xs bg-surface-muted" />
              <div className="h-4 w-full rounded-xs bg-surface-muted" />
            </div>
            <div className="space-y-2.5 pt-2">
              <div className="h-4 w-36 rounded-xs bg-surface-muted" />
              <div className="h-4 w-full rounded-xs bg-surface-muted" />
              <div className="h-4 w-full rounded-xs bg-surface-muted" />
              <div className="h-4 w-full rounded-xs bg-surface-muted" />
              <div className="h-9 w-full rounded-xs bg-surface-muted" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePaymentSkeleton;
