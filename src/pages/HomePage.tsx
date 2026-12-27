import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, LayoutGrid, Map as MapIcon } from 'lucide-react';

import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { AiRoomSearchPanel } from '@/features/ai-assistant/components/AiRoomSearchPanel';
import type { AiRoomSearchResponse } from '@/features/ai-assistant/types';
import { isAiDegradedResponse } from '@/features/ai-assistant/utils/validation';
import {
  formatCompactVndPrice,
  groupRoomsByPropertyForMap,
  RoomDiscoveryMap,
  type MapBoundsBox,
} from '@/features/maps';
import { mapRoomCardDtoToRoom } from '@/features/rooms/utils/discoveryMappers';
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
  useMapRoomsQuery,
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
  const [aiSearchState, setAiSearchState] = useState<{
    query: string;
    response: AiRoomSearchResponse;
  } | null>(null);
  const [aiPage, setAiPage] = useState(1);
  const [mobileMapPane, setMobileMapPane] = useState<'list' | 'map'>('list');
  const [hoveredPropertyId, setHoveredPropertyId] = useState<string | null>(null);
  const isMapView = searchParams.get('view') === 'map';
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
      const { minLat: _minLat, maxLat: _maxLat, minLng: _minLng, maxLng: _maxLng, ...baseWithoutBbox } = prev;
      void _minLat;
      void _maxLat;
      void _minLng;
      void _maxLng;
      const next = parseRoomFiltersFromSearchParams(searchParams, baseWithoutBbox);
      if (
        prev.keyword === next.keyword &&
        prev.district === next.district &&
        prev.amenity === next.amenity &&
        prev.minPrice === next.minPrice &&
        prev.maxPrice === next.maxPrice &&
        prev.minArea === next.minArea &&
        prev.capacity === next.capacity &&
        prev.minLat === next.minLat &&
        prev.maxLat === next.maxLat &&
        prev.minLng === next.minLng &&
        prev.maxLng === next.maxLng
      ) {
        return prev;
      }
      return next;
    });
    setPage(parsePageFromSearchParams(searchParams));
  }, [searchParams]);

  const roomsQuery = useAvailableRoomsQuery(filters, page);
  const mapRoomsQuery = useMapRoomsQuery(filters, isMapView);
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
    setAiSearchState(null);
    setAiPage(1);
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
    if (aiSearchState) {
      const safeAiTotal = Math.max(1, Math.ceil(aiRooms.length / 12));
      setAiPage(Math.max(1, Math.min(safeAiTotal, nextPage)));
      scrollToResults();
      return;
    }
    const safeTotal = roomsQuery.data?.totalPages ?? 1;
    const clamped = Math.max(1, Math.min(safeTotal, nextPage));
    setPage(clamped);
    setSearchParams(applyPageToSearchParams(searchParams, clamped), { replace: true });
    scrollToResults();
  };

  const buildingCoordsById = useMemo(() => {
    const map = new Map<string, { latitude: number | null; longitude: number | null }>();
    for (const b of catalogQuery.data?.buildings ?? []) {
      map.set(b.id, {
        latitude: b.latitude ?? null,
        longitude: b.longitude ?? null,
      });
    }
    return map;
  }, [catalogQuery.data?.buildings]);

  const isAiActive = Boolean(aiSearchState);
  const aiCards = useMemo(() => {
    if (!aiSearchState) return [];
    return aiSearchState.response.rooms.map((item) => {
      const coords = buildingCoordsById.get(item.propertyId);
      return {
        ...item,
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
      };
    });
  }, [aiSearchState, buildingCoordsById]);

  const aiRooms = useMemo(
    () => aiCards.map((card) => mapRoomCardDtoToRoom(card, 'home')),
    [aiCards],
  );

  const aiCriteriaTags = useMemo(() => {
    if (!aiSearchState) return [];
    const c = aiSearchState.response.parsedCriteria;
    const tags: string[] = [];
    if (c.locationKeyword) tags.push(c.locationKeyword);
    if (c.minPrice !== null && c.maxPrice !== null) {
      tags.push(`${formatCompactVndPrice(c.minPrice)}–${formatCompactVndPrice(c.maxPrice)}`);
    } else if (c.maxPrice !== null) {
      tags.push(`dưới ${formatCompactVndPrice(c.maxPrice)}`);
    } else if (c.minPrice !== null) {
      tags.push(`từ ${formatCompactVndPrice(c.minPrice)}`);
    }
    if (c.minArea !== null) tags.push(`từ ${c.minArea} m²`);
    if (c.capacity !== null) tags.push(`${c.capacity}+ người`);
    for (const a of c.amenities) tags.push(a);
    return tags;
  }, [aiSearchState]);

  const aiTotalPages = Math.max(1, Math.ceil(aiRooms.length / 12));
  const currentPage = isAiActive ? Math.min(aiPage, aiTotalPages) : page;
  const paginatedAiRooms = useMemo(() => {
    const start = (currentPage - 1) * 12;
    return aiRooms.slice(start, start + 12);
  }, [aiRooms, currentPage]);

  const rooms = isAiActive ? paginatedAiRooms : (roomsQuery.data?.rooms ?? []);
  const totalItems = isAiActive
    ? (aiSearchState?.response.pagination.totalItems ?? aiRooms.length)
    : (roomsQuery.data?.totalItems ?? rooms.length);
  const totalPages = isAiActive ? aiTotalPages : (roomsQuery.data?.totalPages ?? 1);
  const mapPoints = useMemo(
    () =>
      groupRoomsByPropertyForMap(
        isAiActive ? aiCards : (mapRoomsQuery.data ?? roomsQuery.data?.cards ?? []),
      ),
    [aiCards, isAiActive, mapRoomsQuery.data, roomsQuery.data?.cards],
  );
  const activeBbox: MapBoundsBox | undefined =
    filters.minLat !== undefined &&
    filters.maxLat !== undefined &&
    filters.minLng !== undefined &&
    filters.maxLng !== undefined
      ? {
          minLat: filters.minLat,
          maxLat: filters.maxLat,
          minLng: filters.minLng,
          maxLng: filters.maxLng,
        }
      : undefined;

  const setViewMode = (mode: 'grid' | 'map') => {
    const nextParams = new URLSearchParams(searchParams);
    if (mode === 'map') {
      nextParams.set('view', 'map');
    } else {
      nextParams.delete('view');
    }
    setSearchParams(nextParams, { replace: true });
    if (mode === 'map') {
      scrollToResults();
    }
  };

  const handleSearchMapArea = (bbox: MapBoundsBox) => {
    apply({
      ...filters,
      minLat: bbox.minLat,
      maxLat: bbox.maxLat,
      minLng: bbox.minLng,
      maxLng: bbox.maxLng,
    });
  };

  const handleClearMapArea = () => {
    apply({
      ...filters,
      minLat: undefined,
      maxLat: undefined,
      minLng: undefined,
      maxLng: undefined,
    });
  };

  useEffect(() => {
    if (!isAiActive && roomsQuery.isSuccess && totalPages > 0 && page > totalPages) {
      setPage(totalPages);
      setSearchParams(applyPageToSearchParams(searchParams, totalPages), { replace: true });
    }
  }, [isAiActive, roomsQuery.isSuccess, totalPages, page, searchParams, setSearchParams]);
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
    ? `${page}|${filters.district}|${filters.keyword}|${filters.minPrice}|${filters.maxPrice}|${filters.minArea}|${filters.capacity}|${filters.amenity}|${rooms.map((r) => r.id).join(',')}`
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
                onResults={(submittedQuery, response) => {
                  setAiSearchState({ query: submittedQuery, response });
                  setAiPage(1);
                  scrollToResults();
                }}
                onClear={() => setAiSearchState(null)}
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
                {(isAiActive || roomsQuery.isSuccess) && (
                    <span className="font-medium text-ink tabular-nums">
                    ({totalItems} phòng{totalPages > 1 ? ` · Trang ${currentPage}/${totalPages}` : ''})
                  </span>
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div
                role="group"
                aria-label="Chế độ hiển thị danh sách phòng"
                className="inline-flex rounded-lg border border-zinc-200 bg-white p-0.5"
              >
                <button
                  type="button"
                  aria-pressed={!isMapView}
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition ${
                    !isMapView
                      ? 'bg-brand text-white'
                      : 'text-ink hover:bg-zinc-50'
                  }`}
                >
                  <LayoutGrid className="size-3.5" aria-hidden="true" />
                  Lưới
                </button>
                <button
                  type="button"
                  aria-pressed={isMapView}
                  onClick={() => setViewMode('map')}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition ${
                    isMapView
                      ? 'bg-brand text-white'
                      : 'text-ink hover:bg-zinc-50'
                  }`}
                >
                  <MapIcon className="size-3.5" aria-hidden="true" />
                  Bản đồ
                </button>
              </div>
              <button
                type="button"
                onClick={() => apply(EMPTY_FILTERS)}
                className={textAction}
              >
                Xem tất cả phòng đang trống <Icon file="3f9e9.svg" />
              </button>
            </div>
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

          {isAiActive && aiSearchState ? (
            <div
              role="status"
              className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 text-sm"
            >
              <div className="space-y-1">
                <p className="text-ink">
                  Kết quả AI cho <strong className="font-semibold">“{aiSearchState.query}”</strong>
                  {aiCriteriaTags.length > 0 && (
                    <span className="text-muted"> · {aiCriteriaTags.join(' · ')}</span>
                  )}
                  <span className="text-muted tabular-nums"> ({totalItems} phòng)</span>
                </p>
                {isAiDegradedResponse(aiSearchState.response) && (
                  <p className="text-xs text-muted">
                    {aiSearchState.response.fallbackNotice ||
                      'Đang dùng bộ phân tích từ khóa dự phòng.'}
                  </p>
                )}
                {aiSearchState.response.suggestedAdjustments.length > 0 && (
                  <p className="text-xs text-muted">
                    Gợi ý: {aiSearchState.response.suggestedAdjustments.join(' · ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setAiSearchState(null)}
                className="cursor-pointer text-xs font-semibold text-brand hover:underline"
              >
                Quay lại tất cả
              </button>
            </div>
          ) : (
            isFiltered &&
            roomsQuery.isSuccess && (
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
                {filters.capacity ? ` · ${filters.capacity}+ người` : ''}
                {activeBbox ? ' · trong vùng bản đồ đang xem' : ''}.
              </p>
            )
          )}

          {isMapView && (
            <div
              role="tablist"
              aria-label="Chuyển danh sách và bản đồ"
              className="mb-4 flex rounded-lg border border-zinc-200 bg-white p-0.5 lg:hidden"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobileMapPane === 'list'}
                onClick={() => setMobileMapPane('list')}
                className={`flex-1 cursor-pointer rounded-md py-2 text-xs font-semibold transition ${
                  mobileMapPane === 'list' ? 'bg-brand text-white' : 'text-ink'
                }`}
              >
                Danh sách ({totalItems})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobileMapPane === 'map'}
                onClick={() => setMobileMapPane('map')}
                className={`flex-1 cursor-pointer rounded-md py-2 text-xs font-semibold transition ${
                  mobileMapPane === 'map' ? 'bg-brand text-white' : 'text-ink'
                }`}
              >
                Bản đồ ({mapPoints.length} khu)
              </button>
            </div>
          )}

          {!isAiActive && roomsQuery.isPending && !isMapView && <LoadingState label="Đang tìm phòng…" />}
          {!isAiActive && roomsQuery.isError && !isMapView && (
            <ErrorState
              message="Không tải được danh sách phòng."
              onAction={() => {
                void roomsQuery.refetch();
              }}
            />
          )}
          {!isMapView &&
            (isAiActive || roomsQuery.isSuccess) &&
            (rooms.length === 0 ? (
              <EmptyState
                title="Chưa tìm thấy phòng phù hợp."
                message="Thử mở rộng khu vực, mức giá hoặc bỏ bớt tiện nghi."
                actionLabel={isAiActive ? 'Quay lại tất cả' : 'Xóa bộ lọc'}
                onAction={() =>
                  isAiActive ? setAiSearchState(null) : apply(EMPTY_FILTERS)
                }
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
                      Trang <strong className="text-ink">{currentPage}</strong> / {totalPages} ·{' '}
                      {totalItems} phòng
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => goToPage(currentPage - 1)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-md border border-zinc-200 bg-white px-3 text-xs font-semibold text-ink transition hover:border-brand/40 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft className="size-3.5" aria-hidden="true" />
                        Trước
                      </button>
                      {pageNumbers.map((num) => {
                        const active = num === currentPage;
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
                        disabled={currentPage >= totalPages}
                        onClick={() => goToPage(currentPage + 1)}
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

          {isMapView && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,45%)_minmax(0,55%)] lg:items-start">
              <div
                className={`space-y-4 lg:max-h-[calc(100vh-140px)] lg:overflow-y-auto lg:pr-1 ${
                  mobileMapPane === 'map' ? 'hidden lg:block' : 'block'
                }`}
              >
                {!isAiActive && roomsQuery.isPending && <LoadingState label="Đang tìm phòng…" />}
                {!isAiActive && roomsQuery.isError && (
                  <ErrorState
                    message="Không tải được danh sách phòng."
                    onAction={() => {
                      void roomsQuery.refetch();
                    }}
                  />
                )}
                {(isAiActive || roomsQuery.isSuccess) &&
                  (rooms.length === 0 ? (
                    <EmptyState
                      title="Chưa tìm thấy phòng trong vùng này."
                      message="Thử thu nhỏ bản đồ, kéo sang khu vực khác hoặc xóa bớt bộ lọc."
                      actionLabel={
                        isAiActive
                          ? 'Quay lại tất cả'
                          : activeBbox
                            ? 'Bỏ lọc vùng bản đồ'
                            : 'Xóa bộ lọc'
                      }
                      onAction={() =>
                        isAiActive
                          ? setAiSearchState(null)
                          : activeBbox
                            ? handleClearMapArea()
                            : apply(EMPTY_FILTERS)
                      }
                    />
                  ) : (
                    <>
                      <RoomGrid
                        rooms={rooms}
                        compact
                        onHoverRoom={(room) =>
                          setHoveredPropertyId(room?.propertyId ?? null)
                        }
                      />
                      {totalPages > 1 && (
                        <nav
                          aria-label="Phân trang danh sách phòng"
                          className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-4 pb-2"
                        >
                          <p className="text-xs text-muted tabular-nums">
                            Trang <strong className="text-ink">{currentPage}</strong> / {totalPages}
                          </p>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={currentPage <= 1}
                              onClick={() => goToPage(currentPage - 1)}
                              className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-semibold text-ink transition hover:border-brand/40 disabled:opacity-45"
                            >
                              <ChevronLeft className="size-3.5" aria-hidden="true" />
                              Trước
                            </button>
                            <button
                              type="button"
                              disabled={currentPage >= totalPages}
                              onClick={() => goToPage(currentPage + 1)}
                              className="inline-flex min-h-8 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-semibold text-ink transition hover:border-brand/40 disabled:opacity-45"
                            >
                              Sau
                              <ChevronRight className="size-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </nav>
                      )}
                    </>
                  ))}
              </div>

              <div
                className={`space-y-3 lg:sticky lg:top-24 ${
                  mobileMapPane === 'list' ? 'hidden lg:block' : 'block'
                }`}
              >
                {!isAiActive && mapRoomsQuery.isError && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
                  >
                    <span>Không thể tải đầy đủ điểm ghim trên bản đồ. Đang hiển thị dữ liệu trang hiện tại.</span>
                    <button
                      type="button"
                      onClick={() => void mapRoomsQuery.refetch()}
                      className="cursor-pointer font-semibold underline"
                    >
                      Thử lại
                    </button>
                  </div>
                )}
                <RoomDiscoveryMap
                  points={mapPoints}
                  highlightedPropertyId={hoveredPropertyId}
                  activeBbox={activeBbox}
                  onSearchArea={handleSearchMapArea}
                  onClearArea={handleClearMapArea}
                  onSelectProperty={(property) => {
                    apply({
                      ...filters,
                      keyword: property.propertyName,
                      minLat: undefined,
                      maxLat: undefined,
                      minLng: undefined,
                      maxLng: undefined,
                    });
                    setMobileMapPane('list');
                  }}
                />
              </div>
            </div>
          )}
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
