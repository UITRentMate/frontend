import React from 'react';
import { Link, useParams } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import DepositPaymentFeature from '@/features/deposit-payment';

export const DepositPaymentPage: React.FC = () => {
  const { id } = useParams();
  if (!id?.trim()) {
    return (
      <div className="mx-auto my-16 max-w-md space-y-4 text-center">
        <h1 className="font-heading text-xl font-bold text-text-primary">
          Vui lòng chọn phòng để thanh toán tiền cọc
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
  return <DepositPaymentFeature key={id} />;
};

export default DepositPaymentPage;
