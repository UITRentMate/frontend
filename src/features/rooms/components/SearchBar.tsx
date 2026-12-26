import { useEffect, useRef, useState, type FormEvent } from 'react';

import { Icon } from '@/components/ui/Icon';
import { useAmenitiesQuery } from '@/features/amenities';
import { formatNumber } from '@/lib/format';

import {
  EMPTY_FILTERS,
  MAX_PRICE_OPTIONS,
  REGIONS,
} from '../filters';
import type { SearchBarProps } from '../types';
import type { RoomFilters } from '@/types/room';

const field = 'min-h-11 w-full rounded-lg border border-line-strong bg-white px-3 text-sm text-ink';
const primary =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#14229c]';
const textAction =
  'inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand hover:underline';

/** Ô tìm kiếm + bộ lọc nâng cao (khu vực, giá tối đa, tiện nghi) theo Ảnh #2. */
export function SearchBar({ filters, onApply }: SearchBarProps) {
  const [draft, setDraft] = useState(filters);
  const [advanced, setAdvanced] = useState(false);
  const textarea = useRef<HTMLTextAreaElement>(null);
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
      className="mt-8 flex w-full max-w-[1024px] flex-col rounded-2xl border border-line-strong/60 bg-white p-4 text-left text-ink shadow-2xl sm:p-7"
    >
      <label htmlFor="room-query" className="mb-4 text-lg leading-7 font-semibold">
        Bạn đang tìm phòng như thế nào?
      </label>

      <div className="flex flex-col items-stretch gap-3 rounded-xl border border-line-strong/80 bg-page p-3.5 sm:flex-row sm:items-center">
        <div className="flex min-w-0 grow items-start gap-3 px-1 pt-0.5">
          <Icon file="e4ca7.svg" />
          <textarea
            ref={textarea}
            id="room-query"
            maxLength={100}
            value={draft.keyword}
            onChange={(e) => set('keyword', e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
            className="h-[58px] w-full resize-none rounded px-0 py-1 text-sm leading-[22.75px] placeholder:text-[#8c98c4] focus:outline-none"
            placeholder="Ví dụ: Mình cần phòng yên tĩnh gần Bách Khoa, có chỗ nấu ăn, giá dưới 3 triệu/tháng…"
          />
        </div>
        <button type="submit" className={`${primary} h-[50px] shrink-0`}>
          <Icon file="8519e.svg" />
          Tìm phòng phù hợp
        </button>
      </div>

      <button
        type="button"
        aria-expanded={advanced}
        aria-controls="advanced-filters"
        onClick={() => setAdvanced(!advanced)}
        className="mt-1 inline-flex min-h-11 w-fit items-center gap-2 rounded text-sm font-semibold text-muted hover:text-brand"
      >
        <Icon file="3b0db.svg" />
        Bộ lọc nâng cao <Icon file="04efc.svg" className={advanced ? 'rotate-180' : ''} />
      </button>

      <div
        id="advanced-filters"
        hidden={!advanced}
        className="mb-3 rounded-xl border border-line-strong bg-page p-4"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-sm font-semibold">
            Khu vực
            <select
              className={field}
              value={draft.district}
              onChange={(e) => set('district', e.target.value)}
            >
              <option value="">Tất cả khu vực</option>
              {REGIONS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">
            Giá tối đa
            <select
              className={field}
              value={draft.maxPrice}
              onChange={(e) => setDraft((d) => applyMaxPriceChange(d, Number(e.target.value)))}
            >
              <option value={0}>Không giới hạn</option>
              {priceOptions.map((p) => (
                <option key={p} value={p}>
                  {formatNumber(p / 1_000_000)} triệu ₫/tháng
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-semibold">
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

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-strong/40 pt-3">
        <p className="flex items-center gap-1.5 text-xs leading-4 text-muted">
          <Icon file="965ad.svg" />
          Mô tả nhu cầu bằng tiếng Việt để RentMate tìm các phòng phù hợp.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={quickPriceActive}
            className="inline-flex items-center rounded-full text-xs font-semibold text-brand"
            onClick={() => {
              const nextMaxPrice = quickPriceActive ? 0 : 3_000_000;
              const nextDraft = applyMaxPriceChange(
                { ...draft, keyword: draft.keyword.trim() },
                nextMaxPrice,
              );
              setDraft(nextDraft);
              onApply(nextDraft);
            }}
          >
            <span
              className={`rounded-full border border-line-strong/70 px-3 py-1.5 transition ${
                quickPriceActive ? 'bg-brand text-white' : 'bg-chip hover:border-brand'
              }`}
            >
              {quickPriceActive ? '✓' : '•'} Dưới 3 triệu/tháng
            </span>
          </button>
          {quickAmenityOptions.map((item) => {
            const selected = draft.amenity === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                className="inline-flex items-center rounded-full text-xs font-semibold text-brand"
                onClick={() => {
                  const nextAmenity = selected ? '' : item.id;
                  set('amenity', nextAmenity);
                  onApply({ ...draft, keyword: draft.keyword.trim(), amenity: nextAmenity });
                }}
              >
                <span
                  className={`rounded-full border border-line-strong/70 px-3 py-1.5 transition ${
                    selected ? 'bg-brand text-white' : 'bg-chip hover:border-brand'
                  }`}
                >
                  {selected ? '✓' : '•'} {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </form>
  );
}
