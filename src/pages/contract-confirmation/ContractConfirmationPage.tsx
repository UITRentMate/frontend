import React from 'react';
import { Link, useParams } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import ContractConfirmationFeature from '@/features/contract-confirmation';

export const ContractConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  if (!id?.trim()) {
    return (
      <div className="mx-auto my-16 max-w-md space-y-4 text-center">
        <h1 className="font-heading text-xl font-bold text-text-primary">
          Vui lòng chọn hợp đồng để kiểm tra thông tin
        </h1>
        <p className="text-sm text-text-muted">
          Mở bản nháp hợp đồng từ danh sách hợp đồng của bạn để đối chiếu điều khoản và chỉ số bàn
          giao trước khi xác nhận.
        </p>
        <div className="pt-1">
          <Link
            to={ROUTES.CONTRACTS}
            className="text-brand-500 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
          >
            Danh sách hợp đồng
          </Link>
        </div>
      </div>
    );
  }

  return <ContractConfirmationFeature key={id} />;
};

export default ContractConfirmationPage;
