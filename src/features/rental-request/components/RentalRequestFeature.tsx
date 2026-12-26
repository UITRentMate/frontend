import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';

import { useAuth } from '@/hooks/useAuth';
import { roommateMatchingApi } from '@/features/roommate-matching-api/api/roommateMatchingApi';
import { roommateMatchingKeys } from '@/features/roommate-matching-api/hooks/roommateMatchingKeys';
import { ROUTES } from '@/routes/paths';
import { isValidUuid } from '@/utils/contractValidators';

import Loading from '@/components/ui/Loading';
import Button from '@/components/ui/Button';
import { AlertCircleIcon } from '@/components/ui/icons';

import { BreadcrumbHeader } from './BreadcrumbHeader';
import { TenantInfoCard } from './TenantInfoCard';
import { RentalPlanCard } from './RentalPlanCard';
import { ActionCard } from './ActionCard';
import { RoomSummarySidebar } from './RoomSummarySidebar';
import { RentalRequestSuccessView } from './RentalRequestSuccessView';
import {
  useRentalRoomDetail,
  useTenantProfile,
  useSubmitRentalRequest,
} from '../hooks';
import { validateMoveInDate, validateTenantCount } from '../utils/validation';
import type { ContractDurationOption } from '../types';

export const RentalRequestFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const roomId = id?.trim() ?? '';
  const hasValidRoomId = isValidUuid(roomId);
  const {
    data: room,
    isLoading: isLoadingRoom,
    isError: isRoomError,
    refetch: refetchRoom,
  } = useRentalRoomDetail(roomId);
  const { data: tenant, isLoading: isLoadingTenant } = useTenantProfile();
  const submitMutation = useSubmitRentalRequest();

  const myGroupQuery = useQuery({
    queryKey: roommateMatchingKeys.myGroup(user?.id ?? 'anonymous'),
    queryFn: ({ signal }) => roommateMatchingApi.getMyGroup(signal),
    enabled: user?.role === 'tenant',
    retry: false,
    staleTime: 60_000,
  });

  const myGroup = myGroupQuery.data ?? null;
  const myGroupErrorCode = (myGroupQuery.error as { code?: string } | null)?.code;
  const hasUnexpectedGroupError =
    myGroupQuery.isError &&
    myGroupErrorCode !== 'ROOMMATE_GROUP_NOT_FOUND' &&
    myGroupErrorCode !== 'ROOMMATE_PROFILE_REQUIRED';
  const myGroupMember = myGroup?.members.find((member) => member.userId === user?.id);
  const isGroupLeader = myGroupMember?.role === 'LEADER';
  const groupLocked = myGroup?.status === 'LOCKED_IN_RENTAL';
  const groupExceedsCapacity = Boolean(
    myGroup && room && myGroup.activeMemberCount > room.specs.maxTenants,
  );
  const canUseGroup = Boolean(
    myGroup && isGroupLeader && !groupLocked && !groupExceedsCapacity,
  );

  // Form State
  const [moveInDate, setMoveInDate] = useState('');
  const [tenantCount, setTenantCount] = useState(1);
  const [contractDuration, setContractDuration] =
    useState<ContractDurationOption>('12_months');
  const [noteToLandlord, setNoteToLandlord] = useState('');
  const [applyAsGroup, setApplyAsGroup] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Field validation error states
  const [dateError, setDateError] = useState<string | null>(null);
  const [tenantCountError, setTenantCountError] = useState<string | null>(null);
  const [generalError, setGeneralError] = useState<string | null>(null);

  const handleBack = () => {
    navigate(room?.id ? `/rooms/${room.id}` : ROUTES.ROOMS);
  };

  const handleUpdateProfile = () => {
    navigate(ROUTES.PROFILE);
  };

  const handleContactLandlord = () => {
    if (room?.id) {
      navigate(`${ROUTES.MESSAGES}?roomId=${encodeURIComponent(room.id)}`);
    }
  };

  const handleDateChange = (val: string) => {
    setMoveInDate(val);
    if (dateError) setDateError(null);
    if (generalError) setGeneralError(null);
  };

  const handleTenantCountChange = (val: number) => {
    setTenantCount(val);
    if (tenantCountError) setTenantCountError(null);
    if (generalError) setGeneralError(null);
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!hasValidRoomId || !room) return;

    if (!room.isAvailable) {
      setGeneralError('Phòng hiện không còn trống để gửi yêu cầu thuê.');
      return;
    }

    setGeneralError(null);

    const dateErr = validateMoveInDate(moveInDate);
    const countErr = validateTenantCount(tenantCount, room.specs.maxTenants);

    if (dateErr) setDateError(dateErr);
    if (countErr) setTenantCountError(countErr);

    if (dateErr || countErr) {
      setGeneralError('Vui lòng kiểm tra lại các trường thông tin kế hoạch thuê phòng.');
      return;
    }

    if (applyAsGroup && !canUseGroup) {
      setGeneralError('Nhóm ở ghép hiện không đủ điều kiện để gửi yêu cầu thuê này.');
      return;
    }

    if (!isConfirmed) {
      setGeneralError('Vui lòng đọc và tích cam kết xác nhận thông tin trước khi gửi.');
      return;
    }

    try {
      await submitMutation.mutateAsync({
        roomId,
        moveInDate,
        contractDuration,
        note: noteToLandlord.trim() || undefined,
        roommateGroupId: applyAsGroup && myGroup ? myGroup.id : undefined,
      });
      setIsSubmitted(true);
    } catch (err) {
      setGeneralError(
        err instanceof Error
          ? err.message
          : 'Không thể gửi yêu cầu thuê phòng lúc này. Vui lòng thử lại sau.',
      );
    }
  };

  if (hasValidRoomId && (isLoadingRoom || isLoadingTenant)) {
    return (
      <div className="w-full py-16 flex items-center justify-center">
        <Loading message="Đang tải dữ liệu hồ sơ thuê phòng..." size="lg" />
      </div>
    );
  }

  if (!hasValidRoomId || isRoomError || !room) {
    return (
      <div className="w-full py-16 flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-danger-soft text-danger flex items-center justify-center mx-auto mb-1">
          <AlertCircleIcon className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-heading font-bold text-text-primary">
          Không tìm thấy thông tin phòng trọ
        </h2>
        <p className="text-xs sm:text-sm text-text-muted max-w-md">
          Liên kết phòng không hợp lệ hoặc phòng hiện không còn khả dụng để gửi yêu cầu thuê.
        </p>
        <div className="flex items-center gap-3 pt-2">
          {hasValidRoomId && (
            <Button variant="primary" size="sm" onClick={() => void refetchRoom()}>
              Thử tải lại
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.ROOMS)}>
            Quay lại danh sách phòng
          </Button>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="w-full">
        <BreadcrumbHeader buildingName={room.buildingName} roomTitle={room.title} />
        <RentalRequestSuccessView
          room={room}
          moveInDate={moveInDate}
          tenantCount={tenantCount}
          contractDuration={contractDuration}
          onReset={() => setIsSubmitted(false)}
          onBack={handleBack}
        />
      </div>
    );
  }

  const groupDisabledReason = !myGroup
    ? null
    : !isGroupLeader
      ? 'Chỉ trưởng nhóm mới có quyền gửi yêu cầu thuê đại diện nhóm.'
      : groupLocked
        ? 'Nhóm đang bị khóa vì đã có yêu cầu thuê đang xử lý hoặc hợp đồng hiệu lực.'
        : groupExceedsCapacity
          ? `Số thành viên nhóm (${myGroup.activeMemberCount}) vượt sức chứa tối đa của phòng (${room.specs.maxTenants}).`
          : null;

  return (
    <div className="w-full flex flex-col gap-6">
      <BreadcrumbHeader buildingName={room.buildingName} roomTitle={room.title} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} noValidate className="lg:col-span-7 flex flex-col gap-6">
          {generalError && (
            <div
              role="alert"
              className="bg-danger-soft border border-danger-border text-danger text-xs px-4 py-2.5 rounded-lg flex items-center justify-between"
            >
              <span>{generalError}</span>
              <button
                type="button"
                aria-label="Đóng thông báo lỗi"
                onClick={() => setGeneralError(null)}
                className="font-bold ml-2 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {tenant && (
            <TenantInfoCard tenant={tenant} onUpdateProfile={handleUpdateProfile} />
          )}

          {hasUnexpectedGroupError && (
            <div
              role="status"
              className="rounded-lg border border-warning-border bg-warning-soft/70 px-4 py-2.5 text-xs text-text-primary"
            >
              Chưa tải được thông tin nhóm ở ghép. Bạn vẫn có thể tiếp tục gửi yêu cầu thuê cá nhân.
            </div>
          )}

          {myGroup && (
            <section className="rounded-xl border border-border-subtle bg-surface-card p-5 shadow-soft-xs space-y-3">
              <h2 className="font-heading text-sm font-bold text-text-primary">
                Hình thức gửi yêu cầu thuê
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <label
                  className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 ${
                    !applyAsGroup
                      ? 'border-brand-500 bg-brand-50/60'
                      : 'border-border-subtle bg-canvas'
                  }`}
                >
                  <input
                    type="radio"
                    name="rental-mode"
                    checked={!applyAsGroup}
                    onChange={() => {
                      setApplyAsGroup(false);
                      setTenantCount(1);
                    }}
                    className="mt-0.5 accent-brand-500"
                  />
                  <span>
                    <strong className="block text-text-primary">Thuê cá nhân</strong>
                    <span className="text-text-muted">Gửi yêu cầu đứng tên riêng bạn.</span>
                  </span>
                </label>

                <label
                  className={`flex items-start gap-2.5 rounded-lg border p-3 ${
                    canUseGroup ? 'cursor-pointer' : 'cursor-not-allowed opacity-65'
                  } ${
                    applyAsGroup
                      ? 'border-brand-500 bg-brand-50/60'
                      : 'border-border-subtle bg-canvas'
                  }`}
                >
                  <input
                    type="radio"
                    name="rental-mode"
                    checked={applyAsGroup}
                    disabled={!canUseGroup}
                    onChange={() => {
                      if (!canUseGroup) return;
                      setApplyAsGroup(true);
                      setTenantCount(Math.min(myGroup.activeMemberCount, room.specs.maxTenants));
                    }}
                    className="mt-0.5 accent-brand-500"
                  />
                  <span>
                    <strong className="block text-text-primary">
                      Thuê theo nhóm: {myGroup.name}
                    </strong>
                    <span className="text-text-muted">
                      {myGroup.activeMemberCount} thành viên (mã {myGroup.groupCode})
                    </span>
                  </span>
                </label>
              </div>
              {groupDisabledReason && (
                <p className="text-[11px] text-warning">{groupDisabledReason}</p>
              )}
            </section>
          )}

          <RentalPlanCard
            moveInDate={moveInDate}
            onMoveInDateChange={handleDateChange}
            tenantCount={tenantCount}
            onTenantCountChange={handleTenantCountChange}
            maxTenants={room.specs.maxTenants}
            contractDuration={contractDuration}
            onContractDurationChange={setContractDuration}
            note={noteToLandlord}
            onNoteChange={setNoteToLandlord}
            dateError={dateError}
            tenantCountError={tenantCountError}
          />

          <ActionCard
            isConfirmed={isConfirmed}
            onConfirmChange={setIsConfirmed}
            onSubmit={handleSubmit}
            onBack={handleBack}
            isSubmitting={submitMutation.isPending}
          />
        </form>

        <div className="lg:col-span-5">
          <RoomSummarySidebar room={room} onContactLandlord={handleContactLandlord} />
        </div>
      </div>
    </div>
  );
};

export default RentalRequestFeature;
