import { createContext, useContext, useState } from 'react';
import { Link } from 'react-router-dom';

import { Dialog } from '@/components/ui/Dialog';
import { ROUTES } from '@/routes/paths';

import type {
  LandingDemoContextValue,
  LandingDemoProviderProps,
  LandingView,
} from '../types';

export const LANDING_POLICIES = {
  'Quy chế hoạt động':
    'RentMate kết nối người tìm phòng, bạn ở ghép và chủ nhà với thông tin minh bạch, hợp đồng rõ ràng và đối soát định mức hàng tháng.',
  'Chính sách bảo mật':
    'Thông tin tài khoản, CCCD xác minh và dữ liệu hợp đồng được bảo vệ theo tiêu chuẩn bảo mật của nền tảng.',
  'Điều khoản sử dụng':
    'Người dùng cam kết cung cấp thông tin chính xác khi đăng tin, đặt lịch xem phòng hoặc gửi yêu cầu thuê trên RentMate.',
} as const;

const Ctx = createContext<LandingDemoContextValue | null>(null);

export function useLandingDemo() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLandingDemo phải nằm trong LandingDemoProvider');
  return v;
}

const field =
  'min-h-11 w-full rounded-lg border border-line-strong bg-white px-3 py-2 text-sm text-ink';
const btn =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-center text-sm font-medium sm:whitespace-nowrap';
const primary = `${btn} bg-brand text-white hover:bg-[#142197] sm:px-5`;
const DEMO_COPY = 'Tính năng xem thử nhanh trên trang giới thiệu.';

const TITLES: Record<string, string> = {
  invite: 'Lời mời trao đổi với Minh Hoàng',
  match: 'Thử ghép người ở ghép',
  landlord: 'Thử quản lý dành cho chủ trọ',
};

export function LandingDemoProvider({ children }: LandingDemoProviderProps) {
  const [view, setView] = useState<LandingView | null>(null);
  const [invite, setInvite] = useState('');
  const [water, setWater] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const [budget, setBudget] = useState(2500000);

  const open = (next: LandingView) => {
    setNotice('');
    setView(next);
  };
  const close = () => setView(null);

  return (
    <Ctx.Provider value={{ open, invite, water }}>
      {children}
      {view && (
        <Dialog
          variant="landing"
          onClose={close}
          title={view.kind === 'policy' ? view.title : TITLES[view.kind]}
        >
          {view.kind === 'policy' && (
            <p className="text-sm leading-relaxed text-muted">{LANDING_POLICIES[view.title]}</p>
          )}
          {view.kind === 'invite' && (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                const value = String(new FormData(e.currentTarget).get('message')).trim();
                if (!value) {
                  setNotice('Vui lòng nhập nội dung lời mời.');
                  return;
                }
                setInvite(value);
                setNotice('Đã lưu bản nháp lời mời.');
              }}
            >
              <p className="text-sm text-muted">
                {DEMO_COPY} Để kết nối trực tiếp với sinh viên đang tìm bạn ở ghép, hãy vào mục Ghép người ở ghép.
              </p>
              <label className="grid gap-1 text-sm font-medium">
                Nội dung lời mời
                <textarea
                  className={field}
                  name="message"
                  rows={4}
                  required
                  maxLength={500}
                  defaultValue={invite}
                  placeholder="Giới thiệu về bạn và thời gian muốn trao đổi"
                  onChange={() => setNotice('')}
                />
              </label>
              <div className="flex flex-wrap gap-3">
                <button type="submit" className={primary}>
                  Lưu bản nháp
                </button>
                <Link
                  to={ROUTES.ROOMMATES}
                  onClick={close}
                  className={`${btn} border border-line-strong bg-white text-brand hover:bg-wash`}
                >
                  Đi tới Ghép người ở ghép
                </Link>
              </div>
              {notice && (
                <p role="status" className="text-sm text-muted">
                  {notice}
                </p>
              )}
            </form>
          )}
          {view.kind === 'match' && (
            <div className="grid gap-4 text-sm">
              <p className="text-muted">
                So sánh ngân sách tiền phòng hàng tháng với hồ sơ mẫu của Minh Hoàng.
              </p>
              <label className="grid gap-1 font-medium">
                Ngân sách (₫/tháng)
                <input
                  className={field}
                  type="number"
                  min="0"
                  step={100000}
                  value={budget || ''}
                  onChange={(e) => setBudget(Math.max(0, Number(e.target.value)))}
                />
              </label>
              <p className="rounded-lg border border-line bg-wash p-3 text-muted" role="status">
                {!budget
                  ? 'Nhập ngân sách để so sánh.'
                  : budget >= 2000000
                    ? 'Ngân sách của bạn có thể đáp ứng mức dự kiến 2.000.000 – 2.500.000 ₫/tháng của Minh Hoàng.'
                    : 'Ngân sách thấp hơn mức dự kiến tối thiểu 2.000.000 ₫/tháng của Minh Hoàng.'}
              </p>
              <div className="flex flex-wrap gap-3">
                <button type="button" className={primary} onClick={() => open({ kind: 'invite' })}>
                  Soạn lời mời trao đổi
                </button>
                <Link
                  to={ROUTES.ROOMMATES}
                  onClick={close}
                  className={`${btn} border border-line-strong bg-white text-brand hover:bg-wash`}
                >
                  Mở danh sách ở ghép
                </Link>
              </div>
            </div>
          )}
          {view.kind === 'landlord' && (
            <form
              className="grid gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                setWater(Number(new FormData(e.currentTarget).get('water')));
                setNotice('Đã cập nhật chỉ số nước Phòng 201 trong bảng minh họa.');
              }}
            >
              <p className="text-sm text-muted">{DEMO_COPY}</p>
              <label className="grid gap-1 text-sm font-medium">
                Phòng 201 — Chỉ số nước (m³)
                <input
                  className={field}
                  name="water"
                  type="number"
                  min="0"
                  max="99999"
                  step="1"
                  required
                  defaultValue={water ?? 5}
                  onChange={() => setNotice('')}
                />
              </label>
              <div className="flex flex-wrap gap-3">
                <button type="submit" className={primary}>
                  Cập nhật chỉ số mẫu
                </button>
                <Link
                  to={ROUTES.LANDLORD_DASHBOARD}
                  onClick={close}
                  className={`${btn} border border-line-strong bg-white text-brand hover:bg-wash`}
                >
                  Mở Cổng Chủ trọ
                </Link>
              </div>
              {notice && (
                <p className="text-sm text-muted" role="status">
                  {notice}
                </p>
              )}
            </form>
          )}
        </Dialog>
      )}
    </Ctx.Provider>
  );
}
