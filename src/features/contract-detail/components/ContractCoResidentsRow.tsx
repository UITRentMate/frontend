import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import { formatCoResidentCountLabel } from '../utils/validation';
import type { ContractCoResidentsRowProps } from '../types';

export const ContractCoResidentsRow: React.FC<ContractCoResidentsRowProps> = ({
  contractId,
  room,
  coResidents,
}) => {
  const coResidentsPath = ROUTES.CONTRACT_CO_RESIDENTS_BY_ID.replace(
    ':id',
    encodeURIComponent(contractId)
  );

  return (
    <div className="pt-3 pb-0.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
      <dt className="text-muted sm:w-44 shrink-0">Người ở cùng</dt>
      <dd className="flex-1 flex flex-wrap items-center justify-between gap-2">
        <span className="text-ink tabular-nums">
          <strong className="font-semibold">
            {formatCoResidentCountLabel(coResidents.length)}
          </strong>{' '}
          <span className="text-xs text-muted">
            ({room.currentOccupants}/{room.maxOccupants} người tối đa)
          </span>
        </span>

        <Link
          to={coResidentsPath}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
        >
          <span>Quản lý</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </dd>
    </div>
  );
};

export default ContractCoResidentsRow;
