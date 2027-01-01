import { Link } from 'react-router-dom';
import { ArrowLeft, FileText } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import type { LegalSection } from '../types';

const TERMS_SECTIONS: readonly LegalSection[] = [
  {
    id: 'platform-role',
    title: '1. Vai trò của nền tảng RentMate',
    paragraphs: [
      'RentMate là nền tảng hỗ trợ kết nối người thuê trọ và chủ trọ, đồng thời cung cấp công cụ đặt lịch xem phòng, quản lý hợp đồng, hóa đơn và trao đổi thông tin.',
      'RentMate không trực tiếp sở hữu bất động sản, không đứng ra làm bên cho thuê hay bên thuê trong bất kỳ giao dịch nhà ở nào.',
    ],
  },
  {
    id: 'accurate-information',
    title: '2. Trách nhiệm cung cấp thông tin chính xác',
    paragraphs: [
      'Người dùng có trách nhiệm cung cấp thông tin trung thực, đầy đủ và cập nhật khi sử dụng nền tảng:',
    ],
    bullets: [
      'Thông tin cá nhân và giấy tờ tùy thân dùng để lập hợp đồng thuê và hỗ trợ khai báo tạm trú theo mẫu CT01.',
      'Thông tin phòng trọ, giá thuê, chi phí điện nước và giấy tờ chứng minh quyền sở hữu hoặc quyền cho thuê do chủ trọ cung cấp.',
      'Khi phát hiện thông tin sai lệch hoặc thay đổi, các bên cần chủ động cập nhật hoặc thông báo sớm cho bên còn lại và bộ phận hỗ trợ.',
    ],
  },
  {
    id: 'account-rules',
    title: '3. Quy định tài khoản và hành vi nghiêm cấm',
    paragraphs: [
      'Mỗi người dùng tự chịu trách nhiệm bảo mật mật khẩu và mọi hoạt động phát sinh từ tài khoản của mình. Không chia sẻ tài khoản cho người khác sử dụng.',
      'Các hành vi sau bị nghiêm cấm trên RentMate:',
    ],
    bullets: [
      'Giả mạo thẻ CCCD/CMND, giấy tờ sở hữu nhà hoặc mạo danh cá nhân, tổ chức khác.',
      'Đăng tin phòng trọ sai sự thật, sử dụng hình ảnh không đúng thực tế nhằm lừa đảo tiền cọc.',
      'Quấy rối, đe dọa, gửi nội dung trái pháp luật hoặc thu thập trái phép thông tin cá nhân của người dùng khác.',
      'Cố tình can thiệp, khai thác lỗi kỹ thuật hoặc làm gián đoạn hoạt động của hệ thống.',
    ],
  },
  {
    id: 'payments-disputes',
    title: '4. Thanh toán, tiền cọc và giải quyết tranh chấp',
    paragraphs: [
      'Trước khi đặt cọc hoặc thanh toán tiền phòng, người thuê cần kiểm tra kỹ thông tin phòng, điều khoản hợp đồng, các khoản phí phát sinh và giữ lại chứng từ chuyển khoản.',
      'Khi xảy ra tranh chấp về tiền cọc, chi phí hoặc chất lượng phòng ở, chủ trọ và người thuê nên ưu tiên trao đổi rõ ràng qua hệ thống tin nhắn của nền tảng. Nếu chưa đạt thỏa thuận, người dùng có thể gửi khiếu nại kèm chứng từ để RentMate hỗ trợ xác minh thông tin.',
    ],
  },
  {
    id: 'suspension',
    title: '5. Quyền tạm khóa tài khoản và gỡ tin đăng',
    paragraphs: [
      'RentMate có quyền tạm khóa tài khoản, tạm dừng xử lý hồ sơ xác minh hoặc gỡ bỏ tin đăng khi phát hiện dấu hiệu giả mạo giấy tờ, gian lận thanh toán hoặc vi phạm điều khoản sử dụng này.',
      'Người dùng bị tạm khóa có thể liên hệ bộ phận hỗ trợ để được thông báo lý do và hướng dẫn giải trình.',
    ],
  },
  {
    id: 'contact',
    title: '6. Thông tin liên hệ hỗ trợ',
    paragraphs: [
      'Nếu có câu hỏi về điều khoản sử dụng hoặc cần hỗ trợ xử lý sự cố, vui lòng liên hệ RentMate qua các kênh sau:',
    ],
    bullets: [
      'Email: support@rentmate.vn',
      'Hotline: 1900 6868 (8h – 21h hằng ngày)',
      'Mục Gửi khiếu nại & hỗ trợ sau khi đăng nhập tài khoản.',
    ],
  },
];

export function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl space-y-6 py-4 sm:py-8">
      <div className="space-y-3">
        <Link
          to={ROUTES.HOME}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Quay lại trang chủ
        </Link>

        <header className="rounded-xl border border-border-subtle bg-surface-card p-6 sm:p-8 shadow-soft-xs">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                Thông tin pháp lý
              </p>
              <h1 className="font-heading text-2xl font-bold text-text-primary sm:text-3xl">
                Điều khoản sử dụng
              </h1>
              <p className="text-sm text-text-muted">
                Áp dụng cho người thuê và chủ trọ khi đăng ký, tìm phòng và quản lý giao dịch trên
                RentMate. Cập nhật lần cuối: năm 2026.
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </header>
      </div>

      <div className="space-y-4">
        {TERMS_SECTIONS.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="rounded-xl border border-border-subtle bg-surface-card p-5 sm:p-6 shadow-soft-xs"
          >
            <h2 className="font-heading text-lg font-semibold text-text-primary">
              {section.title}
            </h2>
            {section.paragraphs && (
              <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-text-secondary">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            )}
            {section.bullets && (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-text-secondary">
                {section.bullets.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      <footer className="flex flex-col items-start justify-between gap-3 rounded-xl border border-border-subtle bg-white p-5 sm:flex-row sm:items-center">
        <p className="text-sm text-text-secondary">
          Xem thêm cách chúng tôi thu thập và bảo vệ dữ liệu cá nhân của bạn.
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
          <Link to={ROUTES.PRIVACY} className="text-brand-600 hover:underline">
            Chính sách bảo mật
          </Link>
          <a href="mailto:support@rentmate.vn" className="text-text-secondary hover:text-brand-600 hover:underline">
            support@rentmate.vn
          </a>
        </div>
      </footer>
    </article>
  );
}

export default TermsPage;
