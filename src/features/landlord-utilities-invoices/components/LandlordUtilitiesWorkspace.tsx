import React, { useState } from 'react';
import { FileSpreadsheet, Gauge, Info } from 'lucide-react';

import { MeterReadingsBatchView } from './MeterReadingsBatchView';

type UtilitiesTab = 'meter-readings' | 'dashboard' | 'batch-issue' | 'surcharges';

const TABS: ReadonlyArray<{ key: UtilitiesTab; label: string }> = [
  { key: 'meter-readings', label: 'Chốt chỉ số điện / nước' },
  { key: 'dashboard', label: 'Danh sách hóa đơn (Đợt 4)' },
  { key: 'batch-issue', label: 'Phát hành hàng loạt (Đợt 4)' },
  { key: 'surcharges', label: 'Phụ phí & điều chỉnh (Đợt 4)' },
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
          Ghi nhận chỉ số điện/nước hàng tháng trực tiếp qua API thật. Phân hệ lập &amp; thanh toán hóa đơn sẽ mở ở đợt 4.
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
              {tab.key === 'meter-readings' ? (
                <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'meter-readings' ? (
        <MeterReadingsBatchView />
      ) : (
        <section
          role="status"
          className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-8 text-center space-y-3"
        >
          <Info className="mx-auto h-8 w-8 text-brand-500" aria-hidden="true" />
          <h2 className="font-heading text-base font-bold text-text-primary">
            Phân hệ hóa đơn &amp; thanh toán sẽ kết nối API thật ở đợt 4
          </h2>
          <p className="mx-auto max-w-lg text-xs text-text-secondary">
            Để tránh trộn dữ liệu giả với dữ liệu thật, các tab danh sách hóa đơn, phát hành hàng loạt và phụ phí tạm khóa cho tới đợt 4. Hiện tại bạn có thể chốt chỉ số điện/nước hàng tháng trên tab đầu tiên.
          </p>
        </section>
      )}
    </div>
  );
};
