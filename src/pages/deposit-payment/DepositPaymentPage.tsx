import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import DepositPaymentFeature from '@/features/deposit-payment';

export const DepositPaymentPage: React.FC = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const contractId = searchParams.get('contractId')?.trim() ?? '';
  const targetKey = contractId || id?.trim() ? `${id?.trim() ?? ''}:${contractId}` : '';
  if (!targetKey) {
    return (
      <div className="mx-auto my-16 max-w-md space-y-4 text-center">
        <h1 className="font-heading text-xl font-bold text-text-primary">
          Vui lòng chọn phòng hoặc hợp đồng để thanh toán tiền cọc
        </h1>
        <Link
          to={ROUTES.ROOMS}
          className="text-brand-500 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
        >
          Tìm phòng
        </Link>
      </div>
    );
  }
  return <DepositPaymentFeature key={targetKey} />;
};

export default DepositPaymentPage;
