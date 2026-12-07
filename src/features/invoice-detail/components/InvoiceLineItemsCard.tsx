import React from 'react';

import { formatCurrency } from '@/utils';

import type { InvoiceLineItemsCardProps } from '../types';

export const InvoiceLineItemsCard: React.FC<InvoiceLineItemsCardProps> = ({
  items,
  payableTotal,
}) => {
  return (
    <section
      aria-labelledby="invoice-line-items-heading"
      className="w-full bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-6 shadow-soft-xs flex flex-col gap-4"
    >
      <div className="pb-4 border-b border-border-subtle flex items-center justify-between gap-3">
        <h2
          id="invoice-line-items-heading"
          className="text-base font-heading font-bold text-text-primary"
        >
          Các khoản phí trong kỳ
        </h2>
        <span className="text-xs text-text-muted shrink-0">Đơn vị: VNĐ</span>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-border-subtle">
              <th
                scope="col"
                className="pb-3 pr-3 text-xs sm:text-sm font-heading font-bold text-text-muted w-[24%] min-w-[96px]"
              >
                Khoản mục
              </th>
              <th
                scope="col"
                className="pb-3 px-2 sm:px-3 text-xs sm:text-sm font-heading font-bold text-text-muted"
              >
                Diễn giải &amp; Chỉ số
              </th>
              <th
                scope="col"
                className="pb-3 pl-3 text-xs sm:text-sm font-heading font-bold text-text-muted text-right whitespace-nowrap"
              >
                Thành tiền
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border-subtle/70">
            {items.map((item) => (
              <tr key={item.id} className="align-top">
                <td className="py-3.5 pr-3 text-xs sm:text-sm font-semibold text-text-primary leading-snug">
                  {item.title}
                </td>
                <td className="py-3.5 px-2 sm:px-3 text-xs sm:text-sm text-text-secondary leading-snug">
                  <div className="flex flex-col gap-1">
                    <span>{item.calculationText}</span>
                    {item.meterRangeText && (
                      <span className="text-[11px] text-text-muted">{item.meterRangeText}</span>
                    )}
                    {item.warningBadgeText && (
                      <span className="w-fit px-2 py-1 rounded-xs bg-warning-soft border border-warning-border text-[11px] text-warning-text leading-snug">
                        {item.warningBadgeText}
                      </span>
                    )}
                    {item.reason && (
                      <span className="text-xs text-text-muted">Lý do: {item.reason}</span>
                    )}
                  </div>
                </td>
                <td className="py-3.5 pl-3 text-xs sm:text-sm font-medium text-text-primary text-right whitespace-nowrap">
                  {formatCurrency(item.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pt-4 border-t border-border-subtle flex items-center justify-between gap-4">
        <span className="text-base font-heading font-bold text-text-primary">
          Tổng tiền hóa đơn:
        </span>
        <span className="text-base font-heading font-bold text-text-primary">
          {formatCurrency(payableTotal)}
        </span>
      </div>
    </section>
  );
};

export default InvoiceLineItemsCard;
