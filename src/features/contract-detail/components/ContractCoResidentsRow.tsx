import React from 'react';
import { Link } from 'react-router-dom';

import arrowRightSmSvg from '@/assets/contract-detail/arrow-right-sm.svg';
import coResidentsSvg from '@/assets/contract-detail/co-residents.svg';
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
    <div className="pt-3.5 pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
      <dt className="text-sm sm:text-base text-text-secondary sm:w-56 shrink-0">Người ở cùng</dt>
      <dd className="flex-1 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <img src={coResidentsSvg} alt="" aria-hidden="true" className="shrink-0" />
          <span className="text-sm sm:text-base font-medium text-text-primary">
            {formatCoResidentCountLabel(coResidents.length)}
          </span>
          <span className="text-sm sm:text-base text-text-muted">
            (Đang ở {room.currentOccupants}/{room.maxOccupants} người tối đa)
          </span>
        </div>

        <Link
          to={coResidentsPath}
          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-500 hover:text-brand-600 w-fit rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
        >
          <span>
            {coResidents.length > 0 ? 'Xem người ở cùng' : 'Xem danh sách người ở cùng'}
          </span>
          <img src={arrowRightSmSvg} alt="" aria-hidden="true" className="shrink-0" />
        </Link>
      </dd>
    </div>
  );
};

export default ContractCoResidentsRow;
