import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

import { ROUTES } from '@/routes/paths';

import type { LegalSection } from '../types';

const PRIVACY_SECTIONS: readonly LegalSection[] = [
  {
    id: 'overview',
    title: '1. Nguyên tắc bảo vệ dữ liệu cá nhân',
    paragraphs: [
      'RentMate cam kết thu thập, lưu trữ và xử lý thông tin cá nhân minh bạch, đúng mục đích theo tinh thần Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân.',
      'Chúng tôi chỉ yêu cầu những thông tin thực sự cần thiết để hỗ trợ bạn tìm phòng, xác minh chủ trọ, lập hợp đồng và bảo vệ quyền lợi khi có tranh chấp.',
    ],
  },
  {
    id: 'collected-data',
    title: '2. Dữ liệu chúng tôi thu thập',
    bullets: [
      'Thông tin liên hệ cơ bản: họ tên, số điện thoại, email, ngày sinh và địa chỉ.',
      'Thông tin định danh và giấy tờ nhạy cảm: số CCCD/CMND; ảnh mặt trước/mặt sau CCCD và giấy tờ sở hữu hoặc ủy quyền cho thuê khi bạn gửi hồ sơ xác minh chủ trọ.',
      'Dữ liệu giao dịch và hỗ trợ: nội dung hợp đồng thuê, lịch sử hóa đơn, chứng từ thanh toán và thông tin trao đổi khi báo sự cố hoặc gửi khiếu nại.',
    ],
  },
  {
    id: 'purposes',
    title: '3. Mục đích sử dụng dữ liệu',
    bullets: [
      'Xác minh danh tính và quyền sở hữu/cho thuê phòng của chủ trọ trước khi cho phép đăng tin.',
      'Lập, xác nhận và lưu trữ hợp đồng thuê điện tử giữa chủ trọ và người thuê.',
      'Hỗ trợ hoàn thiện thông tin khai báo tạm trú theo mẫu CT01.',
      'Đối soát tiền cọc, hóa đơn thanh toán và xác minh khi có khiếu nại hoặc tranh chấp.',
    ],
  },
  {
    id: 'protection-measures',
    title: '4. Biện pháp bảo vệ thông tin',
    paragraphs: [
      'RentMate áp dụng nhiều lớp bảo vệ kỹ thuật nhằm giảm thiểu rủi ro lộ lọt thông tin nhạy cảm:',
    ],
    bullets: [
      'Ảnh CCCD và giấy tờ sở hữu được lưu trữ riêng tư, chỉ mở xem qua đường dẫn có chữ ký với thời hạn ngắn hạn cho người có thẩm quyền.',
      'Hình ảnh tải lên được loại bỏ thông tin ẩn đi kèm (metadata EXIF/GPS) trong quá trình xử lý.',
      'Số CCCD được mã hóa trong cơ sở dữ liệu và mặc định che bớt trên bảng quản lý cư dân; người dùng có quyền cần chủ động thao tác khi muốn xem đầy đủ.',
      'Không lưu mã đăng nhập (token) hoặc số CCCD vào bộ nhớ lâu dài của trình duyệt.',
    ],
  },
  {
    id: 'sharing-and-rights',
    title: '5. Chia sẻ dữ liệu và quyền của bạn',
    bullets: [
      'RentMate không bán, cho thuê hoặc trao đổi dữ liệu cá nhân của bạn cho bên thứ ba vì mục đích quảng cáo.',
      'Thông tin chỉ được chia sẻ trong phạm vi cần thiết giữa các bên trong cùng hợp đồng thuê, quản trị viên xét duyệt hồ sơ, hoặc theo yêu cầu hợp pháp của cơ quan nhà nước có thẩm quyền.',
      'Bạn có quyền xem lại thông tin cá nhân, yêu cầu chỉnh sửa hoặc yêu cầu xóa dữ liệu khi không còn nghĩa vụ hợp đồng liên quan.',
      'Đối với các thông tin định danh đã được khóa để đảm bảo tính xác thực của hợp đồng hoặc hồ sơ đã duyệt, vui lòng liên hệ quản trị viên để được kiểm tra và hỗ trợ cập nhật.',
    ],
  },
  {
    id: 'privacy-contact',
    title: '6. Liên hệ về quyền riêng tư',
    paragraphs: [
      'Nếu bạn cần yêu cầu chỉnh sửa, xóa dữ liệu hoặc phản ánh vấn đề bảo mật thông tin cá nhân, vui lòng liên hệ:',
    ],
    bullets: [
      'Email: support@rentmate.vn',
      'Hotline: 1900 6868 (8h – 21h hằng ngày)',
      'Hoặc gửi yêu cầu qua mục Gửi khiếu nại & hỗ trợ trong tài khoản RentMate.',
    ],
  },
];

export function PrivacyPolicyPage() {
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
                Nghị định 13/2023/NĐ-CP
              </p>
              <h1 className="font-heading text-2xl font-bold text-text-primary sm:text-3xl">
                Chính sách bảo mật dữ liệu cá nhân
              </h1>
              <p className="text-sm text-text-muted">
                Giải thích rõ loại dữ liệu RentMate thu thập, mục đích sử dụng, cách bảo vệ và
                quyền của bạn đối với thông tin cá nhân. Cập nhật lần cuối: năm 2026.
              </p>
            </div>
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        </header>
      </div>

      <div className="space-y-4">
        {PRIVACY_SECTIONS.map((section) => (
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
          Xem thêm quy định sử dụng tài khoản và trách nhiệm của các bên.
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
          <Link to={ROUTES.TERMS} className="text-brand-600 hover:underline">
            Điều khoản sử dụng
          </Link>
          <a href="mailto:support@rentmate.vn" className="text-text-secondary hover:text-brand-600 hover:underline">
            support@rentmate.vn
          </a>
        </div>
      </footer>
    </article>
  );
}

export default PrivacyPolicyPage;
