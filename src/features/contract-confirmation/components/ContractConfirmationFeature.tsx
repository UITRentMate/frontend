import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import {
  useAcceptContractTerms,
  useContractConfirmation,
  useRequestContractRevision,
} from '../hooks';
import {
  canActOnContractConfirmation,
  validateContractConfirmationCheck,
  validateContractRevisionNote,
} from '../utils/validation';
import { ContractActionControlsCard } from './ContractActionControlsCard';
import { ContractConfirmationBreadcrumb } from './ContractConfirmationBreadcrumb';
import { ContractConfirmationHeaderCard } from './ContractConfirmationHeaderCard';
import { ContractConfirmationSuccessView } from './ContractConfirmationSuccessView';
import { ContractInfoReviewCard } from './ContractInfoReviewCard';
import { ContractInitialMetersSidebar } from './ContractInitialMetersSidebar';
import type { ContractConfirmationSubmissionResult } from '../types';

export const ContractConfirmationFeature: React.FC = () => {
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
  } = useContractConfirmation(contractId);
  const { mutate: acceptTerms, isPending: isAccepting } = useAcceptContractTerms(contractId);
  const { mutate: requestRevision, isPending: isRequestingRevision } =
    useRequestContractRevision(contractId);

  const submissionLocked = useRef(false);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isFullClausesExpanded, setIsFullClausesExpanded] = useState(false);
  const [isReportingIssue, setIsReportingIssue] = useState(false);
  const [revisionNote, setRevisionNote] = useState('');
  const [hasTouchedRevisionNote, setHasTouchedRevisionNote] = useState(false);
  const [revisionNoteError, setRevisionNoteError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] =
    useState<ContractConfirmationSubmissionResult | null>(null);
  const [isReviewingReadOnly, setIsReviewingReadOnly] = useState(false);

  useEffect(() => {
    submissionLocked.current = false;
    setIsConfirmed(false);
    setIsFullClausesExpanded(false);
    setIsReportingIssue(false);
    setRevisionNote('');
    setHasTouchedRevisionNote(false);
    setRevisionNoteError(null);
    setActionNotice(null);
    setErrorMessage(null);
    setSubmissionResult(null);
    setIsReviewingReadOnly(false);
  }, [contractId]);

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleConfirmChange = (checked: boolean) => {
    setIsConfirmed(checked);
    if (checked) {
      setErrorMessage(null);
    }
  };

  const handleToggleReportIssue = () => {
    setIsReportingIssue((prev) => {
      const next = !prev;
      if (!next) {
        setRevisionNoteError(null);
        setHasTouchedRevisionNote(false);
      }
      return next;
    });
    setErrorMessage(null);
  };

  const handleRevisionNoteChange = (value: string) => {
    setRevisionNote(value);
    if (hasTouchedRevisionNote || revisionNoteError) {
      setRevisionNoteError(validateContractRevisionNote(value));
    }
  };

  const handleRevisionNoteBlur = () => {
    setHasTouchedRevisionNote(true);
    setRevisionNoteError(validateContractRevisionNote(revisionNote));
  };

  const handleMessageLandlord = () => {
    if (!data) return;
    setErrorMessage(null);
    navigate(ROUTES.MESSAGES);
  };

  const handleAcceptContract = () => {
    if (!data || isAccepting || isRequestingRevision || submissionResult || submissionLocked.current) {
      return;
    }

    if (!canActOnContractConfirmation(data.viewerRole, data.status)) {
      setErrorMessage('Bạn không có quyền xác nhận hoặc hợp đồng này không còn ở trạng thái chờ duyệt.');
      scrollToTop();
      return;
    }

    const checkErr = validateContractConfirmationCheck(isConfirmed);
    if (checkErr) {
      setErrorMessage(checkErr);
      scrollToTop();
      return;
    }

    submissionLocked.current = true;
    setErrorMessage(null);
    setActionNotice(null);
    acceptTerms(
      {
        contractId: data.id || contractId,
        isTermsConfirmed: true,
      },
      {
        onSuccess: (response) => {
          setSubmissionResult({ kind: 'ACCEPTED', data: response });
          setIsReviewingReadOnly(false);
          scrollToTop();
        },
        onError: (err) => {
          submissionLocked.current = false;
          setErrorMessage(
            err.message || 'Không thể xác nhận thông tin hợp đồng lúc này. Vui lòng thử lại.'
          );
          scrollToTop();
        },
      }
    );
  };

  const handleSubmitRevision = () => {
    if (!data || isAccepting || isRequestingRevision || submissionResult || submissionLocked.current) {
      return;
    }

    if (!canActOnContractConfirmation(data.viewerRole, data.status)) {
      setErrorMessage('Chỉ chủ hợp đồng chính mới có quyền gửi yêu cầu chỉnh sửa hợp đồng nháp.');
      scrollToTop();
      return;
    }

    setHasTouchedRevisionNote(true);
    const noteErr = validateContractRevisionNote(revisionNote);
    setRevisionNoteError(noteErr);
    if (noteErr) {
      return;
    }

    submissionLocked.current = true;
    setErrorMessage(null);
    setActionNotice(null);
    requestRevision(
      {
        contractId: data.id || contractId,
        note: revisionNote.trim(),
      },
      {
        onSuccess: (response) => {
          setSubmissionResult({ kind: 'REVISION_REQUESTED', data: response });
          setIsReviewingReadOnly(false);
          scrollToTop();
        },
        onError: (err) => {
          submissionLocked.current = false;
          setErrorMessage(
            err.message || 'Không thể gửi phản hồi chỉnh sửa lúc này. Vui lòng thử lại.'
          );
          scrollToTop();
        },
      }
    );
  };

  if (isLoading && !data) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải thông tin hợp đồng cần kiểm tra..." fullScreen />
      </div>
    );
  }

  if ((isError && !submissionResult && !data) || !data) {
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
          Bản nháp hợp đồng này không tồn tại, bạn không có quyền truy cập hoặc kết nối máy chủ bị
          gián đoạn.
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

  const resolvedPrimaryTenantName =
    data.viewerRole === 'PRIMARY_TENANT'
      ? user?.name || data.primaryTenantName || 'Thành viên RentMate'
      : data.primaryTenantName || 'Thành viên RentMate';
  const canAct = !submissionResult && canActOnContractConfirmation(data.viewerRole, data.status);

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <ContractConfirmationBreadcrumb contractId={data.id || contractId} />

      {isError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
        >
          <span>
            Chưa thể làm mới trạng thái hợp đồng từ máy chủ. Thông tin hiện có vẫn đang được hiển
            thị.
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

      {submissionResult && !isReviewingReadOnly ? (
        <ContractConfirmationSuccessView
          result={submissionResult}
          contract={data}
          onReviewReadOnly={() => setIsReviewingReadOnly(true)}
        />
      ) : (
        <>
          <ContractConfirmationHeaderCard
            contractCode={data.contractCode}
            status={data.status}
            viewerRole={data.viewerRole}
            room={data.room}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <ContractInfoReviewCard
                room={data.room}
                landlord={data.landlord}
                primaryTenantName={resolvedPrimaryTenantName}
                leaseSummary={data.leaseSummary}
                isFullClausesExpanded={isFullClausesExpanded}
                onToggleFullClauses={() => setIsFullClausesExpanded((prev) => !prev)}
                onMessageLandlord={handleMessageLandlord}
              />
            </div>

            <div className="lg:col-span-4">
              <ContractInitialMetersSidebar
                initialMeters={data.initialMeters}
                legalDisclaimer={data.legalDisclaimer}
              />
            </div>
          </div>

          {submissionResult ? (
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand-200 bg-brand-50 p-4 text-xs sm:text-sm font-medium text-brand-700"
            >
              <span>{submissionResult.data.message}</span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsReviewingReadOnly(false)}
              >
                Quay lại kết quả xác nhận
              </Button>
            </div>
          ) : data.status === 'AWAITING_DEPOSIT' && data.viewerRole === 'PRIMARY_TENANT' ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand-200 bg-brand-50 p-4 text-xs sm:text-sm">
              <span className="font-medium text-brand-700">
                Bạn đã chấp nhận điều khoản. Tiếp tục chuyển khoản và nộp biên nhận đặt cọc.
              </span>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() =>
                  navigate(
                    `${ROUTES.ROOM_DEPOSIT_PAYMENT.replace(':id', encodeURIComponent(data.room.id))}?contractId=${encodeURIComponent(data.id)}`,
                  )
                }
              >
                Nộp biên nhận đặt cọc
              </Button>
            </div>
          ) : (
            <ContractActionControlsCard
              canAct={canAct}
              viewerRole={data.viewerRole}
              status={data.status}
              isConfirmed={isConfirmed}
              isAccepting={isAccepting}
              isReportingIssue={isReportingIssue}
              revisionNote={revisionNote}
              revisionNoteError={revisionNoteError}
              isRequestingRevision={isRequestingRevision}
              onConfirmChange={handleConfirmChange}
              onSubmitAccept={handleAcceptContract}
              onToggleReportIssue={handleToggleReportIssue}
              onRevisionNoteChange={handleRevisionNoteChange}
              onRevisionNoteBlur={handleRevisionNoteBlur}
              onSubmitRevision={handleSubmitRevision}
            />
          )}
        </>
      )}
    </div>
  );
};

export default ContractConfirmationFeature;
