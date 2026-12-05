import React from 'react';
import { Link, useParams } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import ContractTerminationFeature from '@/features/contract-termination';

export const ContractTerminationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  if (!id?.trim()) {
    return (
      <div className="mx-auto my-16 max-w-md space-y-4 text-center">
        <h1 className="font-heading text-xl font-bold text-text-primary">
          Vui lòng chọn hợp đồng để gửi yêu cầu trả phòng
        </h1>
        <p className="text-sm text-text-muted">
          Mở trang chi tiết hợp đồng đang hiệu lực để gửi thông báo trả phòng và theo dõi tiến trình
          thanh lý cọc.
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

  return <ContractTerminationFeature key={id} />;
};

export default ContractTerminationPage;
