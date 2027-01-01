import React from 'react';
import { Link } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-white border-t border-border-subtle mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-sm bg-brand-500 flex items-center justify-center text-white font-bold text-sm">
                R
              </div>
              <span className="text-lg font-heading font-bold text-brand-500">RentMate</span>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              Nền tảng tìm kiếm, thuê và quản lý phòng trọ, KTX an toàn, tiết kiệm dành riêng cho cộng đồng sinh viên.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-text-primary mb-3">
              Khám phá
            </h4>
            <ul className="space-y-2 text-xs text-text-muted">
              <li>
                <Link to={ROUTES.ROOMS} className="hover:text-brand-500 transition-colors">
                  Phòng trọ gần trường
                </Link>
              </li>
              <li>
                <Link to={ROUTES.ROOMS} className="hover:text-brand-500 transition-colors">
                  Ký túc xá sinh viên
                </Link>
              </li>
              <li>
                <Link to={ROUTES.ROOMMATES} className="hover:text-brand-500 transition-colors">
                  Tìm bạn ở ghép
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-text-primary mb-3">
              Hỗ trợ sinh viên
            </h4>
            <ul className="space-y-2 text-xs text-text-muted">
              <li>
                <a href="tel:19006868" className="hover:text-brand-500 transition-colors">
                  Hotline: 1900 6868 (8h – 21h)
                </a>
              </li>
              <li>
                <a href="mailto:support@rentmate.vn" className="hover:text-brand-500 transition-colors">
                  support@rentmate.vn
                </a>
              </li>
              <li>
                <Link to={ROUTES.COMPLAINTS} className="hover:text-brand-500 transition-colors">
                  Gửi khiếu nại &amp; hỗ trợ
                </Link>
              </li>
            </ul>
          </div>

          {/* Project Info */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-text-primary mb-3">
              Đồ án môn học
            </h4>
            <p className="text-xs text-text-muted leading-relaxed mb-2">
              SE100 — Nhóm 15
            </p>
            <p className="text-xs text-text-muted leading-relaxed">
              Trường ĐH Công nghệ Thông tin (UIT) — ĐHQG-HCM
            </p>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="pt-6 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>© 2026 RentMate. Phát triển vì cộng đồng sinh viên UIT & ĐHQG-HCM.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to={ROUTES.ROOMS} className="hover:underline">
              Tìm phòng
            </Link>
            <Link to={ROUTES.TERMS} className="hover:underline">
              Điều khoản
            </Link>
            <Link to={ROUTES.PRIVACY} className="hover:underline">
              Bảo mật
            </Link>
            <a href="mailto:support@rentmate.vn" className="hover:underline">
              Liên hệ
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
