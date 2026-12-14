import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../components/ui/Icon';
import { SafeImage } from '../../components/ui/SafeImage';
import { ErrorState, LoadingState } from '../../components/ui/States';
import { formatAddress, formatArea, formatVnd } from '../../lib/format';
import type { Room } from '../../types/room';
import { heroStats, landlordFeatures, roommateFeatures, steps, tenantFeatures, type Feature } from './data';
import { useLandingDemo } from './layout/LandingDemo';
import { LandlordPreview, ProfilePreview, TenantPreview } from './LandingPreviews';

const section = 'border-b border-line py-14 lg:py-20';
const layout = 'shell';
const split = 'grid items-center gap-10 lg:grid-cols-2 lg:gap-14';
const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded px-3 text-center text-sm font-medium sm:whitespace-nowrap';
const primary = `${btn} bg-brand text-white hover:bg-[#142197] sm:px-5`;
const secondary = `${btn} border border-[#c6c6c8] bg-white hover:bg-wash sm:px-[25px]`;
const outline = `${btn} border border-line-strong bg-white px-3 text-[13px] text-brand hover:bg-wash`;

function Heading({ label, title, description, className = '' }: { label?: string; title: string; description: string; className?: string }) {
  return (
    <div className={className}>
      {label && <p className="mb-1.5 text-xs font-semibold tracking-[.6px] text-brand">{label}</p>}
      <h2 className="section-title">{title}</h2>
      <p className="mt-2 text-[15px] leading-[24.38px] text-muted">{description}</p>
    </div>
  );
}

function FeatureList({ items, grid = false }: { items: Feature[]; grid?: boolean }) {
  return (
    <ul className={`mt-6 grid ${grid ? 'gap-x-6 gap-y-4 sm:grid-cols-2' : 'gap-5'}`}>
      {items.map((f) => (
        <li key={f.title} className="flex items-start gap-3">
          <span className="grid min-h-5 w-[18px] shrink-0 place-items-center"><Icon file={f.icon} /></span>
          <div><h3 className="text-sm font-semibold">{f.title}</h3><p className="mt-0.5 text-[13px] leading-[19.5px] text-muted">{f.description}</p></div>
        </li>
      ))}
    </ul>
  );
}

export function HeroSection({ room }: { room?: Room }) {
  return (
    <section className={section}>
      <div className={`${layout} ${split}`}>
        <div className="lg:pt-6">
          <h1 className="text-[clamp(2rem,4.2vw,2.75rem)] leading-[1.2] font-bold tracking-[-1.1px]">Tìm chỗ ở phù hợp. An tâm trong từng bước thuê trọ.</h1>
          <p className="mt-6 text-base leading-[26px] text-muted">Khám phá phòng trọ, tìm người ở ghép phù hợp và quản lý thông tin thuê trọ trên cùng một nền tảng chuẩn mực và minh bạch.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className={`${primary} sm:px-7`} to="/home">Tìm phòng trọ <Icon file="1f863.svg" /></Link>
            <a className={secondary} href="#cach-hoat-dong">Khám phá cách hoạt động</a>
          </div>
          <dl className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-6 sm:gap-x-8">
            {heroStats.map(([l, v], i) => <div key={l} className={i ? 'border-l border-line-strong pl-5 sm:pl-8' : ''}><dt className="text-xs font-medium text-muted">{l}</dt><dd className="text-[15px] leading-[22.5px] font-bold">{v}</dd></div>)}
          </dl>
        </div>
        <figure className="relative overflow-hidden rounded border border-line bg-wash p-px shadow-xs">
          <div className="h-[300px] sm:h-[360px] lg:h-[427px]">
            {room && <SafeImage src={room.images[0]} alt={room.name} loading="eager" className="size-full object-cover" />}
          </div>
          <figcaption className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 rounded border border-line bg-white/95 px-3 py-[11px] backdrop-blur-xs sm:px-[17px]">
            <span className="flex items-center gap-2 text-[13px] leading-[19.5px] font-medium"><Icon file="9b2fe.svg" />Phòng studio thực tế tại TP. Hồ Chí Minh • Đầy đủ tiện nghi</span>
            {room && <span className="font-mono-bold text-sm text-brand">{formatVnd(room.priceVnd)}</span>}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

function FeaturedRoomCard({ room }: { room: Room }) {
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded border border-line bg-white p-px">
      <div className="relative">
        <SafeImage src={room.images[0]} alt={room.name} className="block h-[235px] w-full object-cover" />
        {room.roomType && <span className="absolute top-3 left-3 rounded border border-line bg-white/95 px-[11px] py-[5px] text-[11px] font-semibold leading-[16.5px]">{room.roomType}</span>}
      </div>
      <div className="flex grow flex-col gap-2.5 p-5">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <p><strong className="text-xl text-brand">{formatVnd(room.priceVnd)}</strong> <span className="text-[13px] text-muted">/tháng</span></p>
          <span className="font-mono-medium rounded border border-line-strong bg-wash px-[9px] py-[3px] text-xs text-muted">{formatArea(room.areaM2)}</span>
        </div>
        <h3 className="text-base font-semibold">{room.name}</h3>
        <p className="flex items-start gap-1.5 text-[13px] leading-[19.5px] text-muted"><span className="mt-[3px]"><Icon file="9e8be.svg" /></span>{formatAddress(room.address)}</p>
        <ul className="flex flex-wrap gap-1.5">{room.roomAmenities.map((a) => <li key={a.id} className="rounded-sm border border-line bg-wash px-2 py-0.5 text-[11px] font-medium leading-[16.5px] text-muted">{a.label}</li>)}</ul>
      </div>
      <div className="p-5 pt-2">
        <Link to={`/rooms/${room.id}`} className={`${outline} w-full`} aria-label={`Xem phòng chi tiết: ${room.name}`}>Xem phòng chi tiết <Icon file="d7228.svg" /></Link>
      </div>
    </article>
  );
}

interface FeaturedProps { state: { status: 'loading' } | { status: 'error' } | { status: 'success'; data: Room[] }; onRetry: () => void }

const field = 'min-h-11 w-full rounded border border-line-strong bg-white px-3 py-2 text-sm text-ink';

export function FeaturedRoomsSection({ state, onRetry }: FeaturedProps) {
  const [catalog, setCatalog] = useState(false);
  const [district, setDistrict] = useState('');
  const [sort, setSort] = useState('');
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const all = state.status === 'success' ? state.data : [];
  const q = query.trim().toLocaleLowerCase('vi');
  const list = all.filter((r) => !catalog || ((!district || district === r.address.district) && `${r.name} ${formatAddress(r.address)} ${r.roomAmenities.map((a) => a.label).join(' ')}`.toLocaleLowerCase('vi').includes(q)));
  if (catalog && sort) list.sort((a, b) => (sort === 'low' ? a.priceVnd - b.priceVnd : b.priceVnd - a.priceVnd));

  return (
    <section id="phong-tro" className={`${section} bg-wash`}>
      <div className={layout}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <Heading label="DANH SÁCH CHỌN LỌC" title="Khám phá phòng trọ phù hợp" description="Xem nhanh mức giá, khu vực và tiện ích xác thực trước khi tìm hiểu chi tiết." />
          <button type="button" aria-expanded={catalog} aria-controls="bo-loc" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand hover:underline"
            onClick={() => { setCatalog(!catalog); if (!catalog) requestAnimationFrame(() => searchRef.current?.focus()); }}>
            {catalog ? 'Thu gọn bộ lọc' : 'Xem tất cả phòng trọ'} <Icon file="3f9e9.svg" />
          </button>
        </div>
        <div id="bo-loc" hidden={!catalog} className="mb-6 rounded border border-line bg-white p-4">
          <div className="grid gap-3 md:grid-cols-3">
            <label className="grid gap-1 text-sm font-medium">Tìm phòng<input ref={searchRef} type="search" className={field} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tên phòng, địa chỉ, tiện ích" /></label>
            <label className="grid gap-1 text-sm font-medium">Khu vực
              <select className={field} value={district} onChange={(e) => setDistrict(e.target.value)}>
                <option value="">Tất cả khu vực</option>
                {[...new Set(all.map((r) => r.address.district))].map((d) => <option key={d}>{d}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">Sắp xếp
              <select className={field} value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="">Nổi bật</option><option value="low">Giá thấp đến cao</option><option value="high">Giá cao đến thấp</option>
              </select>
            </label>
          </div>
          <p className="mt-3 text-sm text-muted" role="status">{list.length} phòng phù hợp</p>
        </div>
        {state.status === 'loading' && <LoadingState />}
        {state.status === 'error' && <ErrorState message="Không tải được danh sách phòng." onAction={onRetry} />}
        {state.status === 'success' && (list.length ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">{list.map((r) => <FeaturedRoomCard key={r.id} room={r} />)}</div>
        ) : (
          <div className="rounded border border-line bg-white p-6">
            <p>Không tìm thấy phòng phù hợp. Hãy thử từ khóa hoặc khu vực khác.</p>
            <button type="button" className={`${outline} mt-4`} onClick={() => { setDistrict(''); setQuery(''); setSort(''); }}>Xóa bộ lọc</button>
          </div>
        ))}
      </div>
    </section>
  );
}

export function RoommateSection() {
  const { open, invite } = useLandingDemo();
  return (
    <section id="o-ghep" className={section}>
      <div className={`${layout} ${split} lg:min-h-[552px]`}>
        <div>
          <Heading label="GHÉP PHÒNG THÔNG MINH" title="Tìm người ở ghép, hợp từ nếp sống đến ngân sách" description="Khám phá người ở ghép dựa trên các tiêu chí minh bạch và tính xác thực cá nhân, loại bỏ sự trừu tượng hay cam kết suông." />
          <FeatureList items={roommateFeatures} />
          <button type="button" className={`${primary} mt-6`} onClick={() => open({ kind: 'match' })}>Khám phá tính năng ghép người ở ghép <Icon file="260c4.svg" /></button>
        </div>
        <ProfilePreview draft={invite} onInvite={() => open({ kind: 'invite' })} />
      </div>
    </section>
  );
}

export function TenantSection() {
  return (
    <section id="sinh-hoat" className={`${section} bg-wash`}>
      <div className={`${layout} ${split} lg:min-h-[537px]`}>
        <div>
          <Heading label="MINH BẠCH SINH HOẠT" title="Thông tin thuê trọ rõ ràng, dễ theo dõi" description="Mọi dữ liệu từ hợp đồng, hóa đơn đến thông số dịch vụ đều được lưu trữ trực quan, loại bỏ phiền hà và bất đồng phát sinh giữa người thuê và chủ nhà." />
          <FeatureList items={tenantFeatures} />
        </div>
        <TenantPreview />
      </div>
    </section>
  );
}

export function LandlordSection() {
  const { open, water } = useLandingDemo();
  return (
    <section id="chu-tro" className={section}>
      <div className={`${layout} ${split} lg:min-h-[421px] lg:grid-cols-[7fr_5fr]`}>
        <div>
          <Heading label="DÀNH CHO CHỦ NHÀ & NGƯỜI QUẢN LÝ" title="Quản lý phòng trọ gọn gàng hơn mỗi ngày" description="Tập trung danh sách phòng, người thuê và tác vụ vận hành trên cùng một nền tảng. Thay thế hoàn toàn sổ sách ghi tay và nhầm lẫn khi chốt điện nước định kỳ." />
          <FeatureList items={landlordFeatures} grid />
          <button type="button" className={`${primary} mt-6`} onClick={() => open({ kind: 'landlord' })}>Khám phá dành cho chủ trọ <Icon file="1f863.svg" /></button>
        </div>
        <LandlordPreview water={water} />
      </div>
    </section>
  );
}

export function StepsSection() {
  return (
    <section id="cach-hoat-dong" className={`${section} bg-wash`}>
      <div className={layout}>
        <Heading label="QUY TRÌNH VẬN HÀNH" title="Bắt đầu với RentMate thật đơn giản" description="Ba bước rõ ràng giúp bạn làm chủ toàn bộ kế hoạch tìm và quản lý chỗ ở minh bạch." className="mx-auto max-w-[672px] text-center" />
        <ol className="mt-12 grid gap-8 md:grid-cols-3 lg:gap-12">
          {steps.map((s, i) => (
            <li key={s.title} className="grid content-start gap-[11px] border-t-2 border-brand pt-[22px]">
              <span className="font-mono-bold text-[28px] leading-none text-brand">0{i + 1}</span>
              <h3 className="text-[17px] font-bold">{s.title}</h3>
              <p className="text-sm leading-[22.75px] text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function CtaSection() {
  const { open } = useLandingDemo();
  return (
    <section className={`${layout} py-14 lg:py-20`}>
      <div className="mx-auto grid max-w-[832px] justify-items-center gap-6 rounded border border-line-strong bg-wash p-6 text-center sm:p-[49px]">
        <Heading title="Bắt đầu tìm nơi ở phù hợp với bạn" description="Khám phá phòng trọ và sử dụng các công cụ hỗ trợ thuê trọ cùng RentMate ngay hôm nay." className="max-w-xl" />
        <div className="flex flex-wrap justify-center gap-3">
          <Link className={`${primary} sm:px-7`} to="/home">Tìm phòng trọ <Icon file="c2412.svg" /></Link>
          <button type="button" className={`${secondary} border-line-strong`} onClick={() => open({ kind: 'signup' })}>Đăng ký tài khoản</button>
        </div>
        <p className="flex items-center gap-2 text-[13px] text-soft"><Icon file="ab930.svg" />Bảo vệ quyền lợi đôi bên • Minh bạch tiền phòng & số điện nước</p>
      </div>
    </section>
  );
}
