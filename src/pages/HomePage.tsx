import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { AiRoomSearchPanel } from '@/features/ai-assistant/components/AiRoomSearchPanel';
import { BuildingCard } from '@/features/rooms/components/BuildingCard';
import { RoomGrid } from '@/features/rooms/components/RoomGrid';
import { SearchBar } from '@/features/rooms/components/SearchBar';
import {
  applyPageToSearchParams,
  applyRoomFiltersToSearchParams,
  EMPTY_FILTERS,
  LISTING_DESCRIPTION,
  parsePageFromSearchParams,
  parseRoomFiltersFromSearchParams,
  REGIONS,
} from '@/features/rooms/filters';
import {
  useAvailableRoomsQuery,
  useBuildingsQuery,
  usePublicPropertyDetailQuery,
} from '@/features/rooms/hooks/useDiscoveryRooms';
import type { HomeDialogView } from '@/features/rooms/types';
import { mapPublicPropertyDetailToBuilding } from '@/features/rooms/utils/discoveryMappers';
import { useAuth } from '@/hooks/useAuth';
import {
  EASE_OUT,
  EASE_SNAP,
  gsap,
  MOTION_NORMAL_QUERY,
  scheduleScrollTriggerRefresh,
  ScrollTrigger,
  useGSAP,
  useScrollReveal,
} from '@/lib/gsap';
import { ROUTES } from '@/routes/paths';
import type { RoomFilters } from '@/types/room';

const primary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#14229c]';
const textAction =
  'inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand hover:underline';
const field = 'min-h-11 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-ink';

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<RoomFilters>(() =>
    parseRoomFiltersFromSearchParams(searchParams),
  );
  const [page, setPage] = useState<number>(() => parsePageFromSearchParams(searchParams));
  const [view, setView] = useState<HomeDialogView | null>(null);
  const [roommateRegion, setRoommateRegion] = useState('');
  const [showAiSearch, setShowAiSearch] = useState(false);
  const results = useRef<HTMLElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const aiPanelRef = useRef<HTMLDivElement>(null);
  const roomsGridRef = useRef<HTMLDivElement>(null);
  const buildingsRef = useRef<HTMLElement>(null);
  const roommateBannerRef = useRef<HTMLElement>(null);
  const hasAnimatedBuildingsRef = useRef(false);
  const prevShowAiRef = useRef(showAiSearch);

  useEffect(() => {
    setFilters((prev) => {
      const next = parseRoomFiltersFromSearchParams(searchParams, prev);
      if (
        prev.keyword === next.keyword &&
        prev.district === next.district &&
        prev.minPrice === next.minPrice &&
        prev.maxPrice === next.maxPrice &&
        prev.minArea === next.minArea &&
        prev.capacity === next.capacity
      ) {
        return prev;
      }
      return next;
    });
    setPage(parsePageFromSearchParams(searchParams));
  }, [searchParams]);

  const roomsQuery = useAvailableRoomsQuery(filters, page);
  const catalogQuery = useBuildingsQuery();
  const selectedBuildingId = view?.type === 'building' ? view.building.id : null;
  const buildingDetailQuery = usePublicPropertyDetailQuery(selectedBuildingId);
  const isFiltered = Object.values(filters).some((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value),
  );

  const scrollToResults = () => {
    results.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const apply = (next: RoomFilters) => {
    setFilters(next);
    setPage(1);
    const updated = applyPageToSearchParams(
      applyRoomFiltersToSearchParams(searchParams, next),
      1,
    );
    setSearchParams(updated, { replace: true });
    scrollToResults();
  };

  const goToPage = (nextPage: number) => {
    const safeTotal = roomsQuery.data?.totalPages ?? 1;
    const clamped = Math.max(1, Math.min(safeTotal, nextPage));
    setPage(clamped);
    setSearchParams(applyPageToSearchParams(searchParams, clamped), { replace: true });
    scrollToResults();
  };

  const rooms = roomsQuery.data?.rooms ?? [];
  const totalItems = roomsQuery.data?.totalItems ?? rooms.length;
  const totalPages = roomsQuery.data?.totalPages ?? 1;

  useEffect(() => {
    if (roomsQuery.isSuccess && totalPages > 0 && page > totalPages) {
      setPage(totalPages);
      setSearchParams(applyPageToSearchParams(searchParams, totalPages), { replace: true });
    }
  }, [roomsQuery.isSuccess, totalPages, page, searchParams, setSearchParams]);
  const buildings = catalogQuery.data?.buildings ?? [];
  const districtCounts = catalogQuery.data?.districtCounts ?? [];
  const totalCatalogRooms = catalogQuery.data?.totalRooms ?? totalItems;
  const regionDropdownOptions =
    districtCounts.length > 0 ? districtCounts.map((item) => item.district) : REGIONS;
  const activeBuildingDetail = buildingDetailQuery.data;
  const dialogBuilding =
    view?.type === 'building'
      ? activeBuildingDetail
        ? mapPublicPropertyDetailToBuilding(activeBuildingDetail)
        : view.building
      : null;

  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);
  const roomsAnimKey = roomsQuery.isSuccess
    ? `${page}|${filters.district}|${filters.keyword}|${filters.minPrice}|${filters.maxPrice}|${filters.minArea}|${filters.capacity}|${rooms.map((r) => r.id).join(',')}`
    : '';

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        gsap.fromTo(
          '[data-gsap-hero]',
          { autoAlpha: 0, y: 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.06,
            ease: EASE_OUT,
            clearProps: 'transform,opacity,visibility',
          },
        );

        gsap
          .timeline({
            scrollTrigger: {
              trigger: heroRef.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
            },
          })
          .to('[data-gsap-parallax="grid"]', { yPercent: 12, ease: 'none' }, 0)
          .to('[data-gsap-parallax="glow-a"]', { x: -18, y: 44, ease: 'none' }, 0)
          .to('[data-gsap-parallax="glow-b"]', { x: 16, y: -28, ease: 'none' }, 0)
          .to('[data-gsap-parallax="svg"]', { yPercent: 16, ease: 'none' }, 0);
      });
    },
    { scope: heroRef },
  );

  useGSAP(
    () => {
      if (prevShowAiRef.current === showAiSearch) return;
      prevShowAiRef.current = showAiSearch;
      const cancelRefresh = scheduleScrollTriggerRefresh();
      if (!showAiSearch || !aiPanelRef.current) return cancelRefresh;

      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        gsap.fromTo(
          aiPanelRef.current,
          { autoAlpha: 0, y: -8 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.26,
            ease: EASE_SNAP,
            clearProps: 'transform,opacity,visibility',
          },
        );
      });
      return cancelRefresh;
    },
    { dependencies: [showAiSearch], revertOnUpdate: true },
  );

  useGSAP(
    () => {
      if (!roomsAnimKey) return;
      const cancelRefresh = scheduleScrollTriggerRefresh();
      if (!roomsGridRef.current) return cancelRefresh;

      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        const cards = gsap.utils.toArray<HTMLElement>('.listing-grid > *', roomsGridRef.current);
        if (cards.length === 0) return;
        gsap.fromTo(
          cards,
          { autoAlpha: 0, y: 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.28,
            stagger: 0.03,
            ease: EASE_SNAP,
            overwrite: true,
            clearProps: 'transform,opacity,visibility',
          },
        );
      });
      return cancelRefresh;
    },
    { scope: roomsGridRef, dependencies: [roomsAnimKey], revertOnUpdate: true },
  );

  useEffect(() => {
    if (!roomsQuery.isError) return;
    return scheduleScrollTriggerRefresh();
  }, [roomsQuery.isError]);

  useGSAP(
    () => {
      if (!catalogQuery.isSuccess) return;
      const cancelRefresh = scheduleScrollTriggerRefresh();
      if (hasAnimatedBuildingsRef.current) return cancelRefresh;

      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        const cards = gsap.utils.toArray<HTMLElement>('.listing-grid > *', buildingsRef.current);
        if (cards.length === 0) return;
        hasAnimatedBuildingsRef.current = true;
        gsap.set(cards, { autoAlpha: 0, y: 18 });
        ScrollTrigger.batch(cards, {
          start: 'top 90%',
          once: true,
          interval: 0.08,
          onEnter: (batch) => {
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: 0.45,
              stagger: 0.05,
              ease: EASE_OUT,
              overwrite: true,
              clearProps: 'transform,opacity,visibility',
            });
          },
        });
      });
      return cancelRefresh;
    },
    { scope: buildingsRef, dependencies: [catalogQuery.isSuccess] },
  );

  useScrollReveal(roommateBannerRef, { y: 18, duration: 0.5, start: 'top 90%' });

  return (
    <>
      <section
        ref={heroRef}
        aria-labelledby="hero-title"
        className="relative overflow-hidden bg-[#0a1338] text-white"
      >
        <div
          aria-hidden="true"
          data-gsap-parallax="grid"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          aria-hidden="true"
          data-gsap-parallax="glow-a"
          className="pointer-events-none absolute -top-28 right-[-8%] h-[360px] w-[460px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(75,107,250,0.34) 0%, rgba(75,107,250,0) 70%)',
          }}
        />
        <div
          aria-hidden="true"
          data-gsap-parallax="glow-b"
          className="pointer-events-none absolute -bottom-32 left-[-6%] h-[320px] w-[420px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(14,165,233,0.20) 0%, rgba(14,165,233,0) 72%)',
          }}
        />
        <svg
          aria-hidden="true"
          data-gsap-parallax="svg"
          viewBox="0 0 1200 320"
          fill="none"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
          preserveAspectRatio="xMidYMid slice"
        >
          <path d="M920 -20L1220 280" stroke="#93C5FD" strokeWidth="1" />
          <path d="M980 -20L1280 280" stroke="#93C5FD" strokeWidth="0.75" />
          <circle cx="150" cy="70" r="88" stroke="#A5B4FC" strokeWidth="0.8" />
          <circle cx="150" cy="70" r="124" stroke="#818CF8" strokeWidth="0.5" strokeDasharray="4 6" />
        </svg>

        <div className="shell relative z-10 flex flex-col items-center py-12 text-center lg:pt-16 lg:pb-14">
          <h1
            id="hero-title"
            data-gsap-hero
            className="max-w-3xl text-[clamp(1.9rem,4.6vw,2.85rem)] leading-[1.15] font-bold tracking-tight"
          >
            Tìm phòng trọ minh bạch, an tâm <span className="lg:block">sinh sống</span>
          </h1>
          <p
            data-gsap-hero
            className="mt-3 max-w-[640px] text-base leading-7 text-white/85 sm:text-lg"
          >
            Khám phá phòng trọ và khu trọ xác thực tại TP.HCM dành cho sinh viên và người đi làm.
          </p>

          <div data-gsap-hero className="flex w-full justify-center">
            <SearchBar
              filters={filters}
              districtOptions={districtCounts}
              onApply={apply}
            />
          </div>

          <div data-gsap-hero className="mt-3">
            <button
              type="button"
              aria-pressed={showAiSearch}
              onClick={() => setShowAiSearch((prev) => !prev)}
              className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              {showAiSearch ? 'Ẩn tìm phòng bằng AI' : 'Tìm phòng bằng ngôn ngữ tự nhiên (AI)'}
            </button>
          </div>
          {showAiSearch && (
            <div ref={aiPanelRef} className="flex w-full justify-center">
              <AiRoomSearchPanel
                onSelectLink={(path) => {
                  if (
                    path === ROUTES.ROOMS ||
                    path.startsWith(`${ROUTES.ROOMS}?`) ||
                    path.startsWith('/?')
                  ) {
                    scrollToResults();
                  }
                }}
              />
            </div>
          )}
        </div>
      </section>

      <div className="shell flex flex-col gap-12 py-10 lg:gap-16 lg:py-12">
        <section
          id="phong-tro"
          ref={results}
          aria-labelledby="rooms-title"
          className="scroll-mt-40 lg:scroll-mt-24"
        >
          <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div>
              <h2 id="rooms-title" className="section-title tracking-tight">
                Phòng trọ đang còn trống
              </h2>
              <p className="mt-1 text-sm text-muted">
                {LISTING_DESCRIPTION}{' '}
                {roomsQuery.isSuccess && (
                  <span className="font-medium text-ink tabular-nums">
                    ({totalItems} phòng{totalPages > 1 ? ` · Trang ${page}/${totalPages}` : ''})
                  </span>
                )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => apply(EMPTY_FILTERS)}
              className={textAction}
            >
              Xem tất cả phòng đang trống <Icon file="3f9e9.svg" />
            </button>
          </div>

          {districtCounts.length > 0 && (
            <div
              role="region"
              aria-label="Lọc nhanh theo khu vực"
              className="mb-5 flex gap-2 overflow-x-auto pb-1"
            >
              <button
                type="button"
                aria-pressed={filters.district === ''}
                onClick={() => apply({ ...filters, district: '' })}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  filters.district === ''
                    ? 'border-brand bg-brand text-white'
                    : 'border-zinc-200 bg-white text-ink hover:border-brand/40'
                }`}
              >
                <span>Tất cả</span>
                <span
                  className={`tabular-nums ${
                    filters.district === '' ? 'text-white/85' : 'text-soft'
                  }`}
                >
                  {totalCatalogRooms}
                </span>
              </button>
              {districtCounts.map((item) => {
                const active = filters.district === item.district;
                return (
                  <button
                    key={item.district}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      apply({ ...filters, district: active ? '' : item.district })
                    }
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-brand bg-brand text-white'
                        : 'border-zinc-200 bg-white text-ink hover:border-brand/40'
                    }`}
                  >
                    <span>{item.district}</span>
                    <span
                      className={`tabular-nums ${
                        active ? 'text-white/85' : 'text-soft'
                      }`}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {isFiltered && roomsQuery.isSuccess && (
            <p
              role="status"
              className="mb-4 rounded-lg border border-zinc-200 bg-[#FAFAFA] px-4 py-2.5 text-sm text-muted"
            >
              Tìm thấy <strong className="text-brand tabular-nums">{totalItems} phòng</strong>
              {filters.district && ` tại ${filters.district}`}
              {filters.keyword && ` cho “${filters.keyword}”`}
              {filters.minPrice ? ` · từ ${filters.minPrice.toLocaleString('vi-VN')} đ` : ''}
              {filters.maxPrice > 0 ? ` · dưới ${filters.maxPrice.toLocaleString('vi-VN')} đ` : ''}
              {filters.minArea ? ` · từ ${filters.minArea} m²` : ''}
              {filters.capacity ? ` · ${filters.capacity}+ người` : ''}.
            </p>
          )}

          {roomsQuery.isPending && <LoadingState label="Đang tìm phòng…" />}
          {roomsQuery.isError && (
            <ErrorState
              message="Không tải được danh sách phòng."
              onAction={() => {
                void roomsQuery.refetch();
              }}
            />
          )}
          {roomsQuery.isSuccess &&
            (rooms.length === 0 ? (
              <EmptyState
                title="Chưa tìm thấy phòng phù hợp."
                message="Thử mở rộng khu vực, mức giá hoặc bỏ bớt tiện nghi."
                actionLabel="Xóa bộ lọc"
                onAction={() => apply(EMPTY_FILTERS)}
              />
            ) : (
              <>
                <div ref={roomsGridRef}>
                  <RoomGrid rooms={rooms} />
                </div>

                {totalPages > 1 && (
                  <nav
                    aria-label="Phân trang danh sách phòng"
                    className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 pt-5"
                  >
                    <p className="text-xs text-muted tabular-nums">
                      Trang <strong className="text-ink">{page}</strong> / {totalPages} ·{' '}
                      {totalItems} phòng
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => goToPage(page - 1)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-md border border-zinc-200 bg-white px-3 text-xs font-semibold text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft className="size-3.5" aria-hidden="true" />
                        Trước
                      </button>
                      {pageNumbers.map((num) => {
                        const active = num === page;
                        return (
                          <button
                            key={num}
                            type="button"
                            aria-current={active ? 'page' : undefined}
                            onClick={() => goToPage(num)}
                            className={`inline-flex size-9 items-center justify-center rounded-md border text-xs font-semibold tabular-nums transition ${
                              active
                                ? 'border-brand bg-brand text-white'
                                : 'border-zinc-200 bg-white text-ink hover:border-brand/40'
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        disabled={page >= totalPages}
                        onClick={() => goToPage(page + 1)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-md border border-zinc-200 bg-white px-3 text-xs font-semibold text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Sau
                        <ChevronRight className="size-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </nav>
                )}
              </>
            ))}
        </section>

        <section
          ref={buildingsRef}
          id="khu-tro"
          aria-labelledby="buildings-title"
          className="scroll-mt-40 lg:scroll-mt-24"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="buildings-title" className="section-title tracking-tight">
                Khám phá khu trọ
              </h2>
              <p className="mt-1 text-sm text-muted">
                Xem tổng quan tòa nhà, địa chỉ chính xác và số phòng còn trống trong từng khu.
              </p>
            </div>
            {buildings.length > 0 && (
              <span className="text-xs font-medium text-muted tabular-nums">
                {buildings.length} khu trọ đang hoạt động
              </span>
            )}
          </div>
          {catalogQuery.isPending && <LoadingState />}
          {catalogQuery.isError && (
            <ErrorState
              message="Không tải được danh sách khu trọ."
              onAction={() => {
                void catalogQuery.refetch();
              }}
            />
          )}
          {catalogQuery.isSuccess && (
            <div className="listing-grid">
              {buildings.map((b) => (
                <BuildingCard
                  key={b.id}
                  building={b}
                  onOpen={() => setView({ type: 'building', building: b })}
                />
              ))}
            </div>
          )}
        </section>

        <section
          ref={roommateBannerRef}
          id="o-ghep"
          aria-labelledby="roommate-title"
          className="flex scroll-mt-40 flex-wrap items-center justify-between gap-6 rounded-lg border border-zinc-200 bg-[#FAFAFA] p-6 lg:scroll-mt-24 lg:p-10"
        >
          <div className="flex items-center gap-4 sm:gap-6">
            <span className="grid size-14 shrink-0 place-items-center rounded-lg border border-zinc-200 bg-white">
              <Icon file="2aa6e.svg" />
            </span>
            <div>
              <h2 id="roommate-title" className="text-2xl leading-8 font-bold tracking-tight">
                Tìm người ở ghép phù hợp
              </h2>
              <p className="mt-1 max-w-[420px] text-sm text-muted">
                Kết nối bạn cùng phòng theo lối sống, ngân sách và khu vực mong muốn.
              </p>
            </div>
          </div>

          {isAuthenticated ? (
            <Link to={ROUTES.ROOMMATES} className={primary}>
              Khám phá người ở ghép <Icon file="c7a44.svg" />
            </Link>
          ) : (
            <button
              type="button"
              className={primary}
              onClick={() => setView({ type: 'roommate' })}
            >
              Khám phá người ở ghép <Icon file="c7a44.svg" />
            </button>
          )}
        </section>
      </div>

      {view?.type === 'building' && dialogBuilding && (
        <Dialog title={dialogBuilding.name} onClose={() => setView(null)}>
          <div className="space-y-4">
            <div className="aspect-[1.619] overflow-hidden rounded-lg">
              <SafeImage
                src={dialogBuilding.image}
                alt={dialogBuilding.name}
                className="size-full object-cover"
              />
            </div>
            <p className="flex items-start gap-2 text-sm leading-6 text-muted">
              <Icon file="3f1e7.svg" className="mt-1" />
              {dialogBuilding.address}
            </p>
            <p className="font-semibold text-brand tabular-nums">
              {dialogBuilding.availableRooms} phòng còn trống trong khu trọ
            </p>
            {buildingDetailQuery.isPending && (
              <p className="text-xs text-muted">Đang tải thông tin chi tiết khu trọ…</p>
            )}
            {buildingDetailQuery.isError && (
              <p className="text-xs text-danger">
                Không tải thêm được tiện ích và nội quy khu trọ.
              </p>
            )}
            {activeBuildingDetail && activeBuildingDetail.amenities.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeBuildingDetail.amenities.map((amenity) => (
                  <span
                    key={amenity.id}
                    className="rounded-md border border-zinc-200 bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-ink"
                  >
                    {amenity.name}
                  </span>
                ))}
              </div>
            )}
            {activeBuildingDetail?.houseRules && (
              <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3 text-xs leading-5 whitespace-pre-line text-muted">
                <strong className="mb-1 block text-ink">Nội quy khu trọ</strong>
                {activeBuildingDetail.houseRules}
              </div>
            )}
            <button
              type="button"
              className={primary}
              onClick={() => {
                const d = dialogBuilding.district;
                setView(null);
                apply({ ...EMPTY_FILTERS, district: d });
              }}
            >
              Xem phòng trong khu vực <Icon file="c7a44.svg" />
            </button>
          </div>
        </Dialog>
      )}

      {view?.type === 'roommate' && (
        <Dialog title="Tìm người ở ghép phù hợp" onClose={() => setView(null)}>
          <div className="space-y-4">
            <p className="text-sm leading-6 text-muted">
              Đăng nhập để xem danh sách hồ sơ bạn cùng phòng phù hợp theo ngân sách &amp; thói quen
              sinh hoạt, hoặc lọc nhanh các phòng phù hợp theo khu vực bên dưới.
            </p>
            <label className="grid gap-1 text-sm font-semibold">
              Khu vực mong muốn
              <select
                className={field}
                value={roommateRegion}
                onChange={(e) => setRoommateRegion(e.target.value)}
              >
                <option value="">Tất cả khu vực</option>
                {regionDropdownOptions.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className={primary}
                onClick={() => {
                  setView(null);
                  apply({ ...EMPTY_FILTERS, district: roommateRegion });
                }}
              >
                Xem phòng phù hợp <Icon file="c7a44.svg" />
              </button>
              <Link
                to={ROUTES.ROOMMATES}
                onClick={() => setView(null)}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-zinc-200 bg-white px-5 py-3 text-sm font-semibold text-brand hover:bg-[#FAFAFA]"
              >
                Mở trang Ở ghép
              </Link>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
