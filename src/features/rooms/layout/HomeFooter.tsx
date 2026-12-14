import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../../components/ui/Icon';
import { useNotice } from '../../../components/layout/NoticeProvider';
import { HOME_POLICIES, OWNER_COPY, SUPPORT_COPY } from './homeCopy';
import { HomeLogo } from './HomeLogo';

const pageUrl = () => window.location.href.split('#')[0];

export function HomeFooter() {
  const notify = useNotice();
  const [shareStatus, setShareStatus] = useState('');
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
      <div className="shell pt-12 pb-8 lg:pt-[65px] lg:pb-12">
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 lg:grid-cols-12 lg:gap-12">
          <div className="col-span-2 lg:col-span-5">
            <HomeLogo footer />
            <p className="mt-4 max-w-[390px] text-sm leading-[22.75px] text-muted">Nền tảng tìm kiếm phòng trọ, căn hộ mini và kết nối bạn cùng phòng tin cậy tại Việt Nam. Minh bạch chi phí, hợp đồng điện tử an toàn và tiện lợi.</p>
            <div className="mt-4 flex items-center gap-1">
              <a aria-label="Chia sẻ RentMate qua Facebook" href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl())}`} target="_blank" rel="noreferrer" className="grid size-11 place-items-center rounded-full"><span className="social-icon"><Icon file="07f10.svg" /></span></a>
              <button type="button" aria-label="Liên hệ qua tin nhắn" onClick={() => notify(...SUPPORT_COPY)} className="grid size-11 place-items-center rounded-full"><span className="social-icon"><Icon file="5cd22.svg" /></span></button>
              <button type="button" aria-label="Sao chép liên kết chia sẻ" onClick={share} className="grid size-11 place-items-center rounded-full"><span className="social-icon"><Icon file="d3a57.svg" /></span></button>
              <span role="status" className="text-sm text-muted">{shareStatus}</span>
            </div>
          </div>
          <div className="lg:col-span-2">
            <h2 className="footer-title">Khám phá</h2>
            <ul className="footer-links">
              <li><Link to="/home#phong-tro">Tìm phòng</Link></li>
              <li><Link to="/home#o-ghep">Ghép người ở ghép</Link></li>
              <li><button type="button" onClick={() => notify(...OWNER_COPY)}>Dành cho chủ trọ</button></li>
              <li><Link to="/home#khu-tro">Khu trọ sinh viên</Link></li>
            </ul>
          </div>
          <div className="lg:col-span-2">
            <h2 className="footer-title">Chính sách &amp; Pháp lý</h2>
            <ul className="footer-links">
              {Object.entries(HOME_POLICIES).slice(0, 4).map(([title, text]) => <li key={title}><button type="button" onClick={() => notify(title, text)}>{title}</button></li>)}
            </ul>
          </div>
          <div className="col-span-2 lg:col-span-3">
            <h2 className="footer-title">Hỗ trợ khách hàng</h2>
            <ul className="footer-links">
              <li><button type="button" onClick={() => notify(...SUPPORT_COPY)}><Icon file="e0dfe.svg" />Liên hệ trung tâm hỗ trợ</button></li>
              <li><a href="tel:19006868" className="!text-xs !font-medium !text-ink"><Icon file="b5ec0.svg" /><span>Hotline: <strong className="font-bold text-brand">1900 6868</strong> (8h - 21h)</span></a></li>
              <li><a href="mailto:support@rentmate.vn" className="!text-xs !font-medium !text-ink"><Icon file="c3239.svg" />support@rentmate.vn</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-4 border-t border-line-strong/60 pt-5 text-xs text-soft lg:mt-12">
          <p>© 2025 RentMate Inc. Tất cả quyền được bảo lưu.</p>
          <div className="flex flex-wrap items-center gap-x-4">
            <span className="inline-flex items-center gap-1"><Icon file="1b58f.svg" />Việt Nam (VN) • Tiếng Việt</span>
            <button type="button" className="min-h-11 hover:underline" onClick={() => notify('Điều khoản sử dụng', HOME_POLICIES['Điều khoản sử dụng'])}>Điều khoản sử dụng</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
