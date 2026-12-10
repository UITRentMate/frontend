import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import Button from '@/components/ui/Button';

import { useComplaintDetail } from '../hooks';
import {
  normalizeComplaintDetailId,
  resolveComplaintErrorVariant,
} from '../utils/validation';
import { ComplaintDetailBreadcrumbHeader } from './ComplaintDetailBreadcrumbHeader';
import { ComplaintDetailErrorState } from './ComplaintDetailErrorState';
import { ComplaintDetailSkeleton } from './ComplaintDetailSkeleton';
import { ComplaintEvidencePreviewModal } from './ComplaintEvidencePreviewModal';
import { ComplaintInfoMainCard } from './ComplaintInfoMainCard';
import { ComplaintLinkedIncidentCard } from './ComplaintLinkedIncidentCard';
import { ComplaintRoomLandlordCard } from './ComplaintRoomLandlordCard';
import type {
  ComplaintDetailContentProps,
  ComplaintDetailFeatureProps,
  ComplaintDetailRefreshBannerProps,
  ComplaintEvidenceAttachment,
} from '../types';

const ComplaintDetailRefreshBanner: React.FC<ComplaintDetailRefreshBannerProps> = ({
  isFetching,
  onRetry,
}) => (
  <div
    role="alert"
    className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-warning-border bg-warning-soft p-3.5 text-xs sm:text-sm font-medium text-text-primary"
  >
    <span>
      Chưa thể làm mới dữ liệu khiếu nại mới nhất. Thông tin hiện có vẫn đang được hiển thị.
    </span>
    <Button
      type="button"
      variant="outline"
      size="sm"
      isLoading={isFetching}
      disabled={isFetching}
      onClick={onRetry}
    >
      Thử cập nhật lại
    </Button>
  </div>
);

const ComplaintDetailContent: React.FC<ComplaintDetailContentProps> = ({
  complaint,
  isError,
  isFetching,
  previewAttachment,
  onRetry,
  onBackToList,
  onViewIncident,
  onOpenContract,
  onPreviewAttachment,
  onClosePreview,
}) => (
  <div className="w-full flex flex-col gap-5">
    <ComplaintDetailBreadcrumbHeader
      complaintCode={complaint.complaintCode}
      status={complaint.status}
      onBackToList={onBackToList}
    />
    {isError && <ComplaintDetailRefreshBanner isFetching={isFetching} onRetry={onRetry} />}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-8">
        <ComplaintInfoMainCard
          complaint={complaint}
          onPreviewAttachment={onPreviewAttachment}
          onBackToList={onBackToList}
        />
      </div>
      <aside className="lg:col-span-4 flex flex-col gap-5">
        <ComplaintLinkedIncidentCard
          incident={complaint.linkedIncident}
          onViewIncident={onViewIncident}
          onOpenContract={onOpenContract}
        />
        <ComplaintRoomLandlordCard
          roomContext={complaint.roomContext}
          onOpenContract={onOpenContract}
        />
      </aside>
    </div>
    <ComplaintEvidencePreviewModal attachment={previewAttachment} onClose={onClosePreview} />
  </div>
);

function useComplaintDetailActions() {
  const navigate = useNavigate();

  const handleBackToList = useCallback(() => navigate(ROUTES.COMPLAINTS), [navigate]);
  const handleNavigateLogin = useCallback(() => navigate(ROUTES.LOGIN), [navigate]);

  const handleViewIncident = useCallback(
    (incidentCode: string) => {
      const cleanCode = normalizeComplaintDetailId(incidentCode);
      navigate(
        cleanCode
          ? `${ROUTES.INCIDENTS}?search=${encodeURIComponent(cleanCode)}`
          : ROUTES.INCIDENTS
      );
    },
    [navigate]
  );

  const handleOpenContract = useCallback(
    (contractId: string) => {
      const cleanId = normalizeComplaintDetailId(contractId);
      if (!cleanId) return;
      navigate(ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(cleanId)));
    },
    [navigate]
  );

  return { handleBackToList, handleNavigateLogin, handleViewIncident, handleOpenContract };
}

/**
 * Customer complaint detail container rendering metadata, evidence preview modal, and linked incident/room cards.
 */
export const ComplaintDetailFeature: React.FC<ComplaintDetailFeatureProps> = ({
  complaintId,
}) => {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [previewAttachment, setPreviewAttachment] =
    useState<ComplaintEvidenceAttachment | null>(null);
  const actions = useComplaintDetailActions();
  const query = useComplaintDetail(complaintId);

  useEffect(() => {
    setPreviewAttachment(null);
  }, [complaintId]);

  const handleClosePreview = useCallback(() => setPreviewAttachment(null), []);
  const handleRetry = useCallback(() => {
    void query.refetch();
  }, [query.refetch]);

  if (isAuthLoading || (Boolean(query.cleanComplaintId) && query.isLoading && !query.data)) {
    return <ComplaintDetailSkeleton />;
  }

  const guardVariant = resolveComplaintErrorVariant({
    hasSession: Boolean(isAuthenticated && user?.id),
    hasValidId: Boolean(query.cleanComplaintId),
    errorStatusCode: query.isError ? query.errorStatusCode ?? 500 : undefined,
  });

  if (
    guardVariant &&
    (!query.data || guardVariant === 'session' || guardVariant === 'not-found')
  ) {
    return (
      <ComplaintDetailErrorState
        variant={guardVariant}
        isFetching={query.isFetching}
        onRetry={handleRetry}
        onBackToList={actions.handleBackToList}
        onNavigateLogin={actions.handleNavigateLogin}
      />
    );
  }

  if (!query.data) return null;

  return (
    <ComplaintDetailContent
      complaint={query.data}
      isError={query.isError}
      isFetching={query.isFetching}
      previewAttachment={previewAttachment}
      onRetry={handleRetry}
      onBackToList={actions.handleBackToList}
      onViewIncident={actions.handleViewIncident}
      onOpenContract={actions.handleOpenContract}
      onPreviewAttachment={setPreviewAttachment}
      onClosePreview={handleClosePreview}
    />
  );
};

export default ComplaintDetailFeature;
