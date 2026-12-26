import { useRef } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { Calendar, FileText, Search } from 'lucide-react';

import { RentalHistoryTab } from '@/features/my-requests/components/RentalHistoryTab';
import { ViewingHistoryTab } from '@/features/my-requests/components/ViewingHistoryTab';
import type { MyRequestsPageProps, MyRequestsTab } from '@/features/my-requests/types';
import { resolveMyRequestsTab } from '@/features/my-requests/utils/myRequestsHelpers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

export default function MyRequestsPage({ defaultTab = 'viewings' }: MyRequestsPageProps) {
  const { user } = useAuth();
  const { id = '' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = resolveMyRequestsTab(searchParams.get('tab'), defaultTab);
  const viewingsTabRef = useRef<HTMLButtonElement>(null);
  const rentalsTabRef = useRef<HTMLButtonElement>(null);

  if (user?.role === 'landlord') {
    return <Navigate to={ROUTES.LANDLORD_APPOINTMENTS} replace />;
  }
  if (user?.role === 'admin') {
    return <Navigate to={ROUTES.ADMIN_DASHBOARD} replace />;
  }

  const selectTab = (tab: MyRequestsTab, focusTab = false) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
    if (focusTab) {
      requestAnimationFrame(() => {
        (tab === 'viewings' ? viewingsTabRef : rentalsTabRef).current?.focus();
      });
    }
  };

  const handleTabKeyDown = (key: string) => {
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      selectTab(activeTab === 'viewings' ? 'rentals' : 'viewings', true);
    } else if (key === 'Home') {
      selectTab('viewings', true);
    } else if (key === 'End') {
      selectTab('rentals', true);
    }
  };

  return (
    <div className="shell py-8 lg:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-[28px]">
            Hoạt động thuê trọ
          </h1>
          <p className="mt-1 text-sm text-muted">
            Theo dõi lịch sử đặt lịch xem phòng và các yêu cầu thuê bạn đã gửi tới chủ trọ.
          </p>
        </div>

        <Link
          to={ROUTES.ROOMS}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand/40"
        >
          <Search className="size-4 text-brand" aria-hidden="true" />
          Tìm phòng khác
        </Link>
      </div>

      <div
        role="tablist"
        aria-label="Phân loại hoạt động thuê trọ"
        className="mb-6 flex gap-1 border-b border-zinc-200"
      >
        <button
          ref={viewingsTabRef}
          id="my-requests-tab-viewings"
          type="button"
          role="tab"
          aria-selected={activeTab === 'viewings'}
          aria-controls="my-requests-panel"
          tabIndex={activeTab === 'viewings' ? 0 : -1}
          onClick={() => selectTab('viewings')}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
              e.preventDefault();
              handleTabKeyDown(e.key);
            }
          }}
          className={`relative inline-flex min-h-11 items-center gap-2 px-4 text-sm font-semibold transition ${
            activeTab === 'viewings'
              ? 'text-brand after:absolute after:inset-x-0 after:bottom-[-1px] after:h-[2px] after:bg-brand'
              : 'text-muted hover:text-ink'
          }`}
        >
          <Calendar className="size-4" aria-hidden="true" />
          Lịch xem phòng
        </button>

        <button
          ref={rentalsTabRef}
          id="my-requests-tab-rentals"
          type="button"
          role="tab"
          aria-selected={activeTab === 'rentals'}
          aria-controls="my-requests-panel"
          tabIndex={activeTab === 'rentals' ? 0 : -1}
          onClick={() => selectTab('rentals')}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
              e.preventDefault();
              handleTabKeyDown(e.key);
            }
          }}
          className={`relative inline-flex min-h-11 items-center gap-2 px-4 text-sm font-semibold transition ${
            activeTab === 'rentals'
              ? 'text-brand after:absolute after:inset-x-0 after:bottom-[-1px] after:h-[2px] after:bg-brand'
              : 'text-muted hover:text-ink'
          }`}
        >
          <FileText className="size-4" aria-hidden="true" />
          Yêu cầu thuê
        </button>
      </div>

      <div
        id="my-requests-panel"
        role="tabpanel"
        aria-labelledby={
          activeTab === 'viewings'
            ? 'my-requests-tab-viewings'
            : 'my-requests-tab-rentals'
        }
      >
        {activeTab === 'viewings' ? (
          <ViewingHistoryTab highlightId={defaultTab === 'viewings' ? id : ''} />
        ) : (
          <RentalHistoryTab highlightId={defaultTab === 'rentals' ? id : ''} />
        )}
      </div>
    </div>
  );
}
