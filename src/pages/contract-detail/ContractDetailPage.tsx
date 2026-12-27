import React from 'react';
import { Link, useParams } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import ContractDetailFeature from '@/features/contract-detail';

export const ContractDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  if (!id?.trim()) {
    return (
      <div className="mx-auto my-16 max-w-md space-y-4 text-center">
        <h1 className="font-heading text-xl font-bold text-text-primary">
          Vui lòng chọn hợp đồng để xem chi tiết
        </h1>
        <p className="text-sm text-text-muted">
          Truy cập từ danh sách hợp đồng hoặc phòng đã thuê để xem đầy đủ điều khoản pháp lý và chỉ
          số bàn giao.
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

  return <ContractDetailFeature key={id} />;
};

export default ContractDetailPage;
