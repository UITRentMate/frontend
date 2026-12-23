import { CheckSquare } from 'lucide-react';

import { MAX_INTERNAL_NOTE_LENGTH } from '../constants';
import type { AdminKycChecklistCardProps } from '../types';

export function AdminKycChecklistCard({
  checklist,
  internalNote,
  readOnly,
  roomCount,
  address,
  onToggleItem,
  onChangeNote,
}: AdminKycChecklistCardProps) {
  const items: Array<{
    key: keyof AdminKycChecklistCardProps['checklist'];
    title: string;
    description: string;
  }> = [
    {
      key: 'idCardAuthentic',
      title: 'CCCD gốc nguyên bản, không cắt ghép',
      description: 'Đã kiểm tra 4 góc ảnh, chip điện tử và dải MRZ còn thời hạn.',
    },
    {
      key: 'identityMatchesAccount',
      title: 'Họ tên & Số CCCD khớp tài khoản đăng ký',
      description: 'Không có dấu hiệu mượn danh tính hoặc trùng lặp chủ hộ.',
    },
    {
      key: 'ownershipValid',
      title: 'Sổ hồng hoặc Giấy ủy quyền có hiệu lực',
      description: `Xác nhận quyền quản lý cụm ${roomCount} phòng tại ${address}.`,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Mandatory Checklist */}
      <section className="rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-sm">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 font-heading text-sm font-bold text-text-primary">
            <CheckSquare className="h-4 w-4 text-brand-500" />
            Checklist Thẩm định Bắt buộc
          </h3>
          <span className="text-[11px] font-medium text-text-muted">Bắt buộc khi duyệt</span>
        </div>

        <div className="mt-3 flex flex-col gap-2">
          {items.map((item) => {
            const checked = checklist[item.key];
            return (
              <label
                key={item.key}
                className={`flex items-start gap-3 rounded-xl border p-3 transition-colors ${
                  readOnly ? 'cursor-default opacity-80' : 'cursor-pointer'
                } ${
                  checked
                    ? 'border-brand-200 bg-brand-50/60'
                    : 'border-border-subtle bg-white hover:bg-canvas/50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={readOnly}
                  onChange={() => onToggleItem(item.key)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <div className="text-xs leading-relaxed">
                  <p className="font-bold text-text-primary">{item.title}</p>
                  <p className="mt-0.5 text-text-muted">{item.description}</p>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Internal Note */}
      <section className="rounded-2xl border border-border-subtle bg-white p-4 shadow-soft-sm">
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor="admin-kyc-internal-note"
            className="font-heading text-sm font-bold text-text-primary"
          >
            Ghi chú thẩm định nội bộ
          </label>
          <span className="text-[11px] text-text-muted">
            {internalNote.length}/{MAX_INTERNAL_NOTE_LENGTH}
          </span>
        </div>
        <textarea
          id="admin-kyc-internal-note"
          rows={3}
          maxLength={MAX_INTERNAL_NOTE_LENGTH}
          disabled={readOnly}
          value={internalNote}
          onChange={(event) => onChangeNote(event.target.value)}
          placeholder="Nhập ghi chú đối soát nếu có điểm nghi vấn hoặc lưu vết..."
          className="w-full rounded-xl border border-border-subtle bg-canvas/30 px-3.5 py-2.5 text-xs text-text-primary placeholder:text-text-disabled focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/15 disabled:opacity-70"
        />
      </section>
    </div>
  );
}
