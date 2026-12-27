import { useEffect, useState, type FormEvent } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

import { useAmenitiesQuery } from '@/features/amenities';
import { formatNumber } from '@/lib/format';
import type { RoomFilters } from '@/types/room';

import {
  EMPTY_FILTERS,
  MAX_PRICE_OPTIONS,
  REGIONS,
} from '../filters';
import type { SearchBarProps } from '../types';

const field =
  'min-h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-ink transition focus:border-brand focus:outline-none';
const primary =
  'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md bg-brand px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#14229c]';
const textAction =
  'inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-brand hover:underline';

/** Thanh tìm kiếm gọn kết hợp bộ lọc nâng cao (khu vực thực tế từ API, giá, tiện nghi). */
export function SearchBar({ filters, districtOptions = [], onApply }: SearchBarProps) {
  const [draft, setDraft] = useState(filters);
  const [advanced, setAdvanced] = useState(false);
  const amenitiesQuery = useAmenitiesQuery('ROOM');
  const amenityOptions = amenitiesQuery.data ?? [];

  useEffect(() => setDraft(filters), [filters]);

  const set = <K extends keyof RoomFilters>(key: K, value: RoomFilters[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const applyMaxPriceChange = (current: RoomFilters, nextMaxPrice: number): RoomFilters => {
    const clearMinPrice =
      nextMaxPrice > 0 && current.minPrice !== undefined && nextMaxPrice < current.minPrice;
    return {
      ...current,
      maxPrice: nextMaxPrice,
      ...(clearMinPrice ? { minPrice: undefined } : {}),
    };
  };

  const priceOptions =
    draft.maxPrice > 0 && !MAX_PRICE_OPTIONS.includes(draft.maxPrice)
      ? [...MAX_PRICE_OPTIONS, draft.maxPrice].sort((a, b) => a - b)
      : MAX_PRICE_OPTIONS;

  const baseDistrictNames =
    districtOptions.length > 0
      ? districtOptions.map((item) => item.district)
      : REGIONS;
  const activeDistrict = draft.district.trim();
  const districtNames =
    activeDistrict &&
    !baseDistrictNames.some(
      (name) => name.toLocaleLowerCase('vi') === activeDistrict.toLocaleLowerCase('vi'),
    )
      ? [...baseDistrictNames, activeDistrict]
      : baseDistrictNames;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onApply({ ...draft, keyword: draft.keyword.trim() });
  };

  const quickPriceActive = draft.maxPrice === 3_000_000;
  const quickAmenityOptions = amenityOptions.slice(0, 2);

  return (
    <form
      onSubmit={submit}
      role="search"
      className="mt-7 flex w-full max-w-[1040px] flex-col gap-3 rounded-lg border border-white/15 bg-white p-3.5 text-left text-ink shadow-[0_18px_48px_rgba(4,9,30,0.38)] sm:p-4"
    >
      <div className="grid gap-2.5 md:grid-cols-[minmax(0,1fr)_180px_165px_auto]">
        <label className="relative flex min-w-0 items-center">
          <span className="sr-only">Tìm theo khu vực, tên khu trọ hoặc tiện ích</span>
          <Search
            className="pointer-events-none absolute left-3 size-4 text-soft"
            aria-hidden="true"
          />
          <input
            id="room-query"
            type="search"
            maxLength={100}
            value={draft.keyword}
            onChange={(e) => set('keyword', e.target.value)}
            placeholder="Tìm đường, quận, tên khu trọ, ban công..."
            className="min-h-10 w-full rounded-md border border-zinc-200 bg-[#FAFAFA] pr-3 pl-9 text-sm text-ink placeholder:text-soft focus:border-brand focus:bg-white focus:outline-none"
          />
        </label>

        <label className="min-w-0">
          <span className="sr-only">Khu vực</span>
          <select
            className={field}
            value={draft.district}
            onChange={(e) => {
              const next = { ...draft, district: e.target.value };
              setDraft(next);
              onApply({ ...next, keyword: next.keyword.trim() });
            }}
          >
            <option value="">Mọi khu vực</option>
            {districtNames.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label className="min-w-0">
          <span className="sr-only">Giá tối đa</span>
          <select
            className={field}
            value={draft.maxPrice}
            onChange={(e) => {
              const next = applyMaxPriceChange(draft, Number(e.target.value));
              setDraft(next);
              onApply({ ...next, keyword: next.keyword.trim() });
            }}
          >
            <option value={0}>Mọi mức giá</option>
            {priceOptions.map((p) => (
              <option key={p} value={p}>
                Dưới {formatNumber(p / 1_000_000)} triệu đ
              </option>
            ))}
          </select>
        </label>

        <button type="submit" className={`${primary} shrink-0`}>
          <Search className="size-4" aria-hidden="true" />
          Tìm phòng
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            aria-expanded={advanced}
            aria-controls="advanced-filters"
            onClick={() => setAdvanced((prev) => !prev)}
            className={`inline-flex min-h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition ${
              advanced
                ? 'border-brand bg-chip text-brand'
                : 'border-zinc-200 bg-white text-ink hover:border-zinc-300'
            }`}
          >
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            Bộ lọc
          </button>

          <button
            type="button"
            aria-pressed={quickPriceActive}
            onClick={() => {
              const nextMaxPrice = quickPriceActive ? 0 : 3_000_000;
              const nextDraft = applyMaxPriceChange(
                { ...draft, keyword: draft.keyword.trim() },
                nextMaxPrice,
              );
              setDraft(nextDraft);
              onApply(nextDraft);
            }}
            className={`inline-flex min-h-8 items-center rounded-md border px-2.5 text-xs font-medium transition ${
              quickPriceActive
                ? 'border-brand bg-brand text-white'
                : 'border-zinc-200 bg-[#FAFAFA] text-ink hover:border-brand/40'
            }`}
          >
            Dưới 3 triệu
          </button>

          {quickAmenityOptions.map((item) => {
            const selected = draft.amenity === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  const nextAmenity = selected ? '' : item.id;
                  set('amenity', nextAmenity);
                  onApply({ ...draft, keyword: draft.keyword.trim(), amenity: nextAmenity });
                }}
                className={`inline-flex min-h-8 items-center rounded-md border px-2.5 text-xs font-medium transition ${
                  selected
                    ? 'border-brand bg-brand text-white'
                    : 'border-zinc-200 bg-[#FAFAFA] text-ink hover:border-brand/40'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <p className="text-xs text-muted">
          Mô tả bằng tiếng Việt hoặc chọn nhanh bộ lọc.
        </p>
      </div>

      <div
        id="advanced-filters"
        hidden={!advanced}
        className="rounded-md border border-zinc-200 bg-[#FAFAFA] p-3.5"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-xs font-semibold text-ink">
            Diện tích tối thiểu (m²)
            <input
              type="number"
              min={0}
              max={1000}
              placeholder="VD: 20"
              value={draft.minArea ?? ''}
              onChange={(e) => {
                const raw = e.target.value.trim();
                const parsed = raw === '' ? undefined : Number(raw);
                set('minArea', parsed !== undefined && parsed > 0 ? parsed : undefined);
              }}
              className={field}
            />
          </label>
          <label className="grid gap-1 text-xs font-semibold text-ink">
            Sức chứa tối thiểu (người)
            <input
              type="number"
              min={1}
              max={50}
              placeholder="VD: 2"
              value={draft.capacity ?? ''}
              onChange={(e) => {
                const raw = e.target.value.trim();
                const parsed = raw === '' ? undefined : Number(raw);
                set(
                  'capacity',
                  parsed !== undefined && Number.isInteger(parsed) && parsed > 0
                    ? parsed
                    : undefined,
                );
              }}
              className={field}
            />
          </label>
          <label className="grid gap-1 text-xs font-semibold text-ink">
            Tiện nghi
            <select
              className={field}
              value={draft.amenity}
              onChange={(e) => set('amenity', e.target.value)}
            >
              <option value="">Tất cả tiện nghi</option>
              {amenityOptions.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            {amenitiesQuery.isError && (
              <span className="flex items-center gap-2 text-xs font-normal text-danger">
                Không tải được tiện nghi.
                <button
                  type="button"
                  onClick={() => {
                    void amenitiesQuery.refetch();
                  }}
                  className="cursor-pointer font-semibold text-brand hover:underline"
                >
                  Thử lại
                </button>
              </span>
            )}
          </label>
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="submit" className={primary}>
            Áp dụng bộ lọc
          </button>
          <button
            type="button"
            className={textAction}
            onClick={() => onApply(EMPTY_FILTERS)}
          >
            Xóa bộ lọc
          </button>
        </div>
      </div>
    </form>
  );
}
