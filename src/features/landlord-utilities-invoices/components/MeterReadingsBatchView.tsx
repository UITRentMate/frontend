import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Droplets,
  Lock,
  ScanLine,
  Search,
  ShieldAlert,
  TrendingUp,
  Zap,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';

import { METER_FLOOR_TABS } from '../constants';
import type { MeterReadingsBatchViewProps } from '../types';
import {
  calculateMeterRowMetrics,
  computeMeterBatchMetrics,
  filterMeterRows,
  readFileAsDataUrl,
} from '../utils/helpers';

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export const MeterReadingsBatchView: React.FC<MeterReadingsBatchViewProps> = ({
  overview,
  draftReadings,
  activeFloorTab,
  searchQuery,
  onlyIncomplete,
  isPending,
  onBackToDashboard,
  onFloorTabChange,
  onSearchChange,
  onOnlyIncompleteChange,
  onUpdateElectricNew,
  onUpdateWaterNew,
  onUploadMeterPhoto,
  onRunBatchOcr,
  onSaveDraft,
  onFinalizeAll,
}) => {
  const [previewPhotoRoom, setPreviewPhotoRoom] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState('');

  const batchMetrics = useMemo(() => computeMeterBatchMetrics(draftReadings), [draftReadings]);

  const floorCounts = useMemo(
    () => ({
      all: draftReadings.length,
      '1': draftReadings.filter((r) => r.floorNumber === 1).length,
      '2': draftReadings.filter((r) => r.floorNumber === 2).length,
      '3': draftReadings.filter((r) => r.floorNumber === 3).length,
    }),
    [draftReadings],
  );

  const visibleRows = useMemo(
    () => filterMeterRows(draftReadings, activeFloorTab, searchQuery, onlyIncomplete),
    [draftReadings, activeFloorTab, searchQuery, onlyIncomplete],
  );

  const handlePhotoSelect = async (
    roomCode: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setUploadError('');
      onUploadMeterPhoto(roomCode, dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Không thể đọc ảnh công tơ đã chọn.');
    }
  };

  const incompleteTotal = batchMetrics.pendingEntryCount + batchMetrics.invalidGuardCount;

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Header */}
      <header className="space-y-2">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-500 hover:underline cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Quay lại danh sách hóa đơn
        </button>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="font-heading text-2xl font-bold text-text-primary">
              Chốt Chỉ Số Điện Nước Hàng Loạt
            </h1>
            <span className="text-sm font-medium text-text-muted">
              • Kỳ Tháng {overview.activeBillingPeriod}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Đã nhập: {batchMetrics.validOrSpikeCount}/{batchMetrics.totalRooms} phòng
            </span>

            <Button
              type="button"
              variant="outline"
              onClick={onRunBatchOcr}
              className="h-9 rounded-xl border-slate-200 bg-white px-3.5 text-xs font-semibold text-text-primary hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 whitespace-nowrap"
            >
              <ScanLine className="mr-1.5 h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
              Quét ảnh công tơ hàng loạt OCR
            </Button>
          </div>
        </div>
      </header>

      {/* 4 Live KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex items-start justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm">
          <div>
            <div className="text-xs font-medium text-text-muted">Điện năng tiêu thụ</div>
            <div className="mt-1.5 font-heading text-2xl font-bold tabular-nums text-text-primary">
              {batchMetrics.totalElectricKwh.toLocaleString('vi-VN')}{' '}
              <span className="text-sm font-medium text-text-muted">kWh</span>
            </div>
            <div className="mt-1 text-[11px] text-text-muted">
              {batchMetrics.totalRooms} phòng chốt điện
            </div>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
            <Zap className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <div className="flex items-start justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft-sm">
          <div>
            <div className="text-xs font-medium text-text-muted">Nước tiêu thụ</div>
            <div className="mt-1.5 font-heading text-2xl font-bold tabular-nums text-text-primary">
              {batchMetrics.totalWaterM3} <span className="text-sm font-medium text-text-muted">m³</span> +{' '}
              {batchMetrics.totalFixedWaterPeople}{' '}
              <span className="text-sm font-medium text-text-muted">suất</span>
            </div>
            <div className="mt-1 text-[11px] text-text-muted">Theo công tơ &amp; đầu người</div>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Droplets className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <div className="flex items-start justify-between rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-soft-sm">
          <div>
            <div className="text-xs font-semibold text-amber-800">Cảnh báo tiêu thụ</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-heading text-2xl font-bold tabular-nums text-amber-600">
                {padTwo(batchMetrics.spikeWarningCount)} phòng
              </span>
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                &gt;200%
              </span>
            </div>
            <div className="mt-1 text-[11px] font-medium text-amber-800">
              {batchMetrics.spikeWarningCount > 0
                ? 'Cần đối soát thực địa'
                : 'Không có tăng đột biến'}
            </div>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        <div className="flex items-start justify-between rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-soft-sm">
          <div>
            <div className="text-xs font-semibold text-rose-800">Lỗi vi phạm Guard</div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="font-heading text-2xl font-bold tabular-nums text-rose-600">
                {padTwo(batchMetrics.invalidGuardCount)} phòng
              </span>
              <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700">
                Mới &lt; Cũ
              </span>
            </div>
            <div className="mt-1 text-[11px] font-medium text-rose-700">
              {batchMetrics.invalidGuardCount > 0
                ? 'Đang bị chặn chốt số'
                : 'Không có lỗi số liệu'}
            </div>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
            <ShieldAlert className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft-sm xl:flex-row xl:items-center xl:justify-between">
        <div role="tablist" aria-label="Lọc phòng theo tầng" className="flex flex-wrap items-center gap-1.5">
          {METER_FLOOR_TABS.map((tab) => {
            const isActive = activeFloorTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFloorTabChange(tab.key)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs transition cursor-pointer ${
                  isActive
                    ? 'border-brand-600 bg-brand-500 font-bold text-white shadow-soft-sm'
                    : 'border-slate-200 bg-slate-50 font-medium text-text-secondary hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600'
                }`}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums font-bold">({floorCounts[tab.key]})</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="relative min-w-[200px] sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Tìm số phòng, tên khách thuê..."
              aria-label="Tìm phòng hoặc tên khách thuê"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-text-primary focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-text-primary cursor-pointer">
            <input
              type="checkbox"
              checked={onlyIncomplete}
              onChange={(event) => onOnlyIncompleteChange(event.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
            />
            <span>Chỉ phòng chưa hoàn tất ({padTwo(incompleteTotal)})</span>
          </label>
        </div>
      </section>

      {uploadError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
        >
          {uploadError}
        </div>
      )}

      {/* Meter Readings Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                <th className="px-5 py-3.5">Phòng &amp; Khách thuê</th>
                <th className="px-4 py-3.5">Đồng hồ Điện (Cũ → Mới)</th>
                <th className="px-4 py-3.5">Tiêu thụ Điện</th>
                <th className="px-4 py-3.5">Đồng hồ Nước (Cũ → Mới)</th>
                <th className="px-4 py-3.5">Tiêu thụ Nước</th>
                <th className="px-4 py-3.5">Ảnh công tơ / OCR</th>
                <th className="px-5 py-3.5 text-right">Trạng thái kiểm duyệt</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 text-xs">
              {visibleRows.map((row) => {
                const metrics = calculateMeterRowMetrics(row);
                const isInvalid = metrics.guardStatus === 'invalid_guard';
                const isSpike = metrics.guardStatus === 'spike_warning';
                const isPendingEntry = metrics.guardStatus === 'pending_entry';

                return (
                  <React.Fragment key={row.roomCode}>
                    <tr
                      className={`transition ${
                        isInvalid
                          ? 'bg-rose-50/35'
                          : isSpike
                            ? 'bg-amber-50/35'
                            : 'hover:bg-slate-50/70'
                      }`}
                    >
                      <td className="px-5 py-4 align-middle">
                        <div className="flex items-center gap-1.5">
                          <strong className="font-heading text-sm text-text-primary">
                            {row.roomCode}
                          </strong>
                          <span className="text-text-muted">• {row.floorLabel}</span>
                          {isInvalid && <span className="h-2 w-2 rounded-full bg-rose-500" />}
                          {isSpike && <span className="h-2 w-2 rounded-full bg-amber-500" />}
                        </div>
                        <div className="mt-0.5 text-[11px] text-text-muted">
                          {row.tenantName} ({row.occupantsCount} người)
                        </div>
                      </td>

                      <td className="px-4 py-4 align-middle">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex h-9 min-w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 font-heading font-semibold tabular-nums text-text-muted">
                            {row.electricOld}
                          </span>
                          <span className="text-text-muted">→</span>
                          <input
                            type="number"
                            aria-label={`Chỉ số điện mới phòng ${row.roomCode}`}
                            value={row.electricNew ?? ''}
                            placeholder="Nhập số."
                            onChange={(event) => {
                              const raw = event.target.value;
                              onUpdateElectricNew(
                                row.roomCode,
                                raw === '' ? null : Number(raw),
                              );
                            }}
                            className={`h-9 w-24 rounded-xl border-2 bg-white px-2.5 font-heading font-bold tabular-nums focus:outline-none ${
                              isInvalid
                                ? 'border-rose-400 text-rose-600'
                                : isSpike
                                  ? 'border-amber-400 text-amber-800'
                                  : 'border-slate-200 text-text-primary focus:border-brand-500'
                            }`}
                          />
                        </div>
                      </td>

                      <td className="px-4 py-4 align-middle">
                        {isPendingEntry ? (
                          <span className="text-text-muted">—</span>
                        ) : isInvalid ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 font-bold text-rose-700">
                            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                            Lỗi
                          </span>
                        ) : isSpike ? (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 font-bold text-amber-800">
                            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                            {metrics.electricUsedKwh} kWh
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 font-bold text-brand-600">
                            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                            {metrics.electricUsedKwh} kWh
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4 align-middle">
                        {row.waterMode === 'fixed_per_person' ? (
                          <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-text-muted">
                            Khoán {row.occupantsCount} người (
                            {(
                              (row.occupantsCount * row.waterPerPersonVnd) /
                              1000
                            ).toLocaleString('vi-VN')}
                            k)
                            <Lock className="h-3 w-3" aria-hidden="true" />
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-9 min-w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-2 font-heading font-semibold tabular-nums text-text-muted">
                              {row.waterOld}
                            </span>
                            <span className="text-text-muted">→</span>
                            <input
                              type="number"
                              aria-label={`Chỉ số nước mới phòng ${row.roomCode}`}
                              value={row.waterNew ?? ''}
                              onChange={(event) => {
                                const raw = event.target.value;
                                onUpdateWaterNew(row.roomCode, raw === '' ? null : Number(raw));
                              }}
                              className="h-9 w-16 rounded-xl border border-slate-200 bg-white px-2 font-heading font-bold tabular-nums text-text-primary focus:border-brand-500 focus:outline-none"
                            />
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4 align-middle">
                        {row.waterMode === 'metered' ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 font-bold text-sky-700">
                            <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                            {metrics.waterUsedM3 ?? 0} m³
                          </span>
                        ) : (
                          <span className="text-[11px] text-text-muted">
                            {row.occupantsCount} suất khoán (UC-08)
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-4 align-middle">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewPhotoRoom((prev) =>
                                prev === row.roomCode ? null : row.roomCode,
                              )
                            }
                            className="h-8 w-11 overflow-hidden rounded-lg border border-slate-200 cursor-pointer"
                          >
                            <img
                              src={row.meterPhotoUrl}
                              alt={`Ảnh công tơ phòng ${row.roomCode}`}
                              className="h-full w-full object-cover"
                            />
                          </button>

                          <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-text-primary hover:border-brand-300 hover:bg-brand-50 hover:text-brand-600 cursor-pointer">
                            <Camera className="h-3 w-3" aria-hidden="true" />
                            {isInvalid
                              ? 'Tải ảnh lại'
                              : row.ocrScanned && row.electricNew !== null
                                ? `OCR ${row.electricNew}`
                                : '+ Thêm ảnh/OCR'}
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(event) => void handlePhotoSelect(row.roomCode, event)}
                            />
                          </label>
                        </div>
                      </td>

                      <td className="px-5 py-4 align-middle text-right">
                        {isInvalid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-[11px] font-bold text-white">
                            Không hợp lệ
                          </span>
                        ) : isSpike ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-800">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            Kiểm tra &gt;200%
                          </span>
                        ) : isPendingEntry ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-text-muted">
                            Chờ nhập số
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                            ✓ Hợp lệ
                          </span>
                        )}
                      </td>
                    </tr>

                    {previewPhotoRoom === row.roomCode && (
                      <tr className="bg-slate-50/70">
                        <td colSpan={7} className="px-5 py-3">
                          <div className="flex items-center gap-4">
                            <img
                              src={row.meterPhotoUrl}
                              alt={`Phóng to công tơ ${row.roomCode}`}
                              className="h-24 w-36 rounded-xl border border-slate-200 object-cover"
                            />
                            {row.waterPhotoUrl && (
                              <img
                                src={row.waterPhotoUrl}
                                alt={`Đồng hồ nước ${row.roomCode}`}
                                className="h-24 w-36 rounded-xl border border-slate-200 object-cover"
                              />
                            )}
                            <div className="text-xs text-text-secondary">
                              <strong>Phòng {row.roomCode}</strong> — Ảnh công tơ đối soát thực địa
                              ({row.electricOld} → {row.electricNew ?? '...'}).
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Sticky Validation Footer */}
      <footer className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft-md lg:flex-row lg:items-center lg:justify-between">
        <div className="text-xs font-semibold">
          {incompleteTotal > 0 ? (
            <span className="text-rose-600">
              ● Còn {padTwo(batchMetrics.pendingEntryCount)} phòng chưa nhập •{' '}
              {padTwo(batchMetrics.invalidGuardCount)} phòng lỗi số liệu cần sửa trước khi chốt toàn
              bộ.
            </span>
          ) : (
            <span className="text-emerald-700">
              ✓ Tất cả {batchMetrics.totalRooms} phòng đã hợp lệ — Sẵn sàng chốt sổ &amp; chuyển sang
              lập hóa đơn!
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 shrink-0">
          <Button type="button" variant="ghost" onClick={onBackToDashboard} disabled={isPending}>
            Hủy bỏ
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={onSaveDraft}
            className="whitespace-nowrap"
          >
            Lưu tạm nháp
          </Button>
          <Button
            type="button"
            variant="primary"
            isLoading={isPending}
            disabled={incompleteTotal > 0}
            onClick={onFinalizeAll}
            className="bg-brand-500 hover:bg-brand-600 text-white whitespace-nowrap"
          >
            <Lock className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
            Hoàn tất &amp; Chốt sổ toàn bộ ({batchMetrics.totalRooms} phòng)
          </Button>
        </div>
      </footer>
    </div>
  );
};
