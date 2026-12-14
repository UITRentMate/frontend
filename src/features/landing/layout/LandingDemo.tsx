import { createContext, useContext, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Dialog } from '../../../components/ui/Dialog';

export const LANDING_POLICIES = {
  'Quy chế hoạt động': 'RentMate giới thiệu cách tìm phòng, kết nối ở ghép và theo dõi thông tin thuê. Tin đăng, hồ sơ và hóa đơn trên trang này là dữ liệu minh họa.',
  'Chính sách bảo mật': 'Bản xem thử giữ lựa chọn và bản nháp trong phiên đang mở. Không gửi thông tin đã nhập đến máy chủ.',
  'Điều khoản sử dụng': 'Bản xem thử không tạo tài khoản, giao dịch hoặc hợp đồng. Hãy xác minh thông tin và thỏa thuận trực tiếp trước khi thuê phòng.',
} as const;

export type LandingView = { kind: 'login' | 'signup' | 'invite' | 'landlord' | 'match' } | { kind: 'policy'; title: keyof typeof LANDING_POLICIES };

interface DemoValue {
  open: (v: LandingView) => void;
  invite: string;
  water: number | null;
}

const Ctx = createContext<DemoValue | null>(null);
export function useLandingDemo() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLandingDemo phải nằm trong LandingDemoProvider');
  return v;
}

const field = 'min-h-11 w-full rounded border border-line-strong bg-white px-3 py-2 text-sm text-ink';
const btn = 'inline-flex min-h-11 items-center justify-center gap-2 rounded px-3 text-center text-sm font-medium sm:whitespace-nowrap';
const primary = `${btn} bg-brand text-white hover:bg-[#142197] sm:px-5`;
const outline = `${btn} border border-line-strong bg-white px-3 text-[13px] text-brand hover:bg-wash`;
const DEMO_COPY = 'Đây là bản xem thử. Thay đổi chỉ được giữ trong phiên này.';

const TITLES: Record<string, string> = {
  login: 'Đăng nhập', signup: 'Đăng ký tài khoản', invite: 'Lời mời trao đổi với Minh Hoàng', match: 'Thử ghép người ở ghép', landlord: 'Thử quản lý dành cho chủ trọ',
};

/** Các popup demo của Landing (theo Figma). Mọi thay đổi chỉ nằm trong phiên, không gửi đi đâu. */
export function LandingDemoProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<LandingView | null>(null);
  const [invite, setInvite] = useState('');
  const [water, setWater] = useState<number | null>(null);
  const [role, setRole] = useState('');
  const [notice, setNotice] = useState('');
  const [budget, setBudget] = useState(2500000);

  const open = (next: LandingView) => { setNotice(''); setView(next); };
  const close = () => setView(null);

  return (
    <Ctx.Provider value={{ open, invite, water }}>
      {children}
      {view && (
        <Dialog variant="landing" onClose={close} title={view.kind === 'policy' ? view.title : TITLES[view.kind]}>
          {view.kind === 'policy' && <p className="text-sm leading-relaxed text-muted">{LANDING_POLICIES[view.title]}</p>}
          {(view.kind === 'login' || view.kind === 'signup') && (
            <div className="grid gap-4 text-sm">
              <p className="text-muted">Bản xem thử không tạo tài khoản thật hoặc yêu cầu mật khẩu. Chọn vai trò để khám phá RentMate.</p>
              <label className="grid gap-1 font-medium">Vai trò
                <select className={field} value={role} onChange={(e) => setRole(e.target.value)}>
                  <option value="">Chọn vai trò</option>
                  <option value="phong-tro">Người tìm phòng</option>
                  <option value="o-ghep">Người tìm bạn ở ghép</option>
                  <option value="chu-tro">Chủ trọ</option>
                </select>
              </label>
              {role && <Link to={`/#${role}`} className={primary} onClick={close}>Khám phá với vai trò đã chọn</Link>}
              <button type="button" className={outline} onClick={() => open({ kind: view.kind === 'login' ? 'signup' : 'login' })}>
                {view.kind === 'login' ? 'Chuyển sang đăng ký' : 'Chuyển sang đăng nhập'}
              </button>
            </div>
          )}
          {view.kind === 'invite' && (
            <form className="grid gap-4" onSubmit={(e) => {
              e.preventDefault();
              const value = String(new FormData(e.currentTarget).get('message')).trim();
              if (!value) { setNotice('Vui lòng nhập nội dung lời mời.'); return; }
              setInvite(value);
              setNotice('Đã lưu bản nháp. Chưa gửi lời mời.');
            }}>
              <p className="text-sm text-muted">{DEMO_COPY} Không có tin nhắn nào được gửi đi.</p>
              <label className="grid gap-1 text-sm font-medium">Nội dung lời mời
                <textarea className={field} name="message" rows={4} required maxLength={500} defaultValue={invite} placeholder="Giới thiệu về bạn và thời gian muốn trao đổi" onChange={() => setNotice('')} />
              </label>
              <button className={primary}>Lưu bản nháp</button>
              <p role="status" className="text-sm text-muted">{notice}</p>
            </form>
          )}
          {view.kind === 'match' && (
            <div className="grid gap-4 text-sm">
              <p className="text-muted">So sánh ngân sách tiền phòng hàng tháng với hồ sơ mẫu của Minh Hoàng.</p>
              <label className="grid gap-1 font-medium">Ngân sách (₫/tháng)
                <input className={field} type="number" min="0" step={100000} value={budget || ''} onChange={(e) => setBudget(Math.max(0, Number(e.target.value)))} />
              </label>
              <p className="rounded border border-line bg-wash p-3 text-muted" role="status">
                {!budget ? 'Nhập ngân sách để so sánh.' : budget >= 2000000 ? 'Ngân sách của bạn có thể đáp ứng mức dự kiến 2.000.000 – 2.500.000 ₫/tháng của Minh Hoàng.' : 'Ngân sách thấp hơn mức dự kiến tối thiểu 2.000.000 ₫/tháng của Minh Hoàng.'}
              </p>
              <button type="button" className={primary} onClick={() => open({ kind: 'invite' })}>Soạn lời mời trao đổi</button>
            </div>
          )}
          {view.kind === 'landlord' && (
            <form className="grid gap-4" onSubmit={(e) => {
              e.preventDefault();
              setWater(Number(new FormData(e.currentTarget).get('water')));
              setNotice('Đã cập nhật chỉ số nước Phòng 201 trong bảng minh họa.');
            }}>
              <p className="text-sm text-muted">{DEMO_COPY}</p>
              <label className="grid gap-1 text-sm font-medium">Phòng 201 — Chỉ số nước (m³)
                <input className={field} name="water" type="number" min="0" max="99999" step="1" required defaultValue={water ?? 5} onChange={() => setNotice('')} />
              </label>
              <button className={primary}>Cập nhật chỉ số mẫu</button>
              <p className="text-sm text-muted" role="status">{notice}</p>
            </form>
          )}
        </Dialog>
      )}
    </Ctx.Provider>
  );
}
