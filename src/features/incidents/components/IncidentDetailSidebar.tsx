import { Building2, MessageSquare, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

import { UserAvatar } from '@/components/ui/UserAvatar';

import { formatRepairDate } from '../utils/incidentDetail';
import type { IncidentTicketProps } from '../types';

const card = 'space-y-3 rounded-lg border border-brand-100 bg-surface-card p-5';
const heading = 'flex items-center gap-2 border-b border-brand-100 pb-2.5 text-sm font-bold';

export const IncidentDetailSidebar = ({ ticket }: IncidentTicketProps) => {
  const deadline = formatRepairDate(ticket.autoCloseAt);
  const roomName = ticket.room ? `Phòng ${ticket.room.roomCode}` : 'Khu vực chung';

  return (
    <aside aria-label="Thông tin liên quan" className="flex min-w-0 flex-col gap-4">
      <section className={card}>
        <h2 className={heading}>Chủ trọ phụ trách</h2>
        <div className="flex items-center gap-3">
          <UserAvatar name={ticket.landlordName || ticket.property.name} sizeClassName="size-10 text-sm" />
          <div className="min-w-0 text-sm">
            <p className="font-bold wrap-break-word">{ticket.landlordName || 'Chủ trọ quản lý'}</p>
            <p className="text-xs text-text-muted wrap-break-word">{ticket.property.name}</p>
          </div>
        </div>
        <Link to={ROUTES.MESSAGES} className="flex min-h-10 items-center justify-center gap-2 rounded-sm border border-brand-200 bg-brand-50 px-2 text-center text-xs font-semibold text-brand-600 transition-colors hover:bg-brand-100 focus-visible:outline-2 focus-visible:outline-brand-500">
          <MessageSquare className="size-4 shrink-0" aria-hidden="true" /> Mở tin nhắn để trao đổi với chủ trọ
        </Link>
      </section>

      <section className={card}>
        <h2 className={`${heading} justify-between`}>Ngữ cảnh phòng thuê <Building2 className="size-4 text-text-muted" aria-hidden="true" /></h2>
        <dl className="space-y-2 text-sm">
          <div>
            <dt className="text-xs text-text-muted">Vị trí sự cố</dt>
            <dd className="font-bold text-brand-600">{roomName}</dd>
          </div>
          {ticket.contract && (
            <div>
              <dt className="text-xs text-text-muted">Mã hợp đồng thuê</dt>
              <dd><Link className="font-semibold hover:underline" to={ROUTES.CONTRACT_DETAIL_BY_ID.replace(':id', encodeURIComponent(ticket.contract.id))}>{ticket.contract.code}</Link></dd>
            </div>
          )}
        </dl>
      </section>

      <section className={card}>
        <h2 className={heading}><ShieldCheck className="size-4 text-brand-500" aria-hidden="true" /> Quy định &amp; Quyền lợi</h2>
        <ul className="space-y-3 text-xs leading-relaxed">
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 rounded-pill bg-brand-50 px-1.5 py-0.5 font-semibold tabular-nums text-brand-600" aria-hidden="true">72h</span>
            <div>
              <p className="font-bold">Quy tắc tiếp nhận 72 giờ</p>
              <p className="text-text-secondary">Người thuê có thể gửi khiếu nại nếu sự cố vẫn ở trạng thái Mới sau 72 giờ.</p>
              {ticket.canEscalateToComplaint && <Link to={ROUTES.COMPLAINTS} className="font-semibold text-brand-600 underline">Mở trang khiếu nại</Link>}
            </div>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="mt-0.5 rounded-pill bg-warning-border px-1.5 py-0.5 font-semibold tabular-nums text-warning-text" aria-hidden="true">5d</span>
            <div>
              <p className="font-bold">Quy tắc nghiệm thu 5 ngày</p>
              <p className="text-text-secondary">
                Phiếu tự động đóng nếu không có phản hồi sau 5 ngày kể từ khi chủ trọ báo đã sửa xong.
                {deadline && ticket.status === 'AWAITING_CONFIRMATION' && <strong> Hạn nghiệm thu {deadline}.</strong>}
              </p>
            </div>
          </li>
        </ul>
        <p className="rounded-sm border border-brand-100 bg-canvas p-2.5 text-xs leading-relaxed text-text-secondary">
          Hãy kiểm tra kết quả sửa chữa trước khi đến hạn. Nếu sự cố vẫn còn, bạn có thể yêu cầu chủ trọ xử lý lại.
        </p>
      </section>
    </aside>
  );
};
