import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BellRing,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileText,
  Printer,
  ShieldCheck,
  UserMinus,
  UserPlus,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/Button';

import { RESIDENCE_STATUS_META } from '../constants';
import type { LandlordResidentItem, ResidentsTableProps } from '../types';
import { formatIsoToDisplayDate } from '../utils/helpers';

export const ResidentsTable: React.FC<ResidentsTableProps> = ({
  residents,
  roomsByCode,
  totalCount,
  currentPage,
  pageSize,
  selectedIds,
  pendingActionsByTarget,
  onToggleSelect,
  onToggleSelectAllVisible,
  onClearSelection,
  onExportSelected,
  onOpenDetail,
  onOpenCt01Modal,
  onOpenAddRoommate,
  onRemindCccd,
  onPageChange,
  onResetFilters,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const startEntry = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endEntry = Math.min(totalCount, currentPage * pageSize);

  const visibleIds = residents.map((item) => item.id);
  const allVisibleSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.includes(id));

  const renderRowActions = (resident: LandlordResidentItem) => {
    const room = roomsByCode[resident.roomCode];
    const hasVacantSlot = Boolean(room && room.currentOccupants < room.maxOccupants);
    const isReminding = pendingActionsByTarget[resident.id] === 'remind-cccd';

    if (resident.cccdVerificationStatus === 'missing') {
      return (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            disabled={isReminding}
            onClick={() => onRemindCccd(resident.id)}
            className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg border border-amber-300 bg-amber-50 px-2.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-60 cursor-pointer"
          >
            <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            {isReminding
              ? 'Đang gửi...'
              : resident.reminderSentCount > 0
                ? `Đã nhắc (${resident.reminderSentCount})`
                : 'Nhắc gửi CCCD'}
          </button>
          <button
            type="button"
            onClick={() => onOpenDetail(resident.id)}
            title="Xem chi tiết & hồ sơ"
            aria-label={`Xem hồ sơ ${resident.fullName}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-brand-300 hover:text-brand-500 cursor-pointer"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      );
    }

    if (resident.residenceStatus === 'ready_for_batch') {
      return (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onOpenCt01Modal(resident.id)}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-brand-200 bg-brand-50 px-2.5 text-xs font-semibold text-brand-500 transition hover:bg-brand-100 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            Xem mẫu CT01
          </button>
          <button
            type="button"
            onClick={() => onOpenDetail(resident.id)}
            title="Xem chi tiết cư dân"
            aria-label={`Xem chi tiết ${resident.fullName}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-brand-300 hover:text-brand-500 cursor-pointer"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      );
    }

    if (resident.role === 'contract_holder' && hasVacantSlot) {
      return (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => onOpenAddRoommate(resident.roomCode)}
            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-lg border border-brand-200 bg-white px-2.5 text-xs font-semibold text-brand-500 transition hover:border-brand-300 hover:bg-brand-50 cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
            + Thêm bạn cùng phòng
          </button>
          <button
            type="button"
            onClick={() => onOpenDetail(resident.id)}
            title="Xem chi tiết cư dân"
            aria-label={`Xem chi tiết ${resident.fullName}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-brand-300 hover:text-brand-500 cursor-pointer"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => onOpenDetail(resident.id)}
          title="Xem chi tiết cư dân"
          aria-label={`Xem chi tiết ${resident.fullName}`}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-brand-300 hover:text-brand-500 cursor-pointer"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
        </button>

        {resident.role === 'contract_holder' ? (
          <button
            type="button"
            onClick={() => onOpenCt01Modal(resident.id)}
            title="Xem & in mẫu CT01"
            aria-label={`Xem mẫu CT01 của ${resident.fullName}`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-brand-300 hover:text-brand-500 cursor-pointer"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onOpenDetail(resident.id)}
            title="Gỡ người ở cùng khỏi phòng"
            aria-label={`Mở hồ sơ gỡ ${resident.fullName} khỏi phòng`}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50/70 text-rose-600 transition hover:bg-rose-100 cursor-pointer"
          >
            <UserMinus className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  };

  if (residents.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200/80 bg-white px-6 py-14 text-center shadow-soft-sm">
        <p className="font-heading text-base font-bold text-text-primary">
          Không tìm thấy cư dân nào khớp với bộ lọc hiện tại
        </p>
        <p className="mt-1 text-xs text-text-muted">
          Thử đặt lại bộ lọc hoặc xóa từ khóa tìm kiếm để xem toàn bộ cư dân trong cơ sở.
        </p>
        <div className="mt-4">
          <Button type="button" variant="outline" onClick={onResetFilters}>
            Đặt lại bộ lọc
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Danh sách cư dân và hồ sơ tạm trú"
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft-sm"
    >
      {/* Desktop table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[1040px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
              <th className="w-11 px-4 py-3.5 text-center">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={onToggleSelectAllVisible}
                  aria-label="Chọn tất cả cư dân trên trang này"
                  className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500 cursor-pointer"
                />
              </th>
              <th className="px-4 py-3.5">Cư dân &amp; Nhân thân</th>
              <th className="px-4 py-3.5">Vai trò lưu trú</th>
              <th className="px-4 py-3.5">Phòng &amp; Sức chứa</th>
              <th className="px-4 py-3.5">Hồ sơ CCCD &amp; Thường trú</th>
              <th className="px-4 py-3.5">Trạng thái tạm trú</th>
              <th className="px-5 py-3.5 text-right">Thao tác</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {residents.map((resident) => {
              const room = roomsByCode[resident.roomCode];
              const isSelected = selectedIds.includes(resident.id);
              const statusMeta = RESIDENCE_STATUS_META[resident.residenceStatus];
              const hasVacantSlot = Boolean(room && room.currentOccupants < room.maxOccupants);

              return (
                <tr
                  key={resident.id}
                  className={`transition hover:bg-slate-50/70 ${
                    isSelected ? 'bg-brand-50/25' : ''
                  }`}
                >
                  <td className="px-4 py-4 text-center align-middle">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(resident.id)}
                      aria-label={`Chọn cư dân ${resident.fullName}`}
                      className="h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500 cursor-pointer"
                    />
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="flex items-start gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-heading text-xs font-bold ${
                          resident.cccdVerificationStatus === 'missing'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-brand-50 text-brand-500'
                        }`}
                      >
                        {resident.initials}
                      </div>
                      <div className="space-y-1">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(resident.id)}
                          className="flex items-center gap-1.5 text-left font-heading text-sm font-bold text-text-primary hover:text-brand-500 cursor-pointer"
                        >
                          <span>{resident.fullName}</span>
                          {resident.cccdVerificationStatus === 'verified' && (
                            <CheckCircle2
                              className="h-3.5 w-3.5 text-emerald-600"
                              aria-label="Đã xác thực CCCD"
                            />
                          )}
                        </button>
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-text-muted">
                          <span>{resident.gender}</span>
                          <span>•</span>
                          <span className="whitespace-nowrap">
                            Sinh năm: {resident.birthYear}
                          </span>
                          <span>•</span>
                          <span className="whitespace-nowrap font-medium text-text-secondary">
                            SĐT: {resident.phone}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="space-y-1">
                      <span
                        className={`inline-block rounded-lg px-2.5 py-0.5 text-[11px] font-bold ${
                          resident.role === 'contract_holder'
                            ? 'bg-brand-50 text-brand-500 border border-brand-200'
                            : 'bg-slate-100 text-text-secondary border border-slate-200'
                        }`}
                      >
                        {resident.role === 'contract_holder' ? 'Chủ hợp đồng' : 'Người ở cùng'}
                      </span>
                      <div className="text-[11px] text-text-muted">{resident.roleDescription}</div>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="space-y-1.5">
                      <span
                        className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[11px] font-bold ${
                          resident.residenceStatus === 'pending_submission'
                            ? 'border-amber-200 bg-amber-50 text-amber-800'
                            : hasVacantSlot
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-50 text-text-primary'
                        }`}
                      >
                        {resident.roomCode} • {resident.floorLabel}
                      </span>

                      {hasVacantSlot && room ? (
                        <div className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50/70 px-2 py-1 text-[11px] font-semibold text-emerald-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Sức chứa: {room.currentOccupants}/{room.maxOccupants} người (Còn trống{' '}
                          {room.maxOccupants - room.currentOccupants} chỗ)
                        </div>
                      ) : (
                        <div className="text-[11px] text-text-muted">
                          {resident.role === 'roommate'
                            ? `Ngày vào ở: ${formatIsoToDisplayDate(resident.moveInDateIso)}`
                            : room
                              ? `Sức chứa: ${room.currentOccupants}/${room.maxOccupants} người (Đã đủ)`
                              : ''}
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    {resident.cccdVerificationStatus === 'missing' ? (
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          Chưa tải ảnh CCCD &amp; Nơi cấp
                        </div>
                        <div className="text-[11px] text-rose-600 font-medium">
                          Chưa đủ dữ liệu xuất CT01
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-text-primary">
                          <span>{resident.cccdMasked}</span>
                          <ShieldCheck
                            className="h-3.5 w-3.5 text-emerald-600"
                            aria-label="Đã xác minh chip CCCD"
                          />
                        </div>
                        <div className="text-[11px] text-text-muted">
                          Thường trú: {resident.permanentAddress}
                        </div>
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-4 align-top">
                    <span
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                    >
                      {resident.residenceStatus === 'pending_submission' ? (
                        <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      ) : (
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                          aria-hidden="true"
                        />
                      )}
                      {statusMeta.label}
                    </span>
                  </td>

                  <td className="px-5 py-4 align-top text-right">{renderRowActions(resident)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="divide-y divide-slate-100 lg:hidden">
        {residents.map((resident) => {
          const isSelected = selectedIds.includes(resident.id);
          const statusMeta = RESIDENCE_STATUS_META[resident.residenceStatus];
          return (
            <div key={resident.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect(resident.id)}
                    aria-label={`Chọn cư dân ${resident.fullName}`}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-500"
                  />
                  <div>
                    <button
                      type="button"
                      onClick={() => onOpenDetail(resident.id)}
                      className="font-heading text-sm font-bold text-text-primary hover:text-brand-500 text-left cursor-pointer"
                    >
                      {resident.fullName} ({resident.roomCode})
                    </button>
                    <div className="text-xs text-text-muted">
                      {resident.gender} • {resident.phone}
                    </div>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.badgeClass}`}
                >
                  {statusMeta.label}
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-text-muted">
                  CCCD: <strong className="text-text-primary">{resident.cccdMasked}</strong>
                </span>
                {renderRowActions(resident)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Sticky Bulk Action Bar + Pagination */}
      <div className="border-t border-slate-100 bg-white">
        {selectedIds.length > 0 && (
          <div className="flex flex-col gap-2.5 border-b border-indigo-100 bg-brand-50/50 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-lg bg-brand-500 px-2 font-heading text-xs font-bold tabular-nums text-white">
                {String(selectedIds.length).padStart(2, '0')}
              </span>
              <span className="font-medium text-text-primary">
                Đang chọn{' '}
                <strong>{String(selectedIds.length).padStart(2, '0')} hồ sơ cư dân</strong> để
                xuất danh sách tạm trú
              </span>
              <button
                type="button"
                onClick={onClearSelection}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-text-muted hover:bg-white hover:text-text-primary cursor-pointer"
              >
                <X className="h-3 w-3" aria-hidden="true" />
                Bỏ chọn
              </button>
            </div>

            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={onExportSelected}
              className="h-9 rounded-xl bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-600 shadow-soft-sm whitespace-nowrap"
            >
              <Download className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Xuất {String(selectedIds.length).padStart(2, '0')} hồ sơ này ra file Excel nộp Công
              an
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        )}

        <div className="flex flex-col items-center justify-between gap-3 px-5 py-3.5 sm:flex-row">
          <p className="text-xs text-text-muted">
            Hiển thị{' '}
            <span className="font-semibold text-text-primary">
              {startEntry} - {endEntry}
            </span>{' '}
            trên tổng số{' '}
            <span className="font-semibold text-text-primary">{totalCount}</span> cư dân lưu trú
          </p>

          <nav aria-label="Phân trang danh sách cư dân" className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              aria-label="Trang trước"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-text-secondary transition hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => {
              const isCurrent = page === currentPage;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => onPageChange(page)}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold tabular-nums transition cursor-pointer ${
                    isCurrent
                      ? 'bg-brand-500 text-white shadow-soft-sm'
                      : 'border border-slate-200 bg-white text-text-secondary hover:bg-slate-50'
                  }`}
                >
                  {page}
                </button>
              );
            })}

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              aria-label="Trang tiếp theo"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-text-secondary transition hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
    </section>
  );
};
