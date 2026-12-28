import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileBadge2,
  FileText,
  History,
  IdCard,
  ShieldCheck,
  Star,
  XCircle,
} from 'lucide-react';

import { Button, Modal, UserAvatar } from '@/components/ui';

import { ADMIN_KYC_DOCUMENT_TABS, ADMIN_KYC_STATUS_META } from '../constants';
import type {
  AdminKycChecklistState,
  AdminKycDetailViewProps,
  AdminOwnershipPage,
} from '../types';
import {
  clampZoomPercent,
  getNextRotationDeg,
  isChecklistComplete,
  maskNationalId,
} from '../utils/helpers';
import { AdminKycChecklistCard } from './AdminKycChecklistCard';
import { AdminKycDocumentViewerToolbar } from './AdminKycDocumentViewerToolbar';
import { AdminKycIdCardPreview } from './AdminKycIdCardPreview';
import { AdminKycLicensePreview } from './AdminKycLicensePreview';
import { AdminKycOwnershipPreview } from './AdminKycOwnershipPreview';
import { AdminKycRejectModal } from './AdminKycRejectModal';

export function AdminKycDetailView({
  application,
  activeDocumentTab,
  isPending,
  activeAction,
  localError,
  onChangeDocumentTab,
  onBackToQueue,
  onClearError,
  onSaveDraft,
  onApprove,
  onReject,
}: AdminKycDetailViewProps) {
  const [checklist, setChecklist] = useState<AdminKycChecklistState>(application.checklist);
  const [internalNote, setInternalNote] = useState<string>(application.internalNote);
  const [ownershipPage, setOwnershipPage] = useState<AdminOwnershipPage>(1);
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [rotationDeg, setRotationDeg] = useState<number>(0);
  const [showWatermark, setShowWatermark] = useState<boolean>(true);
  const [maskSensitiveId, setMaskSensitiveId] = useState<boolean>(true);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState<boolean>(false);
  const [isRejectModalOpen, setIsRejectModalOpen] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  const isReadOnly = application.status === 'approved';
  const canApprove = !isReadOnly && isChecklistComplete(checklist);
  const statusMeta = ADMIN_KYC_STATUS_META[application.status];
  const matchedChecksCount = application.crossChecks.filter((item) => item.matched).length;

  const handleToggleChecklist = (key: keyof AdminKycChecklistState) => {
    onClearError();
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSwitchDocumentTab = (tabId: typeof activeDocumentTab) => {
    setZoomPercent(100);
    setRotationDeg(0);
    setShowHistory(false);
    onChangeDocumentTab(tabId);
  };

  const renderTabIcon = (tabId: typeof activeDocumentTab) => {
    if (tabId === 'id-card') {
      return <IdCard className="h-4 w-4 shrink-0" />;
    }
    if (tabId === 'ownership') {
      return <FileText className="h-4 w-4 shrink-0" />;
    }
    return <FileBadge2 className="h-4 w-4 shrink-0" />;
  };

  const renderDocumentPreview = (overrideZoom?: number) => {
    const effectiveZoom = overrideZoom ?? zoomPercent;
    if (activeDocumentTab === 'id-card') {
      return (
        <AdminKycIdCardPreview
          document={application.idCard}
          applicantName={application.fullName}
          zoomPercent={effectiveZoom}
          rotationDeg={rotationDeg}
          showWatermark={showWatermark}
          maskSensitiveId={maskSensitiveId}
        />
      );
    }
    if (activeDocumentTab === 'ownership') {
      return (
        <AdminKycOwnershipPreview
          document={application.ownershipCert}
          activePage={ownershipPage}
          roomCount={application.roomCount}
          zoomPercent={effectiveZoom}
          rotationDeg={rotationDeg}
          showWatermark={showWatermark}
          maskSensitiveId={maskSensitiveId}
          onChangePage={setOwnershipPage}
        />
      );
    }
    return (
      <AdminKycLicensePreview
        document={application.businessLicense}
        zoomPercent={effectiveZoom}
        rotationDeg={rotationDeg}
        showWatermark={showWatermark}
        maskSensitiveId={maskSensitiveId}
      />
    );
  };

  return (
    <div className="flex flex-col gap-5 pb-6">
      {/* Top Breadcrumb + Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav
          aria-label="Điều hướng hồ sơ KYC"
          className="flex items-center gap-2 whitespace-nowrap text-xs font-medium text-text-muted"
        >
          <span>Tổng quan</span>
          <span>/</span>
          <button
            type="button"
            onClick={onBackToQueue}
            className="hover:text-brand-600 hover:underline"
          >
            Duyệt Chủ trọ
          </button>
          <span>/</span>
          <span className="font-semibold text-text-primary">Hồ sơ {application.kycCode}</span>
        </nav>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onBackToQueue}
          className="gap-1.5 rounded-xl border-border-subtle text-text-secondary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại danh sách
        </Button>
      </div>

      {/* Applicant Header */}
      <section className="rounded-2xl border border-border-subtle bg-white p-5 shadow-soft-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <UserAvatar name={application.fullName} sizeClassName="h-12 w-12 text-sm" />
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-heading text-xl font-bold text-text-primary">
                  Thẩm định Hồ sơ: {application.fullName}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.badgeClass}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`} />
                  {statusMeta.label}
                </span>
              </div>
              <p className="mt-1 text-xs text-text-muted">
                Mã thụ lý:{' '}
                <strong className="font-semibold text-text-secondary">
                  {application.referenceCode}
                </strong>{' '}
                • Nộp lúc {application.submittedAtLabel} • Kiểm định viên:{' '}
                <strong className="font-semibold text-text-secondary">
                  {application.reviewerName}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                showHistory
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-border-subtle bg-white text-text-secondary hover:bg-canvas'
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Lịch sử ({application.reviewHistory.length})
            </button>
          </div>
        </div>

        {application.rejectionReason && application.status !== 'approved' && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs text-danger">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <strong className="font-bold">Lý do phản hồi gần nhất:</strong>{' '}
              <span>{application.rejectionReason}</span>
            </div>
          </div>
        )}
      </section>

      {localError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-danger-border bg-danger-soft px-4 py-3 text-xs font-semibold text-danger"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{localError}</span>
        </div>
      )}

      {/* Main 2-Column Audit Workspace */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.45fr_1fr]">
        {/* Left: Document Switcher + Preview */}
        <section className="flex flex-col gap-4">
          {/* 3 Document Tabs (Active tab ALWAYS matches viewed document!) */}
          <div
            className="grid grid-cols-1 gap-2 sm:grid-cols-3"
            role="tablist"
            aria-label="Chọn tài liệu KYC cần đối soát"
          >
            {ADMIN_KYC_DOCUMENT_TABS.map((tab) => {
              const isActive = activeDocumentTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSwitchDocumentTab(tab.id)}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-xs font-semibold transition-all ${
                    isActive
                      ? 'border-brand-500 bg-brand-500 text-white shadow-soft-sm'
                      : 'border-border-subtle bg-white text-text-secondary hover:border-brand-300 hover:text-brand-600'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {renderTabIcon(tab.id)}
                    <span className="truncate">{tab.label}</span>
                  </span>
                  {tab.subLabel && (
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        isActive ? 'bg-white/20 text-white' : 'bg-canvas text-text-muted'
                      }`}
                    >
                      {tab.id === 'ownership' && application.ownershipCert.isMissing
                        ? 'Thiếu'
                        : tab.subLabel}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-sm sm:p-5">
            {showHistory ? (
              <div className="flex flex-col gap-3">
                <h2 className="font-heading text-sm font-bold text-text-primary">
                  Lịch sử thẩm định ({application.reviewHistory.length})
                </h2>
                <ol className="flex flex-col gap-3 border-l-2 border-brand-100 pl-4">
                  {application.reviewHistory.map((item) => (
                    <li key={item.id} className="relative text-xs">
                      <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-brand-500" />
                      <p className="font-bold text-text-primary">
                        {item.actorName}{' '}
                        <span className="font-normal text-text-muted">• {item.timeLabel}</span>
                      </p>
                      <p className="mt-0.5 text-text-secondary">{item.summary}</p>
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Viewer Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <AdminKycDocumentViewerToolbar
                    zoomPercent={zoomPercent}
                    rotationDeg={rotationDeg}
                    showWatermark={showWatermark}
                    onZoomIn={() => setZoomPercent((prev) => clampZoomPercent(prev + 15))}
                    onZoomOut={() => setZoomPercent((prev) => clampZoomPercent(prev - 15))}
                    onResetZoom={() => {
                      setZoomPercent(100);
                      setRotationDeg(0);
                    }}
                    onRotate={() => setRotationDeg((prev) => getNextRotationDeg(prev))}
                    onToggleWatermark={() => setShowWatermark((prev) => !prev)}
                    onOpenFullscreen={() => setIsFullscreenOpen(true)}
                  />

                  <button
                    type="button"
                    onClick={() => setMaskSensitiveId((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-canvas/70 px-3 py-1.5 text-xs font-semibold text-text-secondary transition-colors hover:text-brand-600"
                  >
                    {maskSensitiveId ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                    {maskSensitiveId ? 'Hiện số CCCD đầy đủ' : 'Che số CCCD'}
                  </button>
                </div>

                {renderDocumentPreview()}
              </div>
            )}
          </div>
        </section>

        {/* Right: Applicant Summary, Cross-checks, Checklist, Note */}
        <aside className="flex flex-col gap-4">
          {/* Applicant Profile Card */}
          <section className="rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <UserAvatar name={application.fullName} sizeClassName="h-10 w-10 text-xs" />
                <div>
                  <p className="text-sm font-bold text-text-primary">{application.fullName}</p>
                  <p className="text-[11px] text-text-muted">
                    Liên kết từ {application.linkedSinceLabel}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-success-border bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-secondary-700">
                <ShieldCheck className="h-3 w-3" />
                {application.otpVerifiedLabel}
              </span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2.5 rounded-xl bg-canvas/60 p-3 text-xs">
              <div>
                <p className="text-[10px] font-semibold uppercase text-text-muted">Số điện thoại</p>
                <p className="mt-0.5 font-semibold text-text-primary">{application.phoneMasked}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-text-muted">Email xác thực</p>
                <p className="mt-0.5 truncate font-semibold text-text-primary">
                  {application.email}
                </p>
              </div>
            </div>

            <dl className="mt-3 flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-text-muted">Hồ sơ lịch sử:</dt>
                <dd className="font-semibold text-text-primary">{application.accountHistory}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-text-muted">Vi phạm chính sách:</dt>
                <dd className="font-semibold text-secondary-700">
                  {application.violationCount} vi phạm
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-text-muted">Điểm uy tín:</dt>
                <dd className="inline-flex items-center gap-1 font-bold text-warning-text">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  {application.trustScore.toFixed(1)} / 5.0
                </dd>
              </div>
            </dl>

            <div className="mt-3 border-t border-slate-100 pt-3 text-xs">
              <p className="flex items-center gap-1.5 font-bold text-text-primary">
                <Building2 className="h-3.5 w-3.5 text-brand-500" />
                {application.propertyName} ({application.roomCount} phòng)
              </p>
              <p className="mt-1 text-text-muted">{application.address}</p>
            </div>
          </section>

          {/* Cross-check Summary */}
          <section className="rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-sm">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-heading text-sm font-bold text-text-primary">
                Đối chiếu Dữ liệu
              </h3>
              <span className="rounded-full bg-secondary-50 px-2.5 py-0.5 text-[11px] font-semibold text-secondary-700">
                {matchedChecksCount}/{application.crossChecks.length} đạt chuẩn
              </span>
            </div>

            <ul className="mt-3 flex flex-col gap-2">
              {application.crossChecks.map((check) => (
                <li
                  key={check.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-canvas/40 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] text-text-muted">{check.label}</p>
                    <p className="truncate font-bold text-text-primary">
                      {maskSensitiveId && check.id.endsWith('-cccd')
                        ? maskNationalId(check.value)
                        : check.value}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                      check.matched
                        ? 'border-success-border bg-success-soft text-secondary-700'
                        : 'border-danger-border bg-danger-soft text-danger'
                    }`}
                  >
                    {check.matched ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <AlertTriangle className="h-3 w-3" />
                    )}
                    {check.badgeText}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <AdminKycChecklistCard
            checklist={checklist}
            internalNote={internalNote}
            readOnly={isReadOnly}
            roomCount={application.roomCount}
            address={application.address}
            onToggleItem={handleToggleChecklist}
            onChangeNote={(value) => {
              onClearError();
              setInternalNote(value);
            }}
          />
        </aside>
      </div>

      {/* Bottom Decision Action Bar */}
      <footer className="sticky bottom-3 z-10 flex flex-col gap-3 rounded-2xl border border-border-subtle bg-white/95 px-5 py-3.5 shadow-soft-md backdrop-blur-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-xs">
          <span className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`} />
          <span className="font-semibold text-text-primary">
            Đang thụ lý: {application.kycCode} ({application.fullName})
          </span>
          {!isReadOnly && !canApprove && (
            <span className="hidden text-text-muted md:inline">
              • Cần tích đủ 03 tiêu chí trước khi phê duyệt
            </span>
          )}
        </div>

        {isReadOnly ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-success-border bg-success-soft px-3.5 py-1.5 text-xs font-semibold text-secondary-700">
            <CheckCircle2 className="h-4 w-4" />
            Đã phê duyệt &amp; cấp quyền Chủ trọ
          </span>
        ) : (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              isLoading={activeAction === 'save-draft'}
              onClick={() => {
                void onSaveDraft({
                  kycId: application.id,
                  checklist,
                  internalNote,
                });
              }}
              className="gap-1.5 rounded-xl border-border-subtle text-text-secondary"
            >
              <Bookmark className="h-3.5 w-3.5" />
              Lưu bản nháp
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isPending}
              isLoading={activeAction === 'reject'}
              onClick={() => setIsRejectModalOpen(true)}
              className="gap-1.5 rounded-xl border-danger-border text-danger hover:bg-danger-soft"
            >
              <XCircle className="h-3.5 w-3.5" />
              Từ chối / Bổ sung
            </Button>

            <Button
              type="button"
              variant="eco"
              size="sm"
              disabled={isPending}
              isLoading={activeAction === 'approve'}
              onClick={() => {
                void onApprove({
                  kycId: application.id,
                  checklist,
                  internalNote,
                });
              }}
              className="gap-1.5 rounded-xl"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Phê duyệt &amp; Nâng cấp Chủ trọ
            </Button>
          </div>
        )}
      </footer>

      {/* Fullscreen Document Modal */}
      <Modal
        isOpen={isFullscreenOpen}
        onClose={() => setIsFullscreenOpen(false)}
        title={`Tài liệu hồ sơ ${application.kycCode} — ${application.fullName}`}
        size="3xl"
      >
        {renderDocumentPreview(110)}
      </Modal>

      {/* Reject / Request Supplement Modal */}
      {isRejectModalOpen && (
        <AdminKycRejectModal
          isOpen={isRejectModalOpen}
          applicantName={application.fullName}
          kycCode={application.kycCode}
          isPending={isPending}
          onClose={() => setIsRejectModalOpen(false)}
          onConfirm={(mode, reason) => {
            void onReject({
              kycId: application.id,
              mode,
              reason,
              internalNote,
            }).then((ok) => {
              if (ok) {
                setIsRejectModalOpen(false);
              }
            });
          }}
        />
      )}
    </div>
  );
}
