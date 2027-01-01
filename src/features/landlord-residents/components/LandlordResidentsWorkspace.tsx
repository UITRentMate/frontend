import React, { useState } from 'react';
import {
  BellRing,
  Building2,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Search,
  UserPlus,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { SelectDropdown } from '@/components/ui/SelectDropdown';
import { formatResidenceMissingFieldLabel } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';
import { maskIdCardNumber } from '@/utils/maskPii';

import { useLandlordResidents, type LiveResidentTab } from '../hooks/useLandlordResidents';
import { AddResidentModal } from './AddResidentModal';
import { Ct01FormPreviewModal } from './Ct01FormPreviewModal';
import { ResidentDetailDrawer } from './ResidentDetailDrawer';

const TABS: ReadonlyArray<{ key: LiveResidentTab; label: string }> = [
  { key: 'all', label: 'Tất cả cư dân' },
  { key: 'contract_holder', label: 'Chủ hợp đồng' },
  { key: 'co_resident', label: 'Người ở cùng' },
  { key: 'missing', label: 'Thiếu dữ liệu CCCD' },
];

export const LandlordResidentsWorkspace: React.FC = () => {
  const vm = useLandlordResidents();
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());

  const toggleIdCardReveal = (rowKey: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(rowKey)) {
        next.delete(rowKey);
      } else {
        next.add(rowKey);
      }
      return next;
    });
  };

  if (vm.propertiesQuery.isLoading) {
    return <Loading message="Đang tải danh sách khu trọ..." />;
  }

  if (vm.propertiesQuery.isError) {
    return (
      <div className="flex flex-col gap-5 text-[13px]">
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-[12px] border border-danger-border bg-surface-card p-8 text-center shadow-soft-sm space-y-3"
        >
          <p className="font-heading text-base font-bold text-text-primary">
            Không thể tải danh sách khu trọ
          </p>
          <p className="text-xs text-danger">{vm.propertiesQuery.error?.message}</p>
          <Button type="button" variant="primary" size="sm" onClick={() => void vm.propertiesQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  if (vm.properties.length === 0) {
    return (
      <div className="flex flex-col gap-5 text-[13px]">
        <div className="mx-auto max-w-xl rounded-[12px] border border-border-subtle bg-surface-card p-8 text-center shadow-soft-sm space-y-2">
          <Building2 className="mx-auto h-8 w-8 text-text-muted" aria-hidden="true" />
          <h1 className="font-heading text-lg font-bold text-text-primary">
            Chưa có khu trọ nào
          </h1>
          <p className="text-xs text-text-muted">
            Tạo khu trọ và kích hoạt hợp đồng thuê phòng để bắt đầu quản lý cư dân &amp; xuất danh sách tạm trú.
          </p>
        </div>
      </div>
    );
  }

  const report = vm.report;
  const missingUserIds =
    report?.missingRequiredData.incompleteResidents.map((item) => item.userId) ?? [];

  return (
    <div className="flex flex-col gap-5 text-[13px]">
      <header
        className="flex flex-wrap items-center justify-between gap-4 rounded-[12px] border border-border-subtle
          bg-surface-card p-[17px] shadow-soft-sm"
      >
        <div className="space-y-1">
          <h1 className="font-heading text-lg font-bold tracking-tight text-text-primary sm:text-xl">
            Quản lý cư dân &amp; Khai báo tạm trú
          </h1>
          <p className="text-xs text-text-muted">
            Danh sách cư dân theo hợp đồng đang hiệu lực hoặc đang thanh lý • Mời người ở cùng xác nhận trong 72 giờ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={vm.mutations.isAnyPending}
            onClick={() => vm.openAddModal()}
            className="h-10 gap-1.5 border-border-subtle! px-3.5 text-xs font-semibold whitespace-nowrap text-text-primary hover:border-brand-300! hover:bg-canvas hover:text-brand-500"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Mời người ở cùng (72h)
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={vm.mutations.isAnyPending || !vm.selectedPropertyId}
            isLoading={vm.mutations.exportReport.isPending}
            onClick={() =>
              vm.mutations.exportReport.mutate({
                format: 'CSV',
                filters: vm.filters,
                ...(vm.selectedUserIds.length > 0 ? { residentUserIds: vm.selectedUserIds } : {}),
              })
            }
            className="h-10 gap-1.5 border-border-subtle! px-3.5 text-xs font-semibold whitespace-nowrap text-text-primary hover:border-brand-300! hover:bg-canvas hover:text-brand-500"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Xuất CSV
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={vm.mutations.isAnyPending || !vm.selectedPropertyId}
            isLoading={vm.mutations.exportReport.isPending}
            onClick={() =>
              vm.mutations.exportReport.mutate({
                format: 'XLSX',
                filters: vm.filters,
                ...(vm.selectedUserIds.length > 0 ? { residentUserIds: vm.selectedUserIds } : {}),
              })
            }
            className="h-10 gap-1.5 px-4 text-xs font-semibold whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            Xuất XLSX
          </Button>
        </div>
      </header>

      <section className="flex flex-col gap-3 rounded-[12px] border border-border-subtle bg-surface-card p-4 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="residents-property-select" className="text-xs font-semibold text-text-secondary">
              Khu trọ:
            </label>
            <SelectDropdown
              id="residents-property-select"
              value={vm.selectedPropertyId ?? ''}
              options={vm.properties.map((prop) => ({ value: prop.id, label: prop.name }))}
              onChange={(nextValue) => vm.setSelectedPropertyId(nextValue)}
              className="min-w-[220px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="residents-days-filter" className="text-xs font-semibold text-text-secondary">
              Mới vào trong (ngày):
            </label>
            <input
              id="residents-days-filter"
              type="number"
              min={1}
              value={vm.newWithinDays}
              onChange={(event) => vm.setNewWithinDays(event.target.value)}
              placeholder="Tất cả"
              className="h-9 w-24 rounded-sm border border-border-subtle bg-canvas px-2.5 text-xs text-text-primary focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {missingUserIds.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={vm.mutations.isAnyPending}
              isLoading={vm.mutations.remind.isPending}
              onClick={() => vm.mutations.remind.mutate({ residentUserIds: missingUserIds })}
              className="border-warning-border! bg-warning-soft text-warning-text hover:opacity-90"
            >
              <BellRing className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Nhắc tất cả thiếu CCCD ({missingUserIds.length})
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={vm.reportQuery.isFetching}
            onClick={() => void vm.reportQuery.refetch()}
          >
            <RefreshCw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
            Làm mới
          </Button>
        </div>
      </section>

      {report && (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-[12px] border border-border-subtle bg-surface-card p-[17px] shadow-soft-sm">
            <div className="font-sans text-[10px]/[17px] font-bold tracking-[.4px] text-text-muted uppercase">
              Tổng cư dân hiện tại
            </div>
            <div className="mt-1 font-heading text-2xl font-bold tabular-nums text-text-primary">
              {report.summary.totalResidents} người
            </div>
          </div>
          <div className="rounded-[12px] border border-border-subtle bg-surface-card p-[17px] shadow-soft-sm">
            <div className="font-sans text-[10px]/[17px] font-bold tracking-[.4px] text-text-muted uppercase">
              Đủ thông tin xuất CT01
            </div>
            <div className="mt-1 font-heading text-2xl font-bold tabular-nums text-secondary-600">
              {report.summary.completeCount} hồ sơ
            </div>
          </div>
          <div className="rounded-[12px] border border-border-subtle bg-surface-card p-[17px] shadow-soft-sm">
            <div className="font-sans text-[10px]/[17px] font-bold tracking-[.4px] text-text-muted uppercase">
              Thiếu dữ liệu CCCD / Thường trú
            </div>
            <div className="mt-1 font-heading text-2xl font-bold tabular-nums text-warning">
              {report.summary.missingCount} hồ sơ
            </div>
          </div>
        </section>
      )}

      <section className="flex flex-col gap-3 rounded-[12px] border border-border-subtle bg-surface-card p-4 shadow-soft-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {TABS.map((tab) => {
            const active = vm.activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => vm.setActiveTab(tab.key)}
                className={`cursor-pointer rounded-pill border px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  active
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : 'border-border-subtle bg-white text-text-secondary hover:bg-canvas hover:text-text-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={vm.searchQuery}
            onChange={(event) => vm.setSearchQuery(event.target.value)}
            placeholder="Tìm họ tên, phòng, SĐT, 4 số cuối/đủ CCCD..."
            className="h-9 w-full rounded-sm border border-border-subtle bg-canvas pr-3 pl-8 text-xs text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {vm.reportQuery.isLoading && !report ? (
        <Loading message="Đang tải danh sách cư dân..." />
      ) : vm.reportQuery.isError && !report ? (
        <div role="alert" className="rounded-[12px] border border-danger-border bg-surface-card p-6 text-center text-xs text-danger space-y-3 shadow-soft-sm">
          <p>{vm.reportQuery.error?.message || 'Không thể tải báo cáo tạm trú.'}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void vm.reportQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : vm.filteredResidents.length === 0 ? (
        <div className="rounded-[12px] border border-border-subtle bg-surface-card p-10 text-center text-xs text-text-muted shadow-soft-sm">
          Không tìm thấy cư dân nào khớp bộ lọc hiện tại.
        </div>
      ) : (
        <section className="overflow-hidden rounded-[12px] border border-border-subtle bg-surface-card shadow-soft-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-canvas text-xs font-semibold text-text-muted">
                  <th scope="col" className="w-10 px-4 py-3 text-center">Chọn</th>
                  <th scope="col" className="px-4 py-3">Cư dân</th>
                  <th scope="col" className="px-4 py-3">Phòng &amp; Vai trò</th>
                  <th scope="col" className="px-4 py-3">CCCD &amp; Thường trú</th>
                  <th scope="col" className="px-4 py-3">Trạng thái hồ sơ</th>
                  <th scope="col" className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {vm.filteredResidents.map((row) => {
                  const rowKey = `${row.contractId}:${row.userId}`;
                  const checked = vm.selectedUserIds.includes(row.userId);
                  const hasIdCard = Boolean(row.idCardNumber?.trim());
                  const isIdCardRevealed = revealedIds.has(rowKey);
                  return (
                    <tr key={rowKey} className="hover:bg-canvas/50">
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => vm.toggleSelect(row.userId)}
                          aria-label={`Chọn ${row.fullName}`}
                          className="h-4 w-4 rounded border-slate-300 text-brand-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-heading text-sm font-bold text-text-primary">
                          {row.fullName}
                        </div>
                        <div className="text-[11px] text-text-muted">
                          {row.phone} • Vào ở: {row.moveInDate}
                        </div>
                      </td>
                      <td className="px-4 py-3 space-y-1">
                        <span className="inline-flex rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-brand-600">
                          {row.roomCode}
                        </span>
                        <div className="text-[11px] text-text-secondary">
                          {row.residentRole === 'CONTRACT_HOLDER' ? 'Chủ hợp đồng' : 'Người ở cùng'}
                        </div>
                      </td>
                      <td className="px-4 py-3 space-y-0.5">
                        <div className="flex items-center gap-1.5 font-mono font-semibold tabular-nums text-text-primary">
                          <span>
                            {hasIdCard
                              ? isIdCardRevealed
                                ? row.idCardNumber
                                : maskIdCardNumber(row.idCardNumber)
                              : 'Chưa cập nhật CCCD'}
                          </span>
                          {hasIdCard && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleIdCardReveal(rowKey);
                              }}
                              aria-label={isIdCardRevealed ? 'Ẩn số CCCD' : 'Hiện số CCCD'}
                              aria-pressed={isIdCardRevealed}
                              className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-sm text-text-muted hover:bg-canvas hover:text-text-primary"
                            >
                              {isIdCardRevealed ? (
                                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                          )}
                        </div>
                        <div className="text-[11px] text-text-muted">
                          {row.address || 'Chưa cập nhật địa chỉ thường trú'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {row.isComplete ? (
                          <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            Đủ điều kiện CT01
                          </span>
                        ) : (
                          <div className="space-y-1">
                            <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                              Thiếu {row.missingFields.length} trường
                            </span>
                            <div className="text-[10px] text-amber-700">
                              {row.missingFields.map(formatResidenceMissingFieldLabel).join(', ')}
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => vm.openCt01Modal(row)}
                          >
                            <FileText className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                            CT01
                          </Button>
                          {!row.isComplete && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={vm.mutations.isAnyPending}
                              onClick={() =>
                                vm.mutations.remind.mutate({ residentUserIds: [row.userId] })
                              }
                            >
                              <BellRing className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                              Nhắc
                            </Button>
                          )}
                          <button
                            type="button"
                            onClick={() => vm.openDetailDrawer(row)}
                            aria-label={`Xem chi tiết ${row.fullName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 cursor-pointer"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {vm.selectedUserIds.length > 0 && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-brand-50/40 px-4 py-2.5 text-xs">
              <span>
                Đang chọn <strong>{vm.selectedUserIds.length}</strong> cư dân để xuất file.
              </span>
              <button
                type="button"
                onClick={vm.clearSelection}
                className="font-semibold text-brand-600 hover:underline cursor-pointer"
              >
                Bỏ chọn
              </button>
            </div>
          )}
        </section>
      )}

      <AddResidentModal
        isOpen={vm.isAddModalOpen}
        contracts={vm.propertyContracts}
        initialContractId={vm.addInitialContractId}
        isPending={vm.mutations.isAnyPending}
        serverError={vm.modalError}
        onClose={vm.closeAddModal}
        onSubmit={(vars) => vm.mutations.invite.mutate(vars)}
      />

      <ResidentDetailDrawer
        resident={vm.detailResident}
        isPending={vm.mutations.isAnyPending}
        serverError={vm.modalError}
        onClose={vm.closeDetailDrawer}
        onOpenCt01={(row) => vm.openCt01Modal(row)}
        onRemindMissing={(residentUserId) =>
          vm.mutations.remind.mutate({ residentUserIds: [residentUserId] })
        }
        onRemoveCoResident={(contractId, residentUserId) =>
          vm.mutations.remove.mutate({ contractId, residentUserId })
        }
      />

      <Ct01FormPreviewModal
        resident={vm.ct01Resident}
        propertyName={report?.property.name ?? ''}
        propertyAddress={report?.property.address ?? ''}
        onClose={vm.closeCt01Modal}
      />
    </div>
  );
};
