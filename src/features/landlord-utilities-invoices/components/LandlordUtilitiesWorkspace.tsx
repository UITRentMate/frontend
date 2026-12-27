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
    <div className="space-y-5 p-4 sm:p-6">
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-text-primary">
          Điện nước &amp; Hóa đơn
        </h1>
        <p className="text-xs text-text-muted">
          Chốt chỉ số điện nước, phát hành hóa đơn tháng, bổ sung phụ phí điều chỉnh và đối soát biên nhận thanh toán trực tiếp qua API.
        </p>
      </header>

      <div
        role="tablist"
        aria-label="Phân mục điện nước và hóa đơn"
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-2.5 shadow-soft-sm"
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
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                isActive
                  ? 'bg-brand-500 text-white shadow-soft-sm'
                  : 'bg-slate-50 text-text-secondary hover:bg-slate-100'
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
