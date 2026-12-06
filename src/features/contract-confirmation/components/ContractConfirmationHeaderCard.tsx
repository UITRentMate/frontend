import React from 'react';

import roomSnapshotFallbackImg from '@/assets/contract-confirmation/room-snapshot-fallback.png';

import {
  CONTRACT_CONFIRMATION_ROLE_LABELS,
  CONTRACT_CONFIRMATION_STATUS_MAP,
} from '../constants';
import type {
  ContractConfirmationHeaderCardProps,
  ContractConfirmationStatusTone,
} from '../types';

const STATUS_TAG_STYLES: Record<ContractConfirmationStatusTone, string> = {
  warning: 'bg-warning-soft border-warning-border text-warning-text',
  success: 'bg-secondary-50 border-secondary-200 text-secondary-700',
  settled: 'bg-settled-soft border-settled-border text-settled-text',
  danger: 'bg-danger-soft border-danger-border text-danger',
  muted: 'bg-surface-muted border-border-subtle text-text-secondary',
};

export const ContractConfirmationHeaderCard: React.FC<ContractConfirmationHeaderCardProps> = ({
  contractCode,
  status,
  viewerRole,
  room,
}) => {
  const statusMeta = CONTRACT_CONFIRMATION_STATUS_MAP[status];
  const statusTagStyle = STATUS_TAG_STYLES[statusMeta.tone];
  const roleLabel = CONTRACT_CONFIRMATION_ROLE_LABELS[viewerRole];
  const isReadOnlyRole = viewerRole !== 'PRIMARY_TENANT';

  return (
    <section
      aria-labelledby="contract-confirmation-title"
      className="bg-surface-card border border-border-subtle rounded-lg p-5 sm:p-8 shadow-soft-xs flex flex-col md:flex-row md:items-center justify-between gap-5"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-xs border text-xs font-semibold ${statusTagStyle}`}
          >
            {statusMeta.label}
          </span>
          <span
            className={`inline-flex items-center px-3 py-1 rounded-xs border text-xs font-semibold ${
              isReadOnlyRole
                ? 'bg-surface-muted border-border-subtle text-text-secondary'
                : 'bg-settled-soft border-settled-border text-brand-500'
            }`}
          >
            {roleLabel}
          </span>
        </div>

        <h1
          id="contract-confirmation-title"
          className="text-base sm:text-lg font-heading font-semibold text-text-primary pt-0.5"
        >
          Kiểm tra thông tin hợp đồng
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          <strong className="text-base sm:text-lg font-semibold text-text-primary">
            {room.title}
          </strong>
          <span aria-hidden="true" className="text-text-disabled">
            •
          </span>
          <span className="bg-canvas border border-border-subtle/80 rounded-xs px-2 py-0.5 text-xs text-text-muted">
            Mã hợp đồng: {contractCode}
          </span>
        </div>
      </div>

      <div className="border-t md:border-t-0 md:border-l border-border-subtle pt-4 md:pt-0 md:pl-6 flex items-center gap-4 shrink-0">
        <div className="w-16 h-16 rounded-sm bg-canvas overflow-hidden shrink-0 border border-border-subtle">
          <img
            src={room.imageUrl || roomSnapshotFallbackImg}
            alt={room.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-text-muted">Bàn giao dự kiến</span>
          <strong className="text-sm font-bold text-text-primary">
            {room.expectedHandoverDate}
          </strong>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-secondary-600 pt-0.5">
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-pill bg-secondary-500 shrink-0" />
            <span>{room.readinessLabel}</span>
          </span>
        </div>
      </div>
    </section>
  );
};

export default ContractConfirmationHeaderCard;
