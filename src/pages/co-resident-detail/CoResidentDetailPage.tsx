import React from 'react';
import { Link, useParams } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import CoResidentDetailFeature from '@/features/co-resident-detail';

export const CoResidentDetailPage: React.FC = () => {
  const { id, residentId } = useParams<{ id: string; residentId: string }>();

  if (!id?.trim() || !residentId?.trim()) {
    return (
      <div className="mx-auto my-16 max-w-md space-y-4 text-center">
        <h1 className="font-heading text-xl font-bold text-text-primary">
          Vui lòng chọn thành viên ở cùng để xem chi tiết
        </h1>
        <p className="text-sm text-text-muted">
          Truy cập từ danh sách người ở cùng của hợp đồng thuê phòng để xem hồ sơ cư trú chi tiết.
        </p>
        <div className="pt-1">
          <Link
            to={
              id?.trim()
                ? ROUTES.CONTRACT_CO_RESIDENTS_BY_ID.replace(':id', encodeURIComponent(id.trim()))
                : ROUTES.CONTRACTS
            }
            className="text-brand-500 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 rounded-xs"
          >
            {id?.trim() ? 'Danh sách người ở cùng' : 'Danh sách hợp đồng'}
          </Link>
        </div>
      </div>
    );
  }

  return <CoResidentDetailFeature key={`${id}:${residentId}`} />;
};

export default CoResidentDetailPage;
