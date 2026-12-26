import React from 'react';
import {
  AlertCircle,
  BellRing,
  Building2,
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  Search,
  UserPlus,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { formatResidenceMissingFieldLabel } from '@/features/contracts-deposits/utils/pr3bLifecycleMappers';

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

  if (vm.propertiesQuery.isLoading) {
    return (
      <div className="p-6">
        <Loading message="Đang tải danh sách khu trọ..." />
      </div>
    );
  }

  if (vm.propertiesQuery.isError) {
    return (
      <div className="p-6">
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-soft-sm space-y-3"
        >
          <p className="font-heading text-base font-bold text-text-primary">
            Không thể tải danh sách khu trọ
          </p>
          <p className="text-xs text-rose-700">{vm.propertiesQuery.error?.message}</p>
          <Button type="button" variant="primary" size="sm" onClick={() => void vm.propertiesQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  if (vm.properties.length === 0) {
    return (
      <div className="p-6">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-soft-sm space-y-2">
          <Building2 className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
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
    <div className="space-y-5 p-4 sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold text-text-primary">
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
            size="sm"
            disabled={vm.mutations.isAnyPending}
            onClick={() => vm.openAddModal()}
          >
            <UserPlus className="mr-1.5 h-4 w-4 text-brand-500" aria-hidden="true" />
            Mời người ở cùng (72h)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={vm.mutations.isAnyPending || !vm.selectedPropertyId}
            isLoading={vm.mutations.exportReport.isPending}
            onClick={() =>
              vm.mutations.exportReport.mutate({
                format: 'CSV',
                filters: vm.filters,
                ...(vm.selectedUserIds.length > 0 ? { residentUserIds: vm.selectedUserIds } : {}),
              })
            }
          >
            <Download className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Xuất CSV
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={vm.mutations.isAnyPending || !vm.selectedPropertyId}
            isLoading={vm.mutations.exportReport.isPending}
            onClick={() =>
              vm.mutations.exportReport.mutate({
                format: 'XLSX',
                filters: vm.filters,
                ...(vm.selectedUserIds.length > 0 ? { residentUserIds: vm.selectedUserIds } : {}),
              })
            }
          >
            <FileSpreadsheet className="mr-1.5 h-4 w-4" aria-hidden="true" />
            Xuất XLSX
          </Button>
        </div>
      </header>

      {(vm.notice || vm.errorMsg) && (
        <div
          role={vm.errorMsg ? 'alert' : 'status'}
          className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs font-semibold ${
            vm.errorMsg
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {vm.errorMsg ? (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{vm.errorMsg || vm.notice}</span>
          </div>
          <button
            type="button"
            onClick={vm.clearMessages}
            aria-label="Ẩn thông báo"
            className="rounded-lg p-1 hover:bg-black/5 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft-sm flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="residents-property-select" className="text-xs font-semibold text-text-secondary">
              Khu trọ:
            </label>
            <select
              id="residents-property-select"
              value={vm.selectedPropertyId ?? ''}
              onChange={(event) => vm.setSelectedPropertyId(event.target.value)}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-text-primary focus:border-brand-500 focus:outline-none"
            >
              {vm.properties.map((prop) => (
                <option key={prop.id} value={prop.id}>
                  {prop.name}
                </option>
              ))}
            </select>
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
              className="h-9 w-24 rounded-xl border border-slate-200 bg-white px-2.5 text-xs text-text-primary focus:border-brand-500 focus:outline-none"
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
              className="border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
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
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft-sm">
            <div className="text-xs text-text-muted">Tổng cư dân hiện tại</div>
            <div className="mt-1 font-heading text-2xl font-bold tabular-nums text-text-primary">
              {report.summary.totalResidents} người
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-soft-sm">
            <div className="text-xs text-emerald-800">Đủ thông tin xuất CT01</div>
            <div className="mt-1 font-heading text-2xl font-bold tabular-nums text-emerald-700">
              {report.summary.completeCount} hồ sơ
            </div>
          </div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4 shadow-soft-sm">
            <div className="text-xs text-amber-800">Thiếu dữ liệu CCCD / Thường trú</div>
            <div className="mt-1 font-heading text-2xl font-bold tabular-nums text-amber-700">
              {report.summary.missingCount} hồ sơ
            </div>
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft-sm flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {TABS.map((tab) => {
            const active = vm.activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => vm.setActiveTab(tab.key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-brand-500 text-white shadow-soft-sm'
                    : 'bg-slate-50 text-text-secondary hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={vm.searchQuery}
            onChange={(event) => vm.setSearchQuery(event.target.value)}
            placeholder="Tìm họ tên, phòng, SĐT, CCCD..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-8 pr-3 text-xs text-text-primary focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {vm.reportQuery.isLoading && !report ? (
        <Loading message="Đang tải danh sách cư dân..." />
      ) : vm.reportQuery.isError && !report ? (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-white p-6 text-center text-xs text-rose-700 space-y-3">
          <p>{vm.reportQuery.error?.message || 'Không thể tải báo cáo tạm trú.'}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void vm.reportQuery.refetch()}>
            Thử lại
          </Button>
        </div>
      ) : vm.filteredResidents.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-text-muted">
          Không tìm thấy cư dân nào khớp bộ lọc hiện tại.
        </div>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                  <th className="w-10 px-4 py-3 text-center">Chọn</th>
                  <th className="px-4 py-3">Cư dân</th>
                  <th className="px-4 py-3">Phòng &amp; Vai trò</th>
                  <th className="px-4 py-3">CCCD &amp; Thường trú</th>
                  <th className="px-4 py-3">Trạng thái hồ sơ</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vm.filteredResidents.map((row) => {
                  const rowKey = `${row.contractId}:${row.userId}`;
                  const checked = vm.selectedUserIds.includes(row.userId);
                  return (
                    <tr key={rowKey} className="hover:bg-slate-50/70">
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
                        <div className="font-mono font-semibold text-text-primary">
                          {row.idCardNumber || 'Chưa cập nhật CCCD'}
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
