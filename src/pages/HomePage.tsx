import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/States';
import { BuildingCard } from '@/features/rooms/components/BuildingCard';
import { AiRoomSearchPanel } from '@/features/ai-assistant/components/AiRoomSearchPanel';
import { RoomGrid } from '@/features/rooms/components/RoomGrid';
import { SearchBar } from '@/features/rooms/components/SearchBar';
import {
  applyRoomFiltersToSearchParams,
  EMPTY_FILTERS,
  LISTING_DESCRIPTION,
  parseRoomFiltersFromSearchParams,
  POPULAR_REGIONS,
  REGIONS,
} from '@/features/rooms/filters';
import {
  useAvailableRoomsQuery,
  useBuildingsQuery,
  usePublicPropertyDetailQuery,
} from '@/features/rooms/hooks/useDiscoveryRooms';
import { mapPublicPropertyDetailToBuilding } from '@/features/rooms/utils/discoveryMappers';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';
import type { Building, RoomFilters } from '@/types/room';

const primary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14229c]';
const textAction =
  'inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline';
const field = 'min-h-11 w-full rounded-lg border border-line-strong bg-white px-3 text-sm text-ink';

type View = { type: 'building'; building: Building } | { type: 'roommate' };

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<RoomFilters>(() =>
    parseRoomFiltersFromSearchParams(searchParams),
  );
  const [view, setView] = useState<View | null>(null);
  const [roommateRegion, setRoommateRegion] = useState('');
  const [showAiSearch, setShowAiSearch] = useState(false);
  const results = useRef<HTMLElement>(null);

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
  }, [searchParams]);

  const roomsQuery = useAvailableRoomsQuery(filters);
  const buildingsQuery = useBuildingsQuery();
  const selectedBuildingId = view?.type === 'building' ? view.building.id : null;
  const buildingDetailQuery = usePublicPropertyDetailQuery(selectedBuildingId);
  const isFiltered = Object.values(filters).some((value) =>
    Array.isArray(value) ? value.length > 0 : Boolean(value),
  );

  const apply = (next: RoomFilters) => {
    setFilters(next);
    setSearchParams(applyRoomFiltersToSearchParams(searchParams, next), { replace: true });
    results.current?.scrollIntoView({ block: 'start' });
  };

  const rooms = roomsQuery.data?.rooms ?? [];
  const totalItems = roomsQuery.data?.totalItems ?? rooms.length;
  const buildings = buildingsQuery.data ?? [];
  const activeBuildingDetail = buildingDetailQuery.data;
  const dialogBuilding =
    view?.type === 'building'
      ? activeBuildingDetail
        ? mapPublicPropertyDetailToBuilding(activeBuildingDetail)
        : view.building
      : null;

  return (
    <>
      <section aria-labelledby="hero-title" className="bg-ink text-white">
        <div className="shell flex flex-col items-center py-14 text-center lg:pt-20 lg:pb-16">
          <h1
            id="hero-title"
            className="max-w-3xl text-[clamp(2rem,5vw,3rem)] leading-[1.15] font-bold tracking-[-1.2px]"
          >
            Tìm phòng trọ minh bạch, an tâm <span className="lg:block">sinh sống</span>
          </h1>
          <p className="mt-4 max-w-[672px] text-lg leading-7 text-white/90">
            Khám phá phòng trọ và khu trọ xác thực tại TP.HCM &amp; Hà Nội dành cho sinh viên và
            người đi làm.
          </p>
          <SearchBar filters={filters} onApply={apply} />
          <div className="mt-3">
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
            <AiRoomSearchPanel
              onSelectLink={(path) => {
                if (
                  path === ROUTES.ROOMS ||
                  path.startsWith(`${ROUTES.ROOMS}?`) ||
                  path.startsWith('/?')
                ) {
                  results.current?.scrollIntoView({ block: 'start' });
                }
              }}
            />
          )}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-sm font-medium">
            <span className="text-white/75">Khu vực phổ biến:</span>
            {POPULAR_REGIONS.map((d) => {
              const active = filters.district === d;
              return (
                <button
                  key={d}
                  type="button"
                  aria-pressed={active}
                  className="inline-flex min-h-10 items-center rounded-full"
                  onClick={() => apply({ ...EMPTY_FILTERS, district: active ? '' : d })}
                >
                  <span
                    className={`rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold transition ${
                      active ? 'bg-white text-ink' : 'bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    {d}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="shell flex flex-col gap-12 py-12 lg:gap-16 lg:py-16">
        <section
          id="phong-tro"
          ref={results}
          aria-labelledby="rooms-title"
          className="scroll-mt-40 lg:scroll-mt-24"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4">
            <div>
              <h2 id="rooms-title" className="section-title">
                Phòng trọ đang còn trống
              </h2>
              <p className="mt-1 text-muted">{LISTING_DESCRIPTION}</p>
            </div>
            <button
              type="button"
              onClick={() => apply(EMPTY_FILTERS)}
              className={`${textAction} -mb-1`}
            >
              Xem tất cả phòng đang trống <Icon file="3f9e9.svg" />
            </button>
          </div>

          {isFiltered && roomsQuery.isSuccess && (
            <p
              role="status"
              className="mb-4 rounded-xl border border-line-strong bg-chip px-4 py-3 text-sm text-muted"
            >
              Tìm thấy <strong className="text-brand">{totalItems} phòng</strong>
              {filters.district && ` tại ${filters.district}`}
              {filters.keyword && ` cho “${filters.keyword}”`}
              {filters.minPrice ? ` • từ ${filters.minPrice.toLocaleString('vi-VN')} đ` : ''}
              {filters.maxPrice > 0 ? ` • dưới ${filters.maxPrice.toLocaleString('vi-VN')} đ` : ''}
              {filters.minArea ? ` • từ ${filters.minArea} m²` : ''}
              {filters.capacity ? ` • ${filters.capacity}+ người` : ''}.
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
              <RoomGrid rooms={rooms} />
            ))}
        </section>

        <section
          id="khu-tro"
          aria-labelledby="buildings-title"
          className="scroll-mt-40 lg:scroll-mt-24"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-chip px-3 py-1 text-xs font-bold tracking-[.6px] text-brand uppercase">
            <Icon file="aeb86.svg" />
            Tổ hợp tòa nhà cho thuê
          </span>
          <h2 id="buildings-title" className="section-title mt-2">
            Khám phá khu trọ
          </h2>
          <p className="mt-1 mb-6 text-muted">
            Xem tổng quan toàn bộ tòa nhà, địa chỉ chính xác và số lượng phòng còn trống trong từng
            khu.
          </p>
          {buildingsQuery.isPending && <LoadingState />}
          {buildingsQuery.isError && (
            <ErrorState
              message="Không tải được danh sách khu trọ."
              onAction={() => {
                void buildingsQuery.refetch();
              }}
            />
          )}
          {buildingsQuery.isSuccess && (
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
          id="o-ghep"
          aria-labelledby="roommate-title"
          className="flex scroll-mt-40 flex-wrap items-center justify-between gap-6 rounded-2xl border border-line-strong bg-tint p-6 shadow-xs lg:scroll-mt-24 lg:p-[41px]"
        >
          <div className="flex items-center gap-4 sm:gap-6">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-line-strong bg-white shadow-xs">
              <Icon file="2aa6e.svg" />
            </span>
            <div>
              <h2 id="roommate-title" className="text-2xl leading-8 font-bold">
                Tìm người ở ghép phù hợp
              </h2>
              <p className="mt-1.5 max-w-[340px] text-muted">
                Kết nối với bạn cùng phòng có cùng lối sống, ngân sách và khu vực mong muốn. Tiết
                kiệm chi phí, an tâm sinh hoạt.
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
            <div className="aspect-[1.619] overflow-hidden rounded-xl">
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
            <p className="font-semibold text-brand">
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
                    className="rounded-full border border-line-strong bg-chip px-2.5 py-1 text-xs font-medium text-ink"
                  >
                    {amenity.name}
                  </span>
                ))}
              </div>
            )}
            {activeBuildingDetail?.houseRules && (
              <div className="rounded-xl border border-line-strong bg-page p-3 text-xs leading-5 whitespace-pre-line text-muted">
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
                {REGIONS.map((r) => (
                  <option key={r}>{r}</option>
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
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line-strong bg-white px-5 py-3 text-sm font-semibold text-brand hover:bg-wash"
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
