import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import { TERMINATION_REASON_OPTIONS } from '../constants';
import { useContractTerminationContext, useCreateTerminationNotice } from '../hooks';
import {
  addDaysToDMY,
  formatTerminationDateToDMY,
  getTerminationIneligibleReason,
  isShortNoticeMoveout,
  validatePlannedMoveoutDate,
  validateTerminationNote,
} from '../utils/validation';
import { ContractTerminationBreadcrumbHeader } from './ContractTerminationBreadcrumbHeader';
import { ContractTerminationSuccessView } from './ContractTerminationSuccessView';
import { TerminationContractSummaryCard } from './TerminationContractSummaryCard';
import { TerminationRequestFormCard } from './TerminationRequestFormCard';
import type { TerminationReasonCode } from '../types';

export const ContractTerminationFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const contractId = id?.trim() || '';
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useContractTerminationContext(contractId);
  const { mutate: createNotice, isPending: isSubmitting } = useCreateTerminationNotice(contractId);

  const submissionLocked = useRef(false);
  const [plannedMoveout, setPlannedMoveout] = useState('');
  const [hasTouchedDate, setHasTouchedDate] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState<TerminationReasonCode>('');
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isInspectingOriginal, setIsInspectingOriginal] = useState(false);

  const referenceToday = useMemo(() => new Date(), []);
  const todayFormatted = useMemo(
    () => formatTerminationDateToDMY(referenceToday),
    [referenceToday]
  );

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    const targetContractId = data?.id || contractId;
    navigate(
      targetContractId
        ? ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(targetContractId))
        : ROUTES.CONTRACTS
    );
  };

  const handlePlannedMoveoutChange = (value: string) => {
    setPlannedMoveout(value);
    const trimmed = value.trim();
    const shouldValidateImmediately =
      trimmed.length > 0 && (!/^[\d/]+$/.test(trimmed) || trimmed.length >= 10);
    if (hasTouchedDate || dateError || shouldValidateImmediately) {
      setDateError(validatePlannedMoveoutDate(value, referenceToday));
    }
  };

  const handlePlannedMoveoutBlur = () => {
    setHasTouchedDate(true);
    setDateError(validatePlannedMoveoutDate(plannedMoveout, referenceToday));
  };

  const handleNoteChange = (value: string) => {
    setNote(value);
    setNoteError(validateTerminationNote(value));
  };

  const handleNoteBlur = () => {
    setNoteError(validateTerminationNote(note));
  };

  const handleViewLiquidation = () => {
    if (!data?.hasLiquidationStatement) return;
    setErrorMessage(null);
    setActionNotice(
      `Bảng quyết toán thanh lý cho hợp đồng ${data.contractCode} đang được đồng bộ chi tiết.`
    );
    scrollToTop();
  };

  const handleSubmit = () => {
    if (!data || isSubmitting || data.activeNotice || submissionLocked.current) return;

    const ineligible = getTerminationIneligibleReason(data);
    if (ineligible) {
      setErrorMessage(ineligible);
      scrollToTop();
      return;
    }

    setHasTouchedDate(true);
    const nextDateErr = validatePlannedMoveoutDate(plannedMoveout, referenceToday);
    const nextNoteErr = validateTerminationNote(note);
    setDateError(nextDateErr);
    setNoteError(nextNoteErr);
    if (nextDateErr || nextNoteErr) return;

    const chosenOption = TERMINATION_REASON_OPTIONS.find(
      (opt) => opt.value === selectedReason && opt.value !== ''
    );

    submissionLocked.current = true;
    setErrorMessage(null);
    setActionNotice(null);
    createNotice(
      {
        contractId: data.id || contractId,
        plannedMoveout: plannedMoveout.trim(),
        reasonCode: selectedReason || undefined,
        reasonLabel: chosenOption?.label,
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          setIsInspectingOriginal(false);
          scrollToTop();
        },
        onError: (err) => {
          submissionLocked.current = false;
          setErrorMessage(
            err.message || 'Không thể gửi thông báo trả phòng lúc này. Vui lòng thử lại.'
          );
          scrollToTop();
        },
      }
    );
  };

  if (isLoading && !data) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải thông tin trả phòng và thanh lý..." fullScreen />
      </div>
    );
  }

  if (!data) {
    return (
      <div
        role="alert"
        className="max-w-md mx-auto my-16 p-8 bg-surface-card border border-border-subtle rounded-xl text-center space-y-4 shadow-soft-xs"
      >
        <div className="w-12 h-12 mx-auto rounded-pill bg-danger-soft text-danger flex items-center justify-center">
          <span aria-hidden="true">
            <AlertCircleIcon className="w-6 h-6" />
          </span>
        </div>
        <h1 className="text-base sm:text-lg font-bold font-heading text-text-primary">
          Không thể tải thông tin hợp đồng
        </h1>
        <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
          Hợp đồng này không tồn tại, bạn không có quyền thao tác hoặc kết nối máy chủ tạm thời gián
          đoạn.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => {
              void refetch();
            }}
            className="w-full sm:w-auto"
          >
            Thử tải lại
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
  }

  const resolvedTenantName =
    data.viewerRole === 'PRIMARY_TENANT'
      ? user?.name || data.primaryTenant.name || 'Thành viên RentMate'
      : data.primaryTenant.name || 'Thành viên RentMate';
  const earliestStandardDate = addDaysToDMY(referenceToday, data.minimumNoticeDays);
  const ineligibleReason = getTerminationIneligibleReason(data);
  const isShortNoticeWarning = isShortNoticeMoveout(
    plannedMoveout,
    data.minimumNoticeDays,
    referenceToday
  );
  const canSubmit =
    !ineligibleReason &&
    validatePlannedMoveoutDate(plannedMoveout, referenceToday) === null &&
    validateTerminationNote(note) === null;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <ContractTerminationBreadcrumbHeader
        contractId={data.id || contractId}
        contractCode={data.contractCode}
      />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới thông tin hợp đồng từ máy chủ. Dữ liệu hiện có vẫn đang được hiển thị.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            isLoading={isFetching}
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
          >
            Thử cập nhật lại
          </Button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="p-3.5 bg-danger-soft border border-danger-border rounded-md text-xs sm:text-sm text-danger font-medium flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            aria-label="Đóng thông báo lỗi"
            className="text-danger hover:opacity-80 font-bold text-sm px-1 shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {actionNotice && (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 bg-brand-50 border border-brand-200 rounded-md text-xs sm:text-sm text-brand-700 font-medium flex items-center justify-between gap-3"
        >
          <span>{actionNotice}</span>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            aria-label="Đóng thông báo"
            className="text-brand-700 hover:text-brand-900 font-bold text-sm px-1 shrink-0 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {data.activeNotice && !isInspectingOriginal ? (
        <ContractTerminationSuccessView
          notice={data.activeNotice}
          contract={data}
          onReviewContract={() => setIsInspectingOriginal(true)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5">
            <TerminationContractSummaryCard
              contract={data}
              resolvedTenantName={resolvedTenantName}
            />
          </div>

          <div className="lg:col-span-7">
            {data.activeNotice ? (
              <div
                role="status"
                aria-live="polite"
                className="bg-surface-card border border-brand-200 rounded-lg p-6 shadow-soft-xs flex flex-col gap-4"
              >
                <p className="text-sm text-text-secondary leading-relaxed">
                  Hợp đồng <strong className="text-text-primary">{data.contractCode}</strong> đã có
                  thông báo dự kiến trả phòng vào ngày{' '}
                  <strong className="text-brand-500">{data.activeNotice.plannedMoveout}</strong>.
                </p>
                <div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setIsInspectingOriginal(false)}
                  >
                    Xem thông tin yêu cầu trả phòng
                  </Button>
                </div>
              </div>
            ) : (
              <TerminationRequestFormCard
                contract={data}
                todayFormatted={todayFormatted}
                earliestStandardDate={earliestStandardDate}
                plannedMoveout={plannedMoveout}
                dateError={dateError}
                isShortNoticeWarning={isShortNoticeWarning}
                reasonOptions={TERMINATION_REASON_OPTIONS}
                selectedReason={selectedReason}
                note={note}
                noteError={noteError}
                ineligibleReason={ineligibleReason}
                canSubmit={canSubmit}
                isSubmitting={isSubmitting}
                onPlannedMoveoutChange={handlePlannedMoveoutChange}
                onPlannedMoveoutBlur={handlePlannedMoveoutBlur}
                onReasonChange={setSelectedReason}
                onNoteChange={handleNoteChange}
                onNoteBlur={handleNoteBlur}
                onViewLiquidation={handleViewLiquidation}
                onSubmit={handleSubmit}
                onBack={handleBack}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContractTerminationFeature;
