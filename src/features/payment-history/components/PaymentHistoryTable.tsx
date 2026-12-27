import React from 'react';
import { Link } from 'react-router-dom';

import verifiedDoubleTickSvg from '@/assets/payment-history/verified-double-tick.svg';
import { ROUTES } from '@/routes/paths';
import { formatCurrency } from '@/utils';

import { PAYMENT_HISTORY_STATUS_META } from '../constants';
import {
  formatPeriodShortLabel,
  getEffectiveTransactionAmount,
} from '../utils/validation';
import type { PaymentHistoryTableProps } from '../types';

export const PaymentHistoryTable: React.FC<PaymentHistoryTableProps> = ({
  records,
  totalFiltered,
  page,
  limit,
  isRefreshing,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalFiltered / limit));

  return (
    <section
      aria-label="Bảng lịch sử giao dịch thanh toán"
      aria-busy={isRefreshing}
      className={`w-full bg-surface-card border border-brand-200 rounded-sm shadow-soft-xs overflow-hidden transition-opacity ${
        isRefreshing ? 'opacity-65' : ''
      }`}
    >
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead>
            <tr className="border-b border-brand-200 bg-surface-card">
              <th
                scope="col"
                className="px-4 py-3 text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-text-secondary whitespace-nowrap"
              >
                THỜI GIAN
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-text-secondary whitespace-nowrap"
              >
                HÓA ĐƠN &amp; PHÒNG
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-text-secondary whitespace-nowrap"
              >
                SỐ TIỀN GIAO DỊCH
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-text-secondary whitespace-nowrap"
              >
                KẾT QUẢ XÁC NHẬN
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-[11px] leading-[14px] font-semibold uppercase tracking-wider text-text-secondary text-right whitespace-nowrap"
              >
                THAO TÁC
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-brand-200">
            {records.map((record) => {
              const statusMeta = PAYMENT_HISTORY_STATUS_META[record.status];
              const amount = getEffectiveTransactionAmount(record);
              const detailPath = ROUTES.INVOICE_DETAIL_BY_ID.replace(
                ':id',
                encodeURIComponent(record.invoiceId)
              );

              return (
                <tr key={record.id} className="hover:bg-canvas/45 transition-colors">
                  <td className="px-4 py-4 align-top whitespace-nowrap">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-text-primary">
                        {record.submittedDate}
                      </span>
                      <span className="text-[13px] leading-[18px] font-mono font-medium text-text-muted">
                        {record.submittedTime}
                      </span>
                      {record.status === 'CONFIRMED' && record.reviewedAt && (
                        <span className="pt-1 inline-flex items-center gap-1 text-[11px] text-secondary-700">
                          <img
                            src={verifiedDoubleTickSvg}
                            alt=""
                            aria-hidden="true"
                            className="block shrink-0"
                          />
                          <span>Xác nhận: {record.reviewedAt}</span>
                        </span>
                      )}
                      {record.status === 'REJECTED' && record.reviewedAt && (
                        <span className="pt-1 text-[11px] text-danger">
                          Đối soát: {record.reviewedAt}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-sm font-medium text-text-primary">
                        {record.invoiceCode}
                      </span>
                      <span className="text-xs text-text-secondary">
                        {formatPeriodShortLabel(record.billingMonth)} • {record.roomCode} /{' '}
                        {record.contractCode}
                      </span>
                      <span
                        className={`pt-1 text-xs text-text-muted ${
                          record.isExternalTransferNote ? 'italic' : ''
                        }`}
                      >
                        {record.description}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top whitespace-nowrap">
                    <span className="font-heading text-lg font-bold text-brand-500">
                      {formatCurrency(amount)}
                    </span>
                  </td>

                  <td className="px-4 py-4 align-top max-w-[260px]">
                    <div className="flex flex-col items-start gap-1">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-pill text-xs font-semibold ${statusMeta.pillClassName}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`size-1.5 rounded-pill shrink-0 ${statusMeta.dotClassName}`}
                        />
                        <span>{statusMeta.label}</span>
                      </span>
                      <span className={`text-xs leading-snug ${statusMeta.subTextClassName}`}>
                        {record.status === 'REJECTED' && record.rejectionReason
                          ? record.rejectionReason
                          : statusMeta.subLabel}
                      </span>
                    </div>
                  </td>

                  <td className="px-4 py-4 align-top text-right whitespace-nowrap">
                    <Link
                      to={detailPath}
                      className="inline-flex items-center justify-center px-3 py-1.5 rounded-xs border border-brand-200 bg-surface-card text-xs font-semibold text-brand-500 hover:bg-brand-50 hover:text-brand-600 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
                    >
                      Xem hóa đơn
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="border-t border-brand-200 bg-surface-card px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-3 text-text-secondary">
          <p>
            Hiển thị <strong className="font-bold text-text-primary">{totalFiltered}</strong> giao
            dịch đối soát
          </p>

          {totalPages > 1 && (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="px-2 py-1 rounded-xs border border-brand-200 text-xs font-medium text-text-primary hover:bg-brand-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                Trước
              </button>
              <span className="text-text-muted">
                Trang {page}/{totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="px-2 py-1 rounded-xs border border-brand-200 text-xs font-medium text-text-primary hover:bg-brand-50 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                Sau
              </button>
            </div>
          )}
        </div>

        <p className="text-text-muted">
          Thông tin giao dịch theo dữ liệu được ghi nhận trên RentMate
        </p>
      </div>
    </section>
  );
};

export default PaymentHistoryTable;
