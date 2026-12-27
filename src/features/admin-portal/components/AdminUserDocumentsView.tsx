import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  FileBadge2,
  IdCard,
} from 'lucide-react';

import { EmptyState, Modal } from '@/components/ui';

import type {
  AdminOwnershipPage,
  AdminUserDocumentTab,
  AdminUserDocumentsViewProps,
} from '../types';
import { clampZoomPercent, getNextRotationDeg } from '../utils/helpers';
import { AdminKycDocumentViewerToolbar } from './AdminKycDocumentViewerToolbar';
import { AdminKycIdCardPreview } from './AdminKycIdCardPreview';
import { AdminKycLicensePreview } from './AdminKycLicensePreview';
import { AdminKycOwnershipPreview } from './AdminKycOwnershipPreview';

export function AdminUserDocumentsView({
  user,
  activeTab,
  onChangeTab,
  onBackToDetail,
}: AdminUserDocumentsViewProps) {
  const [ownershipPage, setOwnershipPage] = useState<AdminOwnershipPage>(1);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [showWatermark, setShowWatermark] = useState(true);
  const [maskSensitiveId, setMaskSensitiveId] = useState(true);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  const legal = user.landlordLegal;
  if (!legal) {
    return (
      <EmptyState
        title="Tài khoản chưa có hồ sơ pháp lý"
        description="Chỉ tài khoản Chủ trọ đã nộp hồ sơ KYC mới có tài liệu gốc để đối soát."
        actionLabel="Quay lại chi tiết tài khoản"
        onAction={onBackToDetail}
      />
    );
  }

  const tabs: Array<{
    id: AdminUserDocumentTab;
    label: string;
    icon: typeof IdCard;
  }> = [
    {
      id: 'id-card',
      label: `CCCD Mặt trước & Mặt sau (${String(legal.idCardCount).padStart(2, '0')})`,
      icon: IdCard,
    },
    {
      id: 'ownership',
      label: `Sổ hồng / Quyền BĐS (${String(legal.ownershipCount).padStart(2, '0')})`,
      icon: Building2,
    },
    ...(legal.businessLicense
      ? [
          {
            id: 'business-license' as const,
            label: `Giấy phép HKD (${String(legal.licenseCount).padStart(2, '0')})`,
            icon: FileBadge2,
          },
        ]
      : []),
  ];

  const handleSwitchTab = (tabId: AdminUserDocumentTab) => {
    setZoomPercent(100);
    setRotationDeg(0);
    onChangeTab(tabId);
  };

  const renderPreview = (overrideZoom?: number) => {
    const effectiveZoom = overrideZoom ?? zoomPercent;
    if (activeTab === 'id-card') {
      return (
        <AdminKycIdCardPreview
          document={legal.idCard}
          applicantName={user.fullName}
          zoomPercent={effectiveZoom}
          rotationDeg={rotationDeg}
          showWatermark={showWatermark}
          maskSensitiveId={maskSensitiveId}
        />
      );
    }

    if (activeTab === 'ownership') {
      return (
        <AdminKycOwnershipPreview
          document={legal.ownershipCert}
          activePage={ownershipPage}
          roomCount={legal.propertyRoomCount}
          zoomPercent={effectiveZoom}
          rotationDeg={rotationDeg}
          showWatermark={showWatermark}
          maskSensitiveId={maskSensitiveId}
          onChangePage={setOwnershipPage}
        />
      );
    }

    if (legal.businessLicense) {
      return (
        <AdminKycLicensePreview
          document={legal.businessLicense}
          zoomPercent={effectiveZoom}
          rotationDeg={rotationDeg}
          showWatermark={showWatermark}
          maskSensitiveId={maskSensitiveId}
        />
      );
    }

    return null;
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Breadcrumb Bar */}
      <nav
        aria-label="Đường dẫn tài liệu gốc"
        className="flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <button
            type="button"
            onClick={onBackToDetail}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3.5 py-1.5 font-semibold text-brand-600 shadow-soft-xs transition-colors hover:border-brand-300 hover:bg-brand-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại chi tiết tài khoản
          </button>
          <span className="hidden text-text-muted sm:inline">
            Vận hành / Quản lý tài khoản / {user.fullName} /{' '}
            <strong className="font-semibold text-text-primary">Tài liệu gốc</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMaskSensitiveId((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-white px-3.5 py-1.5 text-xs font-semibold text-text-secondary shadow-soft-xs transition-colors hover:bg-canvas hover:text-brand-600"
        >
          {maskSensitiveId ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          {maskSensitiveId ? 'Hiện số CCCD' : 'Che số CCCD'}
        </button>
      </nav>

      {/* Main Document Viewer Card */}
      <section className="rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-sm sm:p-5">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Danh mục giấy tờ pháp lý"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSwitchTab(tab.id)}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'border-brand-500 bg-brand-500 text-white shadow-soft-xs'
                      : 'border-border-subtle bg-canvas/50 text-text-secondary hover:border-brand-300 hover:bg-white hover:text-brand-600'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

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
        </div>

        <div className="mt-4">{renderPreview()}</div>
      </section>

      <Modal
        isOpen={isFullscreenOpen}
        onClose={() => setIsFullscreenOpen(false)}
        title={`Tài liệu gốc — ${user.fullName}`}
        size="3xl"
      >
        {renderPreview(110)}
      </Modal>
    </div>
  );
}
