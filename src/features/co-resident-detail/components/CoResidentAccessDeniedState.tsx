import React from 'react';
import { useNavigate } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import { LockIcon } from '@/components/ui/icons';

import type { CoResidentAccessDeniedStateProps } from '../types';

export const CoResidentAccessDeniedState: React.FC<CoResidentAccessDeniedStateProps> = ({
  contractId,
}) => {
  const navigate = useNavigate();

  const handleNavigateCoResidents = () => {
    navigate(
      contractId
        ? ROUTES.CONTRACT_CO_RESIDENTS_BY_ID.replace(':id', encodeURIComponent(contractId))
        : ROUTES.CONTRACTS
    );
  };

  return (
    <div
      role="alert"
      className="max-w-lg mx-auto my-12 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs"
    >
      <div className="w-12 h-12 mx-auto rounded-pill bg-warning-soft text-warning-text flex items-center justify-center">
        <span aria-hidden="true">
          <LockIcon className="w-5 h-5" />
        </span>
      </div>

      <h2 className="text-base sm:text-lg font-bold font-heading text-text-primary">
        Hồ sơ không có quyền truy cập
      </h2>

      <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
        Bạn không thuộc danh sách lưu trú hợp lệ của hợp đồng này hoặc không có quyền xem thông tin
        cá nhân của thành viên ở cùng theo chính sách bảo mật nội bộ RentMate.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={handleNavigateCoResidents}
          className="w-full sm:w-auto"
        >
          Danh sách người ở cùng
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => navigate(ROUTES.CONTRACTS)}
          className="w-full sm:w-auto"
        >
          Danh sách hợp đồng
        </Button>
      </div>
    </div>
  );
};

export default CoResidentAccessDeniedState;
