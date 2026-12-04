import React, { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import { useBookingConfirmation, useConfirmRoomBooking } from '../hooks';
import { validateBookingConfirmationTerms } from '../utils/validation';
import { BookingBreadcrumbHeader } from './BookingBreadcrumbHeader';
import { ApprovedRequestSummaryCard } from './ApprovedRequestSummaryCard';
import { TenantContactCard } from './TenantContactCard';
import { DepositHoldCard } from './DepositHoldCard';
import { BookingConfirmationCard } from './BookingConfirmationCard';
import { BookingRoomSidebar } from './BookingRoomSidebar';
import { BookingConfirmationSuccessView } from './BookingConfirmationSuccessView';
import type { ConfirmBookingResponse } from '../types';

export const BookingConfirmationFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const roomId = id?.trim() || '';
  const {
    data,
    isLoading: isLoadingBooking,
    isError: isErrorBooking,
    isFetching: isRefreshingBooking,
    refetch: refetchBooking,
  } = useBookingConfirmation(roomId);
  const { mutate: confirmBooking, isPending: isConfirming } = useConfirmRoomBooking();

  const submissionLocked = useRef(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [messageNotice, setMessageNotice] = useState<string | null>(null);
  const [confirmedResult, setConfirmedResult] = useState<ConfirmBookingResponse | null>(null);

  const handleBackToDetail = () => {
    const targetRoomId = data?.room.id || id?.trim();
    navigate(targetRoomId ? ROUTES.ROOM_DETAIL.replace(':id', targetRoomId) : ROUTES.ROOMS);
  };

  const handleConfirmChange = (checked: boolean) => {
    setIsConfirmed(checked);
    if (checked) {
      setErrorMessage(null);
    }
  };

  const handleContinue = () => {
    if (!data || isConfirming || confirmedResult || submissionLocked.current) return;

    const termsError = validateBookingConfirmationTerms(isConfirmed);
    if (termsError) {
      setErrorMessage(termsError);
      return;
    }

    submissionLocked.current = true;
    setErrorMessage(null);
    confirmBooking(
      {
        roomId: data.room.id || roomId,
        requestCode: data.approvedSummary.requestCode,
        depositAmount: data.depositHold.depositAmount,
        isTermsAccepted: isConfirmed,
      },
      {
        onSuccess: (response) => {
          setConfirmedResult(response);
        },
        onError: (err) => {
          submissionLocked.current = false;
          setErrorMessage(
            err.message || 'Không thể xác nhận đặt phòng lúc này. Vui lòng thử lại sau.'
          );
        },
      }
    );
  };

  const handleMessageLandlord = () => {
    if (!data) return;
    setMessageNotice(
      `Tính năng nhắn tin đang được hoàn thiện. Bạn đang xem thông tin chủ trọ ${data.landlord.name}.`
    );
  };

  if (isLoadingBooking) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải thông tin xác nhận đặt phòng..." fullScreen />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs">
        <div className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center">
          <AlertCircleIcon className="w-6 h-6" />
        </div>
        <h2 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          Không thể tải thông tin xác nhận đặt phòng
        </h2>
        <p className="text-xs text-text-muted leading-relaxed">
          Yêu cầu thuê phòng này không khả dụng, đã hết hạn giữ chỗ hoặc đã có lỗi kết nối.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              void refetchBooking();
            }}
            className="w-full sm:w-auto"
          >
            Thử tải lại
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleBackToDetail}
            className="w-full sm:w-auto"
          >
            Quay lại bài đăng phòng
          </Button>
        </div>
      </div>
    );
  }

  const actualRoomId = data.room.id || roomId;
  const backToRentalRequestPath = ROUTES.ROOM_RENTAL_REQUEST.replace(':id', actualRoomId);
  const backToDetailPath = ROUTES.ROOM_DETAIL.replace(':id', actualRoomId);
  const resolvedTenantContact = {
    fullName: user?.name || data.tenantContact.fullName,
    phone: user?.phoneNumber || data.tenantContact.phone,
    email: user?.email || data.tenantContact.email,
  };

  return (
    <div className="w-full flex flex-col gap-6">
      <BookingBreadcrumbHeader
        roomId={actualRoomId}
        buildingName={data.room.buildingName}
        roomTitle={data.room.title}
        pageTitle={data.pageTitle}
        pageSubtitle={data.pageSubtitle}
      />

      {isErrorBooking && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-danger-border bg-danger-soft p-4 text-xs sm:text-sm font-medium text-danger"
        >
          <span>Chưa thể cập nhật thông tin mới nhất. Thông tin hiện có vẫn được hiển thị.</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isRefreshingBooking}
            disabled={isRefreshingBooking}
            onClick={() => {
              void refetchBooking();
            }}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      {confirmedResult && !isReviewing ? (
        <BookingConfirmationSuccessView
          confirmation={confirmedResult}
          room={data.room}
          backToDetailPath={backToDetailPath}
          onEditConfirmation={() => setIsReviewing(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <ApprovedRequestSummaryCard summary={data.approvedSummary} />
            <TenantContactCard tenant={resolvedTenantContact} />
            <DepositHoldCard depositHold={data.depositHold} />
            {confirmedResult ? (
              <div
                role="status"
                aria-live="polite"
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-brand-200 bg-brand-50 p-4 text-xs sm:text-sm font-medium text-brand-700"
              >
                <span>
                  Yêu cầu <strong className="font-mono">{confirmedResult.bookingCode}</strong> đã được
                  xác nhận. Thông tin đang ở chế độ chỉ đọc.
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsReviewing(false)}
                >
                  Xem mã xác nhận
                </Button>
              </div>
            ) : (
              <BookingConfirmationCard
                terms={data.confirmationTerms}
                isConfirmed={isConfirmed}
                onConfirmChange={handleConfirmChange}
                backToRentalRequestPath={backToRentalRequestPath}
                onContinue={handleContinue}
                isSubmitting={isConfirming}
                errorMessage={errorMessage}
                onDismissError={() => setErrorMessage(null)}
              />
            )}
          </div>

          <div className="lg:col-span-5">
            <BookingRoomSidebar
              room={data.room}
              depositAmount={data.depositHold.depositAmount}
              landlord={data.landlord}
              supportNote={data.supportNote}
              onMessageLandlord={handleMessageLandlord}
              messageNotice={messageNotice}
              onDismissMessageNotice={() => setMessageNotice(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default BookingConfirmationFeature;
