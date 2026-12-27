import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

import { Icon } from '@/components/ui/Icon';
import { SafeImage } from '@/components/ui/SafeImage';
import { ErrorState, LoadingState } from '@/components/ui/States';
import { useAuth } from '@/hooks/useAuth';
import { formatAddress, formatArea, formatVnd } from '@/lib/format';
import {
  EASE_OUT,
  gsap,
  MOTION_NORMAL_QUERY,
  scheduleScrollTriggerRefresh,
  ScrollTrigger,
  useGSAP,
  useScrollReveal,
} from '@/lib/gsap';
import { ROUTES } from '@/routes/paths';

import {
  heroStats,
  landlordHighlights,
  roommateHighlights,
  steps,
  tenantTabs,
} from './data';
import { LandlordPreview, ProfilePreview, TenantPreview } from './LandingPreviews';
import type {
  FeaturedRoomCardProps,
  FeaturedRoomsSectionProps,
  HeroSectionProps,
  LandingHeadingProps,
  TenantTabId,
} from './types';

const section = 'border-b border-line py-14 lg:py-20';
const layout = 'shell';
const split = 'grid items-center gap-10 lg:grid-cols-2 lg:gap-14';
const btn =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-center text-sm font-semibold transition sm:whitespace-nowrap';
const primary = `${btn} bg-brand text-white shadow-xs hover:bg-[#142197] sm:px-5`;
const secondary = `${btn} border border-line-strong bg-white text-ink hover:bg-wash sm:px-[25px]`;
const outline = `${btn} border border-line-strong bg-white px-3 text-[13px] text-brand hover:bg-wash`;

function Heading({ label, title, description, className = '' }: LandingHeadingProps) {
  return (
    <div className={className}>
      {label && (
        <p className="mb-1.5 text-xs font-medium text-brand">{label}</p>
      )}
      <h2 className="section-title tracking-tight text-ink">{title}</h2>
      <p className="mt-2 text-[15px] leading-[24.38px] text-muted">{description}</p>
    </div>
  );
}

function CompactHighlights({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-5 space-y-2.5">
      {items.map((text) => (
        <li key={text} className="flex items-center gap-2.5 text-sm text-ink">
          <Check className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

export function HeroSection({ room }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        const tl = gsap.timeline({ defaults: { ease: EASE_OUT } });
        tl.fromTo(
          '[data-gsap-hero-item]',
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.08,
            clearProps: 'transform,opacity,visibility',
          },
        ).fromTo(
          '[data-gsap-hero-media]',
          { autoAlpha: 0, y: 20, scale: 0.98 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.65,
            clearProps: 'transform,opacity,visibility',
          },
          '-=0.38',
        ).fromTo(
          '[data-gsap-hero-caption]',
          { autoAlpha: 0, y: 10 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.4,
            clearProps: 'transform,opacity,visibility',
          },
          '-=0.25',
        );
      });
    },
    { scope: heroRef },
  );

  return (
    <section ref={heroRef} className={section}>
      <div className={`${layout} ${split}`}>
        <div className="lg:pt-6">
          <h1
            data-gsap-hero-item
            className="text-[clamp(2rem,4.2vw,2.75rem)] leading-[1.2] font-bold tracking-[-1.1px]"
          >
            Tìm chỗ ở phù hợp. An tâm trong từng bước thuê trọ.
          </h1>
          <p data-gsap-hero-item className="mt-4 text-base leading-6 text-muted">
            Tìm phòng, ghép người ở cùng và quản lý tiền trọ trên một nền tảng gọn gàng.
          </p>
          <div data-gsap-hero-item className="mt-7 flex flex-wrap gap-3">
            <Link className={`${primary} sm:px-7`} to={ROUTES.ROOMS}>
              Tìm phòng trọ <Icon file="1f863.svg" />
            </Link>
            <a className={secondary} href="#cach-hoat-dong">
              Khám phá cách hoạt động
            </a>
          </div>
          <dl
            data-gsap-hero-item
            className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-6 sm:gap-x-8"
          >
            {heroStats.map(([l, v], i) => (
              <div key={l} className={i ? 'border-l border-line-strong pl-5 sm:pl-8' : ''}>
                <dt className="text-xs font-medium text-muted">{l}</dt>
                <dd className="text-[15px] leading-[22.5px] font-bold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <figure
          data-gsap-hero-media
          className="relative overflow-hidden rounded-2xl border border-line bg-wash p-px shadow-sm"
        >
          <div className="h-[300px] sm:h-[360px] lg:h-[427px]">
            {room && (
              <SafeImage
                src={room.images[0]}
                alt={room.name}
                loading="eager"
                className="size-full object-cover"
              />
            )}
          </div>
          <figcaption
            data-gsap-hero-caption
            className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded-xl border border-line bg-white/95 px-3 py-[11px] shadow-xs backdrop-blur-xs sm:px-[17px]"
          >
            <span className="flex items-center gap-2 text-[13px] leading-[19.5px] font-medium">
              <Icon file="9b2fe.svg" />
              Phòng studio thực tế tại TP. Hồ Chí Minh • Đầy đủ tiện nghi
            </span>
            {room && (
              <span className="font-mono-bold text-sm text-brand tabular-nums">
                {formatVnd(room.priceVnd)}
              </span>
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function FeaturedRoomCard({ room }: FeaturedRoomCardProps) {
  const detailPath = ROUTES.ROOM_DETAIL.replace(':id', room.id);
  return (
    <article
      data-gsap-room-card
      className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-xs transition-shadow hover:shadow-md"
    >
      <div className="relative">
        <SafeImage
          src={room.images[0]}
          alt={room.name}
          className="block h-[235px] w-full object-cover"
        />
        {room.roomType && (
          <span className="absolute top-3 left-3 rounded-lg border border-line bg-white/95 px-[11px] py-[5px] text-[11px] font-semibold leading-[16.5px]">
            {room.roomType}
          </span>
        )}
      </div>
      <div className="flex grow flex-col gap-2.5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <p>
            <strong className="text-xl text-brand">{formatVnd(room.priceVnd)}</strong>{' '}
            <span className="text-[13px] text-muted">/tháng</span>
          </p>
          <span className="font-mono-medium rounded-md border border-line-strong bg-wash px-[9px] py-[3px] text-xs text-muted">
            {formatArea(room.areaM2)}
          </span>
        </div>
        <h3 className="text-base font-semibold">{room.name}</h3>
        <p className="flex items-start gap-1.5 text-[13px] leading-[19.5px] text-muted">
          <span className="mt-[3px]">
            <Icon file="9e8be.svg" />
          </span>
          {formatAddress(room.address)}
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {room.roomAmenities.map((a) => (
            <li
              key={a.id}
              className="rounded-md border border-line bg-wash px-2.5 py-0.5 text-[11px] font-medium leading-[16.5px] text-muted"
            >
              {a.label}
            </li>
          ))}
        </ul>
      </div>
      <div className="p-5 pt-2">
        <Link
          to={detailPath}
          className={`${outline} w-full`}
          aria-label={`Xem phòng chi tiết: ${room.name}`}
        >
          Xem phòng chi tiết <Icon file="d7228.svg" />
        </Link>
      </div>
    </article>
  );
}

const field =
  'min-h-11 w-full rounded-lg border border-line-strong bg-white px-3 py-2 text-sm text-ink';

export function FeaturedRoomsSection({ state, onRetry }: FeaturedRoomsSectionProps) {
  const [catalog, setCatalog] = useState(false);
  const [district, setDistrict] = useState('');
  const [sort, setSort] = useState('');
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const hasAnimatedCardsRef = useRef(false);

  useScrollReveal(sectionRef, { selector: '[data-gsap-reveal]', y: 16, duration: 0.5 });

  useGSAP(
    () => {
      if (state.status !== 'success') return;
      const cancelRefresh = scheduleScrollTriggerRefresh();
      if (hasAnimatedCardsRef.current) return cancelRefresh;

      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-gsap-room-card]', sectionRef.current);
        if (cards.length === 0) return;
        hasAnimatedCardsRef.current = true;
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
              stagger: 0.06,
              ease: EASE_OUT,
              overwrite: true,
              clearProps: 'transform,opacity,visibility',
            });
          },
        });
      });
      return cancelRefresh;
    },
    { scope: sectionRef, dependencies: [state.status] },
  );

  useEffect(
    () => scheduleScrollTriggerRefresh(),
    [catalog, district, sort, query, state.status],
  );

  const all = state.status === 'success' ? state.data : [];
  const q = query.trim().toLocaleLowerCase('vi');
  const list = all.filter(
    (r) =>
      !catalog ||
      ((!district || district === r.address.district) &&
        `${r.name} ${formatAddress(r.address)} ${r.roomAmenities.map((a) => a.label).join(' ')}`
          .toLocaleLowerCase('vi')
          .includes(q)),
  );
  if (catalog && sort) {
    list.sort((a, b) => (sort === 'low' ? a.priceVnd - b.priceVnd : b.priceVnd - a.priceVnd));
  }

  return (
    <section ref={sectionRef} id="phong-tro" className={`${section} bg-wash`}>
      <div className={layout}>
        <div
          data-gsap-reveal
          className="mb-10 flex flex-wrap items-end justify-between gap-x-4 gap-y-2"
        >
          <Heading
            title="Khám phá phòng trọ phù hợp"
            description="Xem nhanh mức giá, khu vực và tiện ích xác thực trước khi tìm hiểu chi tiết."
          />
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={ROUTES.ROOMS}
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline"
            >
              Xem tất cả phòng trọ <Icon file="3f9e9.svg" />
            </Link>
            <button
              type="button"
              aria-expanded={catalog}
              aria-controls="bo-loc"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line-strong bg-white px-3 text-xs font-semibold text-muted hover:text-brand"
              onClick={() => {
                setCatalog(!catalog);
                if (!catalog) requestAnimationFrame(() => searchRef.current?.focus());
              }}
            >
              {catalog ? 'Ẩn lọc nhanh' : 'Lọc nhanh'}
            </button>
          </div>
        </div>

        <div id="bo-loc" hidden={!catalog} className="mb-6 rounded-2xl border border-line bg-white p-4">
          <div className="grid gap-3 md:grid-cols-3">
            <label className="grid gap-1 text-sm font-medium">
              Tìm phòng
              <input
                ref={searchRef}
                type="search"
                className={field}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tên phòng, địa chỉ, tiện ích"
              />
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Khu vực
              <select
                className={field}
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              >
                <option value="">Tất cả khu vực</option>
                {[...new Set(all.map((r) => r.address.district).filter(Boolean))].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              Sắp xếp
              <select className={field} value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="">Nổi bật</option>
                <option value="low">Giá thấp đến cao</option>
                <option value="high">Giá cao đến thấp</option>
              </select>
            </label>
          </div>
          <p className="mt-3 text-sm text-muted" role="status">
            {list.length} phòng phù hợp
          </p>
        </div>

        {state.status === 'loading' && <LoadingState />}
        {state.status === 'error' && (
          <ErrorState message="Không tải được danh sách phòng." onAction={onRetry} />
        )}
        {state.status === 'success' &&
          (list.length ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {list.map((r) => (
                <FeaturedRoomCard key={r.id} room={r} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-white p-6">
              <p>Không tìm thấy phòng phù hợp. Hãy thử từ khóa hoặc khu vực khác.</p>
              <button
                type="button"
                className={`${outline} mt-4`}
                onClick={() => {
                  setDistrict('');
                  setQuery('');
                  setSort('');
                }}
              >
                Xóa bộ lọc
              </button>
            </div>
          ))}
      </div>
    </section>
  );
}

export function RoommateSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef, { selector: '[data-gsap-reveal]', y: 20, duration: 0.55, start: 'top 85%' });

  return (
    <section
      ref={sectionRef}
      id="o-ghep"
      className="border-b border-zinc-200 bg-white py-14 lg:py-20"
    >
      <div className={`${layout} grid items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14`}>
        <div data-gsap-reveal>
          <Heading
            title="Tìm người ở ghép hợp nếp sống"
            description="Lọc ứng viên tương thích trước khi gửi kết nối."
          />
          <CompactHighlights items={roommateHighlights} />
          <Link to={ROUTES.ROOMMATES} className={`${primary} mt-6 rounded-lg shadow-none`}>
            Khám phá ở ghép <Icon file="260c4.svg" />
          </Link>
        </div>
        <div data-gsap-reveal>
          <ProfilePreview />
        </div>
      </div>
    </section>
  );
}

export function TenantSection() {
  const [activeTab, setActiveTab] = useState<TenantTabId>('invoices');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef, { selector: '[data-gsap-reveal]', y: 18, duration: 0.5, stagger: 0.07, start: 'top 85%' });

  const handleTabKeyDown = (index: number, key: string) => {
    const count = tenantTabs.length;
    let nextIndex: number | null = null;
    if (key === 'ArrowDown' || key === 'ArrowRight') {
      nextIndex = (index + 1) % count;
    } else if (key === 'ArrowUp' || key === 'ArrowLeft') {
      nextIndex = (index - 1 + count) % count;
    } else if (key === 'Home') {
      nextIndex = 0;
    } else if (key === 'End') {
      nextIndex = count - 1;
    }
    if (nextIndex === null) return;
    setActiveTab(tenantTabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="sinh-hoat"
      className="border-b border-zinc-200 bg-[#FAFAFA] py-14 lg:py-20"
    >
      <div className={layout}>
        <div data-gsap-reveal className="mb-8 max-w-xl">
          <Heading
            title="Thông tin thuê trọ rõ ràng"
            description="Chọn mục bên dưới để xem sổ sinh hoạt phòng."
          />
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[5fr_7fr] lg:gap-10">
          <div
            data-gsap-reveal
            role="tablist"
            aria-label="Tính năng dành cho người thuê"
            aria-orientation="vertical"
            className="divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 bg-white"
          >
            {tenantTabs.map((tab, index) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  id={`tenant-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="tenant-preview-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => {
                    if (
                      ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(
                        e.key,
                      )
                    ) {
                      e.preventDefault();
                      handleTabKeyDown(index, e.key);
                    }
                  }}
                  className={`relative block w-full px-5 py-4 text-left transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand ${
                    selected
                      ? 'bg-[#FAFAFA] text-ink before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-brand'
                      : 'bg-white text-muted hover:bg-[#FAFAFA]/70 hover:text-ink'
                  }`}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span
                      className={`text-sm ${
                        selected ? 'font-semibold text-ink' : 'font-medium text-ink'
                      }`}
                    >
                      {tab.label}
                    </span>
                    <span className="font-mono-medium text-[11px] text-soft tabular-nums">
                      0{index + 1}
                    </span>
                  </span>
                  <span className="mt-1 block text-[13px] leading-5 text-muted">
                    {tab.summary}
                  </span>
                </button>
              );
            })}
          </div>

          <div data-gsap-reveal>
            <TenantPreview activeTab={activeTab} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function LandlordSection() {
  const { user } = useAuth();
  const landlordDestination =
    user?.role === 'landlord' ? ROUTES.LANDLORD_DASHBOARD : ROUTES.REGISTER;
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
        });
        tl.fromTo(
          '[data-gsap-reveal]',
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.52,
            stagger: 0.08,
            ease: EASE_OUT,
            clearProps: 'transform,opacity,visibility',
          },
        ).fromTo(
          '[data-gsap-progress]',
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.65,
            ease: EASE_OUT,
            clearProps: 'transform',
          },
          '-=0.28',
        );
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="chu-tro"
      className="border-b border-zinc-200 bg-white py-14 lg:py-20"
    >
      <div className={`${layout} grid items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14`}>
        <div data-gsap-reveal>
          <Heading
            title="Quản lý phòng trọ gọn hơn"
            description="Theo dõi phòng, hợp đồng và điện nước tại một nơi."
          />
          <CompactHighlights items={landlordHighlights} />
          <div className="mt-6">
            <Link to={landlordDestination} className={`${primary} rounded-lg shadow-none`}>
              Mở cổng chủ trọ <Icon file="1f863.svg" />
            </Link>
          </div>
        </div>
        <div data-gsap-reveal>
          <LandlordPreview />
        </div>
      </div>
    </section>
  );
}

export function StepsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_NORMAL_QUERY, () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 86%',
            once: true,
          },
        });
        tl.fromTo(
          '[data-gsap-heading]',
          { autoAlpha: 0, y: 14 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.45,
            ease: EASE_OUT,
            clearProps: 'transform,opacity,visibility',
          },
        ).fromTo(
          '[data-gsap-step]',
          { autoAlpha: 0, y: 18 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.48,
            stagger: 0.09,
            ease: EASE_OUT,
            clearProps: 'transform,opacity,visibility',
          },
          '-=0.22',
        );
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="cach-hoat-dong"
      className="border-b border-zinc-200 bg-[#FAFAFA] py-14 lg:py-20"
    >
      <div className={layout}>
        <div data-gsap-heading>
          <Heading
            title="3 bước đơn giản"
            description="Từ tìm phòng đến quản lý chi phí hàng tháng."
            className="mx-auto max-w-lg text-center"
          />
        </div>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 lg:gap-10">
          {steps.map((s, i) => (
            <li
              key={s.title}
              data-gsap-step
              className="grid content-start gap-2 border-t-2 border-brand pt-5"
            >
              <span className="font-mono-bold text-2xl leading-none text-brand tabular-nums">
                0{i + 1}
              </span>
              <h3 className="text-base font-bold text-ink">{s.title}</h3>
              <p className="text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function CtaSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef, { selector: '[data-gsap-cta]', y: 16, duration: 0.5, start: 'top 90%' });

  return (
    <section ref={sectionRef} className={`${layout} py-14 lg:py-16`}>
      <div
        data-gsap-cta
        className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-6 rounded-lg border border-zinc-200 bg-[#FAFAFA] p-6 sm:px-8 sm:py-7"
      >
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">
            Sẵn sàng tìm phòng phù hợp?
          </h2>
          <p className="mt-1 text-sm text-muted">
            Khám phá phòng trống hoặc tạo tài khoản miễn phí.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link className={`${primary} rounded-lg shadow-none`} to={ROUTES.ROOMS}>
            Tìm phòng <Icon file="c2412.svg" />
          </Link>
          <Link className={`${secondary} rounded-lg`} to={ROUTES.REGISTER}>
            Đăng ký
          </Link>
        </div>
      </div>
    </section>
  );
}
