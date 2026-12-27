import React, { useState } from 'react';
import { FileSpreadsheet, Gauge, Layers, PlusCircle } from 'lucide-react';

import type { UtilitiesTab } from '../types';
import { LiveAdjustmentsTab } from './LiveAdjustmentsTab';
import { LiveBatchIssueTab } from './LiveBatchIssueTab';
import { LiveInvoicesDashboardTab } from './LiveInvoicesDashboardTab';
import { MeterReadingsBatchView } from './MeterReadingsBatchView';

const TABS: ReadonlyArray<{ key: UtilitiesTab; label: string }> = [
  { key: 'meter-readings', label: 'Chốt chỉ số điện / nước' },
  { key: 'dashboard', label: 'Danh sách & đối soát hóa đơn' },
  { key: 'batch-issue', label: 'Phát hành hàng loạt' },
  { key: 'surcharges', label: 'Phụ phí & điều chỉnh' },
];

export const LandlordUtilitiesWorkspace: React.FC = () => {
  const [activeTab, setActiveTab] = useState<UtilitiesTab>('meter-readings');

  return (
    <div className="flex flex-col gap-5 text-[13px]">
      <header
        className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-border-subtle
          bg-surface-card p-[17px] shadow-soft-sm"
      >
        <div className="space-y-1">
          <h1 className="font-heading text-lg font-bold tracking-tight text-text-primary sm:text-xl">
            Điện nước &amp; Hóa đơn
          </h1>
          <p className="text-xs text-text-muted">
            Chốt chỉ số điện nước, phát hành hóa đơn tháng, bổ sung phụ phí điều chỉnh và đối soát biên nhận thanh toán.
          </p>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Phân mục điện nước và hóa đơn"
        className="flex flex-wrap items-center gap-2 rounded-[12px] border border-border-subtle bg-surface-card p-3 shadow-soft-sm"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-pill border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition ${
                isActive
                  ? 'border-brand-500 bg-brand-500 text-white shadow-soft-xs'
                  : 'border-border-subtle bg-white text-text-secondary hover:bg-canvas hover:text-text-primary'
              }`}
            >
              {tab.key === 'meter-readings' && <Gauge className="h-3.5 w-3.5" aria-hidden="true" />}
              {tab.key === 'dashboard' && <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />}
              {tab.key === 'batch-issue' && <Layers className="h-3.5 w-3.5" aria-hidden="true" />}
              {tab.key === 'surcharges' && <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />}
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'meter-readings' && <MeterReadingsBatchView />}
      {activeTab === 'dashboard' && <LiveInvoicesDashboardTab />}
      {activeTab === 'batch-issue' && <LiveBatchIssueTab />}
      {activeTab === 'surcharges' && <LiveAdjustmentsTab />}
    </div>
  );
};
