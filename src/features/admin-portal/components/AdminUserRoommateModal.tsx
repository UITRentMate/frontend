import { CheckCircle2, GraduationCap, MapPin, Wallet } from 'lucide-react';

import { Button, Modal } from '@/components/ui';

import type { AdminUserRoommateModalProps } from '../types';

export function AdminUserRoommateModal({
  isOpen,
  user,
  onClose,
}: AdminUserRoommateModalProps) {
  const profile = user.tenantProfile;
  if (!profile) {
    return null;
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Hồ sơ ở ghép — ${user.fullName}`}
      description="Thông tin sinh viên và tiêu chí tìm bạn ở ghép (chế độ chỉ đọc)."
      size="md"
    >
      <div className="flex flex-col gap-4 text-xs">
        <div className="rounded-xl border border-border-subtle bg-canvas/60 p-4">
          <div className="flex items-center gap-2 font-bold text-text-primary">
            <GraduationCap className="h-4 w-4 text-brand-500" />
            <span>{profile.university}</span>
          </div>
          <p className="mt-1 text-text-secondary">Chuyên ngành: {profile.faculty}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="rounded-full border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
              {profile.roommateStatus}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                profile.residenceDeclared
                  ? 'border-success-border bg-success-soft text-secondary-700'
                  : 'border-border-subtle bg-white text-text-muted'
              }`}
            >
              <CheckCircle2 className="h-3 w-3" />
              {profile.residenceDeclared ? 'Đã khai báo tạm trú' : 'Chưa khai báo tạm trú'}
            </span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border-subtle bg-white p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-text-muted">
              <Wallet className="h-3.5 w-3.5 text-brand-500" />
              Ngân sách mong muốn
            </p>
            <p className="mt-1 font-bold text-text-primary">{profile.budgetLabel}</p>
          </div>
          <div className="rounded-xl border border-border-subtle bg-white p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold text-text-muted">
              <MapPin className="h-3.5 w-3.5 text-brand-500" />
              Khu vực ưu tiên
            </p>
            <p className="mt-1 font-bold text-text-primary">{profile.preferredArea}</p>
          </div>
        </div>

        <div>
          <p className="mb-2 font-bold text-text-primary">Tiêu chí lối sống</p>
          {profile.roommatePreferences.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.roommatePreferences.map((pref) => (
                <span
                  key={pref}
                  className="rounded-full border border-border-subtle bg-slate-50 px-3 py-1 text-[11px] font-medium text-text-secondary"
                >
                  {pref}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-text-muted">Chưa cập nhật tiêu chí tìm bạn ở ghép.</p>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </Modal>
  );
}
