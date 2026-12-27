import React from 'react';
import { Link, useParams } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import CoResidentsFeature from '@/features/co-residents';

export const CoResidentsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  if (!id?.trim()) {
    return (
      <div className="mx-auto my-16 max-w-md space-y-4 text-center">
        <h1 className="font-heading text-xl font-bold text-text-primary">
          Vui lòng chọn hợp đồng để xem danh sách người ở cùng
        </h1>
        <p className="text-sm text-text-muted">
          Mở chi tiết hợp đồng thuê phòng từ danh sách hợp đồng để xem thông tin các thành viên đang
          cư trú cùng phòng.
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

  return <CoResidentsFeature key={id} />;
};

export default CoResidentsPage;
