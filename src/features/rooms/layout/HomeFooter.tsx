import { useState } from 'react';
import { Link } from 'react-router-dom';

import { useNotice } from '@/components/layout/NoticeProvider';
import { Icon } from '@/components/ui/Icon';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/routes/paths';

import { HOME_POLICIES, SUPPORT_COPY } from './homeCopy';
import { HomeLogo } from './HomeLogo';

const pageUrl = () => window.location.href.split('#')[0];

export function HomeFooter() {
  const notify = useNotice();
  const { user, isAuthenticated } = useAuth();
  const [shareStatus, setShareStatus] = useState('');

  const landlordTarget =
    isAuthenticated && user?.role === 'landlord' ? ROUTES.LANDLORD_DASHBOARD : ROUTES.LOGIN;

  const share = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl());
      setShareStatus('Đã sao chép liên kết.');
    } catch {
      setShareStatus('Không thể sao chép. Hãy sao chép địa chỉ trang từ trình duyệt.');
    }
  };

  return (
    <footer className="border-t border-line-strong/60 bg-white">
      <div className="shell pt-12 pb-24 lg:pt-14 lg:pb-24">
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-12 lg:gap-10">
          <div className="col-span-2 lg:col-span-4">
            <HomeLogo footer />
            <p className="mt-4 max-w-[340px] text-sm leading-[22.75px] text-muted">
              Nền tảng tìm kiếm phòng trọ, căn hộ mini và kết nối bạn cùng phòng an toàn, tiện nghi
              hàng đầu tại Việt Nam.
            </p>
            <div className="mt-4">
              <p className="text-[11px] font-bold tracking-[.6px] text-soft uppercase">
                HOTLINE HỖ TRỢ 24/7
              </p>
              <a
                href="tel:19008899"
                className="mt-1 inline-block text-lg font-bold text-brand hover:underline"
              >
                1900 8899 (1.000đ/phút)
              </a>
            </div>
            <div className="mt-3 flex items-center gap-1">
              <a
                aria-label="Chia sẻ RentMate qua Facebook"
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl())}`}
                target="_blank"
                rel="noopener noreferrer"
                className="grid size-10 place-items-center rounded-full hover:bg-chip"
              >
                <Icon file="07f10.svg" />
              </a>
              <button
                type="button"
                aria-label="Liên hệ qua tin nhắn"
                onClick={() => notify(...SUPPORT_COPY)}
                className="grid size-10 place-items-center rounded-full hover:bg-chip"
              >
                <Icon file="5cd22.svg" />
              </button>
              <button
                type="button"
                aria-label="Sao chép liên kết chia sẻ"
                onClick={share}
                className="grid size-10 place-items-center rounded-full hover:bg-chip"
              >
                <Icon file="d3a57.svg" />
              </button>
              {shareStatus && (
                <span role="status" className="text-xs text-muted">
                  {shareStatus}
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <h2 className="footer-title uppercase">Khám phá dịch vụ</h2>
            <ul className="footer-links">
              <li>
                <Link to={ROUTES.ROOMS}>Tìm phòng</Link>
              </li>
              <li>
                <Link to={isAuthenticated ? ROUTES.ROOMMATES : `${ROUTES.ROOMS}#o-ghep`}>
                  Ghép người ở ghép
                </Link>
              </li>
              <li>
                <Link to={landlordTarget}>Dành cho chủ trọ</Link>
              </li>
              <li>
                <Link to={`${ROUTES.ROOMS}#khu-tro`}>Khu trọ sinh viên</Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="footer-title uppercase">Pháp lý &amp; Quy định</h2>
            <ul className="footer-links">
              {Object.entries(HOME_POLICIES)
                .slice(0, 4)
                .map(([title, text]) => (
                  <li key={title}>
                    <button type="button" onClick={() => notify(title, text)}>
                      {title}
                    </button>
                  </li>
                ))}
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-3">
            <h2 className="footer-title uppercase">Hỗ trợ khách hàng</h2>
            <ul className="footer-links">
              <li>
                <button type="button" onClick={() => notify(...SUPPORT_COPY)}>
                  <Icon file="e0dfe.svg" />
                  Liên hệ trung tâm hỗ trợ
                </button>
              </li>
              <li>
                <a href="tel:19006868" className="!text-xs !font-medium !text-ink">
                  <Icon file="b5ec0.svg" />
                  <span>
                    Hotline: <strong className="font-bold text-brand">1900 6868</strong> (8h - 21h)
                  </span>
                </a>
              </li>
              <li>
                <a href="mailto:support@rentmate.vn" className="!text-xs !font-medium !text-ink">
                  <Icon file="c3239.svg" />
                  support@rentmate.vn
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-4 border-t border-line-strong/60 pt-5 text-xs text-soft lg:mt-12">
          <p>© 2025 RentMate Vietnam. Toàn bộ quyền được bảo lưu.</p>
          <div className="flex flex-wrap items-center gap-x-4">
            <span className="inline-flex items-center gap-1">
              <Icon file="1b58f.svg" />
              Việt Nam (VN) • Tiếng Việt
            </span>
            <button
              type="button"
              className="min-h-11 hover:underline"
              onClick={() => notify('Điều khoản sử dụng', HOME_POLICIES['Điều khoản sử dụng'])}
            >
              Điều khoản sử dụng
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
