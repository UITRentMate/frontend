import React, { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contractDetailKeys } from '@/features/contract-detail/hooks/contractDetailKeys';
import { contractRenewalsApi } from '@/features/contract-renewals/api/contractRenewalsApi';
import { contractRenewalKeys as sharedRenewalKeys } from '@/features/contract-renewals/hooks/contractRenewalKeys';
import { contractsDepositsKeys } from '@/features/contracts-deposits/hooks/contractsDepositsKeys';
import { contractKeys } from '@/features/contracts/hooks/contractKeys';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';
import Loading from '@/components/ui/Loading';
import { AlertCircleIcon } from '@/components/ui/icons';

import { RENEWAL_PRESET_OPTIONS } from '../constants';
import {
  useCancelContractRenewal,
  useContractRenewalContext,
  useCreateContractRenewal,
} from '../hooks';
import { contractRenewalKeys } from '../hooks/contractRenewalKeys';
import {
  addMonthsToDMYDate,
  calculateEstimatedRenewalDuration,
  getRenewalIneligibleReason,
  validateProposedRenewalEndDate,
  validateRenewalNote,
} from '../utils/validation';
import { ContractRenewalBreadcrumbHeader } from './ContractRenewalBreadcrumbHeader';
import { ContractRenewalSuccessView } from './ContractRenewalSuccessView';
import { CurrentContractSummaryCard } from './CurrentContractSummaryCard';
import { RenewalProposalFormCard } from './RenewalProposalFormCard';
import type { RenewalPresetMonths } from '../types';

export const ContractRenewalFeature: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const userId = user?.id ?? 'anonymous';

  const contractId = id?.trim() || '';
  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useContractRenewalContext(contractId);
  const { mutate: createRenewal, isPending: isCreating } = useCreateContractRenewal(contractId);
  const { mutate: cancelRenewal, isPending: isCancelling } = useCancelContractRenewal(contractId);

  const submissionLocked = useRef(false);
  const cancelLocked = useRef(false);
  const [selectedPresetMonths, setSelectedPresetMonths] = useState<RenewalPresetMonths | null>(null);
  const [proposedEndDate, setProposedEndDate] = useState('');
  const [hasTouchedDate, setHasTouchedDate] = useState(false);
  const [dateError, setDateError] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isInspectingOriginal, setIsInspectingOriginal] = useState(false);
  const [newContractId, setNewContractId] = useState<string | null>(null);

  const respondMutation = useMutation({
    mutationFn: (vars: { renewalId: string; decision: 'ACCEPTED' | 'REJECTED' }) =>
      contractRenewalsApi.respond(contractId, vars.renewalId, { decision: vars.decision }),
    onSuccess: async (res, vars) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: contractRenewalKeys.detail(contractId) }),
        queryClient.invalidateQueries({ queryKey: sharedRenewalKeys.list(userId, contractId) }),
        queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.detail(userId, contractId) }),
        queryClient.invalidateQueries({ queryKey: contractsDepositsKeys.lists(userId) }),
        queryClient.invalidateQueries({ queryKey: contractKeys.all }),
        queryClient.invalidateQueries({ queryKey: contractDetailKeys.all }),
      ]);
      const acceptedNewContractId = res.newContract?.id ?? res.renewal.newContractId ?? null;
      if (vars.decision === 'ACCEPTED' && acceptedNewContractId) {
        setNewContractId(acceptedNewContractId);
      }
      setErrorMessage(null);
      setActionNotice(
        vars.decision === 'ACCEPTED'
          ? 'Bạn đã chấp thuận đề xuất gia hạn hợp đồng từ chủ trọ.'
          : 'Bạn đã từ chối đề xuất gia hạn hợp đồng từ chủ trọ.',
      );
      scrollToTop();
    },
    onError: (err: Error) => {
      setActionNotice(null);
      setErrorMessage(err.message || 'Không thể phản hồi đề xuất gia hạn.');
      scrollToTop();
    },
  });

  const scrollToTop = () => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    const targetContractId = data?.id || contractId;
    navigate(
      targetContractId
        ? ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', targetContractId)
        : ROUTES.CONTRACTS
    );
  };

  const handleSelectPreset = (months: RenewalPresetMonths) => {
    if (!data) return;
    const computedDate = addMonthsToDMYDate(data.endDate, months);
    if (!computedDate) return;
    setSelectedPresetMonths(months);
    setProposedEndDate(computedDate);
    setHasTouchedDate(true);
    setDateError(null);
    setErrorMessage(null);
  };

  const handleProposedEndDateChange = (value: string) => {
    setProposedEndDate(value);
    if (!data) return;

    const trimmed = value.trim();
    const matchedPreset = RENEWAL_PRESET_OPTIONS.find(
      (opt) => addMonthsToDMYDate(data.endDate, opt.months) === trimmed
    );
    setSelectedPresetMonths(matchedPreset ? matchedPreset.months : null);

    const shouldValidateImmediately =
      trimmed.length > 0 && (!/^[\d/]+$/.test(trimmed) || trimmed.length >= 10);
    if (hasTouchedDate || dateError || shouldValidateImmediately) {
      setDateError(validateProposedRenewalEndDate(value, data.endDate));
    }
  };

  const handleProposedEndDateBlur = () => {
    if (!data) return;
    setHasTouchedDate(true);
    setDateError(validateProposedRenewalEndDate(proposedEndDate, data.endDate));
  };

  const handleNoteChange = (value: string) => {
    setNote(value);
    setNoteError(validateRenewalNote(value));
  };

  const handleNoteBlur = () => {
    setNoteError(validateRenewalNote(note));
  };

  const blockingRenewal =
    data?.activeRenewal &&
    (data.activeRenewal.status === 'PENDING' || data.activeRenewal.status === 'ACCEPTED')
      ? data.activeRenewal
      : null;

  const handleSubmit = () => {
    if (!data || isCreating || isCancelling || blockingRenewal || submissionLocked.current) {
      return;
    }

    const ineligible = getRenewalIneligibleReason(data);
    if (ineligible) {
      setErrorMessage(ineligible);
      scrollToTop();
      return;
    }

    setHasTouchedDate(true);
    const nextDateErr = validateProposedRenewalEndDate(proposedEndDate, data.endDate);
    const nextNoteErr = validateRenewalNote(note);
    setDateError(nextDateErr);
    setNoteError(nextNoteErr);
    if (nextDateErr || nextNoteErr) {
      return;
    }

    submissionLocked.current = true;
    setErrorMessage(null);
    setActionNotice(null);
    createRenewal(
      {
        contractId: data.id || contractId,
        proposedEndDate: proposedEndDate.trim(),
        note: note.trim() || undefined,
      },
      {
        onSuccess: () => {
          submissionLocked.current = false;
          setIsInspectingOriginal(false);
          scrollToTop();
        },
        onError: (err) => {
          submissionLocked.current = false;
          setErrorMessage(
            err.message || 'Không thể gửi yêu cầu gia hạn hợp đồng lúc này. Vui lòng thử lại.'
          );
          scrollToTop();
        },
      }
    );
  };

  const handleCancelRenewal = () => {
    if (
      !data ||
      !blockingRenewal ||
      blockingRenewal.status !== 'PENDING' ||
      isCreating ||
      isCancelling ||
      cancelLocked.current
    ) {
      return;
    }
    cancelLocked.current = true;
    setErrorMessage(null);
    cancelRenewal(
      {
        contractId: data.id || contractId,
        renewalId: blockingRenewal.id,
      },
      {
        onSuccess: (response) => {
          cancelLocked.current = false;
          setSelectedPresetMonths(null);
          setProposedEndDate('');
          setHasTouchedDate(false);
          setDateError(null);
          setNote('');
          setNoteError(null);
          setIsInspectingOriginal(false);
          setActionNotice(response.message);
          scrollToTop();
        },
        onError: (err) => {
          cancelLocked.current = false;
          setErrorMessage(
            err.message || 'Không thể hủy đề nghị gia hạn lúc này. Vui lòng thử lại.'
          );
          scrollToTop();
        },
      }
    );
  };

  if (isLoading && !data) {
    return (
      <div className="w-full py-20 flex items-center justify-center">
        <Loading message="Đang tải thông tin gia hạn hợp đồng..." fullScreen />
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
  const ineligibleReason = getRenewalIneligibleReason(data);
  const estimatedDurationText = calculateEstimatedRenewalDuration(data.endDate, proposedEndDate);
  const canSubmit =
    !ineligibleReason &&
    validateProposedRenewalEndDate(proposedEndDate, data.endDate) === null &&
    validateRenewalNote(note) === null;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <ContractRenewalBreadcrumbHeader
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

      {blockingRenewal && !isInspectingOriginal ? (
        <ContractRenewalSuccessView
          renewal={blockingRenewal}
          contract={data}
          newContractId={blockingRenewal.newContractId ?? newContractId}
          isCancelling={isCancelling}
          canCancel={Boolean(
            data.viewerRole === 'PRIMARY_TENANT' &&
              blockingRenewal.status === 'PENDING' &&
              user?.id &&
              blockingRenewal.requestedById === user.id,
          )}
          proposedByOtherParty={Boolean(
            blockingRenewal.status === 'PENDING' &&
              user?.id &&
              blockingRenewal.requestedById &&
              blockingRenewal.requestedById !== user.id,
          )}
          canRespond={Boolean(
            data.viewerRole === 'PRIMARY_TENANT' &&
              blockingRenewal.status === 'PENDING' &&
              user?.id &&
              blockingRenewal.requestedById &&
              blockingRenewal.requestedById !== user.id,
          )}
          isResponding={respondMutation.isPending}
          onRespondRenewal={(decision) =>
            respondMutation.mutate({ renewalId: blockingRenewal.id, decision })
          }
          onReviewContract={() => setIsInspectingOriginal(true)}
          onCancelRenewal={handleCancelRenewal}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-5">
            <CurrentContractSummaryCard
              contract={data}
              resolvedTenantName={resolvedTenantName}
            />
          </div>

          <div className="lg:col-span-7">
            {blockingRenewal ? (
              <div
                role="status"
                aria-live="polite"
                className="bg-surface-card border border-brand-200 rounded-lg p-6 shadow-soft-xs flex flex-col gap-4"
              >
                <p className="text-sm text-text-secondary leading-relaxed">
                  Hợp đồng <strong className="text-text-primary">{data.contractCode}</strong> đang có
                  đề nghị gia hạn đến ngày{' '}
                  <strong className="text-brand-500">{blockingRenewal.proposedEndDate}</strong>{' '}
                  {blockingRenewal.status === 'ACCEPTED'
                    ? 'đã được chủ trọ chấp thuận.'
                    : 'ở trạng thái chờ chủ trọ phản hồi.'}
                </p>
                <div>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => setIsInspectingOriginal(false)}
                  >
                    Xem trạng thái đề nghị gia hạn
                  </Button>
                </div>
              </div>
            ) : (
              <RenewalProposalFormCard
                contract={data}
                presetOptions={RENEWAL_PRESET_OPTIONS}
                selectedPresetMonths={selectedPresetMonths}
                proposedEndDate={proposedEndDate}
                dateError={dateError}
                estimatedDurationText={estimatedDurationText}
                note={note}
                noteError={noteError}
                canSubmit={canSubmit}
                ineligibleReason={ineligibleReason}
                isSubmitting={isCreating}
                onSelectPreset={handleSelectPreset}
                onProposedEndDateChange={handleProposedEndDateChange}
                onProposedEndDateBlur={handleProposedEndDateBlur}
                onNoteChange={handleNoteChange}
                onNoteBlur={handleNoteBlur}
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

export default ContractRenewalFeature;
