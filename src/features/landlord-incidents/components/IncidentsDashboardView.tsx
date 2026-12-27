import { AlertTriangle, CheckCircle2, Clock3, Info, Plus, Search, Wrench } from 'lucide-react';

import { Button, EmptyState } from '@/components/ui';

import { INCIDENT_FILTER_TABS, INCIDENT_STATUS_META } from '../constants';
import type { IncidentsDashboardViewProps, LandlordIncidentTicket } from '../types';
import { formatVnd } from '../utils/helpers';

function renderPrimaryAction(
  ticket: LandlordIncidentTicket,
  isPending: boolean,
  onOpenIntake: (ticketId: string) => void,
  onOpenComplete: (ticketId: string) => void,
  onOpenDetail: (ticketId: string) => void,
  onRemindAcceptance: (ticketId: string) => void,
) {
  if (ticket.status === 'new') {
    return (
      <Button
        type="button"
        variant="primary"
        size="sm"
        disabled={isPending}
        onClick={() => onOpenIntake(ticket.id)}
      >
        Tiếp nhận
      </Button>
    );
  }

  if (ticket.status === 'in_progress') {
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isPending}
        onClick={() => onOpenComplete(ticket.id)}
      >
        Báo xong
      </Button>
    );
  }

  if (ticket.status === 'awaiting_acceptance') {
    return (
      <div className="flex items-center justify-end gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={() => onRemindAcceptance(ticket.id)}
          className="text-brand-600 hover:bg-brand-50 hover:text-brand-700"
        >
          Nhắc duyệt
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onOpenDetail(ticket.id)}
          className="text-text-secondary hover:bg-slate-100"
        >
          Xem
        </Button>
      </div>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => onOpenDetail(ticket.id)}
      className="text-text-secondary hover:bg-slate-100 hover:text-text-primary"
    >
      Xem
    </Button>
  );
}

export function IncidentsDashboardView({
  overview,
  tickets,
  activeTab,
  searchQuery,
  tabCounts,
  pendingTicketId,
  onChangeTab,
  onChangeSearch,
  onResetFilters,
  onOpenCreate,
  onOpenIntake,
  onOpenComplete,
  onOpenDetail,
  onRemindAcceptance,
}: IncidentsDashboardViewProps) {
  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-[20px] border border-slate-200/80 bg-white shadow-soft-sm">
        {/* Header & Filter Tabs Bar (Image #1) */}
        <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Wrench className="h-5 w-5" />
            </span>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 className="font-heading text-lg font-bold text-text-primary">
                Báo Cáo Sự Cố &amp; Sửa Chữa
              </h1>
              <span className="text-xs font-medium text-text-muted">
                • Tiếp nhận hỏng hóc, điều phối thợ &amp; nghiệm thu chi phí (UC-25)
              </span>
            </div>
          </div>

          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0"
            role="tablist"
            aria-label="Lọc trạng thái sự cố"
          >
            {INCIDENT_FILTER_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const countText = String(tabCounts[tab.id]).padStart(2, '0');
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onChangeTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    isActive ? tab.activeClass : tab.idleClass
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white/80 text-current'
                    }`}
                  >
                    {countText}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Urgent strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-3">
          <div className="relative min-w-[240px] flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => onChangeSearch(event.target.value)}
              placeholder="Tìm theo mã ticket, phòng, sự cố, người báo..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            {overview.summary.urgentOpenCount > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-semibold text-rose-700">
                <AlertTriangle className="h-3.5 w-3.5" />
                {overview.summary.urgentOpenCount} sự cố khẩn cấp chưa đóng
              </span>
            )}
            <span className="text-text-muted">
              {overview.propertyName} ({overview.occupiedRoomsCount}/{overview.totalRoomsCount}{' '}
              phòng đang thuê)
            </span>
          </div>
        </div>

        {/* Incidents Table */}
        {tickets.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={<Wrench className="h-8 w-8 text-brand-500" />}
              title="Không có phiếu sự cố phù hợp"
              description="Thử chọn bộ lọc trạng thái khác hoặc lập phiếu sửa chữa mới cho phòng đang quản lý."
              actionLabel="Đặt lại bộ lọc"
              onAction={onResetFilters}
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-text-muted">
                  <th className="px-5 py-3.5"># Mã Ticket &amp; Phòng</th>
                  <th className="px-4 py-3.5">Nội dung sự cố &amp; Đính kèm</th>
                  <th className="px-4 py-3.5">Người báo &amp; Thời gian</th>
                  <th className="px-4 py-3.5">Chi phí &amp; Bên chịu phí</th>
                  <th className="px-4 py-3.5">Trạng thái xử lý</th>
                  <th className="px-5 py-3.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {tickets.map((ticket) => {
                  const statusMeta = INCIDENT_STATUS_META[ticket.status];
                  const displayedCost = ticket.actualCostVnd ?? ticket.estimatedCostVnd;

                  return (
                    <tr
                      key={ticket.id}
                      className="transition-colors hover:bg-brand-50/25"
                    >
                      <td className="px-5 py-4 align-top">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                            {ticket.roomCode}
                          </span>
                          <span className="text-xs font-medium text-text-secondary">
                            {ticket.floorLabel}
                          </span>
                        </div>
                        <div className="mt-1.5 text-xs font-medium text-text-muted">
                          {ticket.ticketCode}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <button
                          type="button"
                          onClick={() => {
                            if (ticket.status === 'new') {
                              onOpenIntake(ticket.id);
                            } else if (ticket.status === 'in_progress') {
                              onOpenComplete(ticket.id);
                            } else {
                              onOpenDetail(ticket.id);
                            }
                          }}
                          className="text-left font-semibold text-text-primary transition-colors hover:text-brand-600"
                        >
                          {ticket.title}
                        </button>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              ticket.status === 'awaiting_acceptance'
                                ? 'text-emerald-600'
                                : ticket.status === 'new'
                                  ? 'text-brand-600'
                                  : 'text-text-secondary'
                            }`}
                          >
                            {ticket.status === 'closed' ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-amber-500" />
                            ) : (
                              <Clock3 className="h-3.5 w-3.5" />
                            )}
                            {ticket.attachmentSummaryLabel}
                          </span>
                          {ticket.urgencyHintLabel && ticket.priority === 'urgent' && (
                            <span className="rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                              ! {ticket.urgencyHintLabel}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        <div className="font-semibold text-text-primary">{ticket.reporterName}</div>
                        <div className="mt-1 text-xs text-text-muted">
                          {ticket.reporterPhone} •{' '}
                          <span
                            className={
                              ticket.priority === 'urgent' && ticket.status === 'new'
                                ? 'font-semibold text-rose-600'
                                : ''
                            }
                          >
                            {ticket.reportedAtLabel}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-4 align-top">
                        {displayedCost !== null ? (
                          <div>
                            <div
                              className={`font-bold ${
                                ticket.costBearer === 'tenant'
                                  ? 'text-rose-600'
                                  : 'text-text-primary'
                              }`}
                            >
                              {formatVnd(displayedCost)}
                              {ticket.actualCostVnd === null && (
                                <span className="ml-1 text-xs font-normal text-text-muted">
                                  (dự kiến)
                                </span>
                              )}
                            </div>
                            <span
                              className={`mt-1 inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                ticket.costBearer === 'tenant'
                                  ? 'border-rose-200 bg-rose-50 text-rose-700'
                                  : 'border-slate-200 bg-slate-50 text-text-secondary'
                              }`}
                            >
                              {ticket.costBearerSummaryLabel}
                            </span>
                          </div>
                        ) : (
                          <div>
                            <div className="text-xs font-medium italic text-text-muted">
                              Chưa phát sinh
                            </div>
                            <div className="mt-1 text-xs text-text-secondary">
                              {ticket.costBearerSummaryLabel}
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4 align-top">
                        <span
                          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${
                            ticket.status === 'new' && ticket.priority === 'urgent'
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : statusMeta.badgeClass
                          }`}
                        >
                          {ticket.status === 'new' && ticket.priority === 'urgent'
                            ? 'Mới • Khẩn cấp'
                            : ticket.status === 'closed'
                              ? 'Đã đóng (Đạt)'
                              : statusMeta.label}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right align-top">
                        {renderPrimaryAction(
                          ticket,
                          pendingTicketId === ticket.id,
                          onOpenIntake,
                          onOpenComplete,
                          onOpenDetail,
                          onRemindAcceptance,
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* UC-25 Footer Bar (Image #1) */}
        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-text-secondary">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
            <span>
              <strong className="font-semibold text-text-primary">Quy tắc UC-25:</strong> Phiếu
              sửa chữa ở trạng thái &ldquo;Chờ nghiệm thu&rdquo; quá 5 ngày sẽ tự động đóng và ghi
              nhận chi phí vào kỳ bill kế tiếp.
            </span>
          </p>

          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={onOpenCreate}
            className="shrink-0 gap-1.5 whitespace-nowrap rounded-xl"
          >
            <Plus className="h-4 w-4" />
            Tạo phiếu sửa chữa mới
          </Button>
        </div>
      </section>
    </div>
  );
}
