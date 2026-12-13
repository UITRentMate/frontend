import { useEffect, useState } from 'react';

import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

import { ROOMMATE_LIFESTYLE_OPTIONS } from '../constants';
import type {
  CandidateProfileDialogProps,
  MyRoommateProfileDialogProps,
} from '../types';
import { formatRoommateBudgetMillion } from '../utils/validation';
import { RoommateFilterFields } from './RoommatesFilterPanel';

/**
 * Modal showing detailed compatibility information for a selected candidate.
 */
export function CandidateProfileDialog({ candidate, onClose }: CandidateProfileDialogProps) {
  const details = [
    ['Mã hồ sơ', candidate.code],
    ['Tuổi', candidate.age],
    ['Giới tính', candidate.gender === 'FEMALE' ? 'Nữ' : 'Nam'],
    ['Trường', candidate.university],
    ['Quê quán', candidate.hometown || 'Chưa cập nhật'],
    ['Khu vực', candidate.districtLabel],
    ['Ngân sách', formatRoommateBudgetMillion(candidate.monthlyBudgetMillion)],
    ['Độ phù hợp', `${candidate.matchScore}%`],
  ];
  const lifestyles = ROOMMATE_LIFESTYLE_OPTIONS
    .filter((option) => candidate.lifestyles.includes(option.value))
    .map((option) => option.label);

  return (
    <Modal isOpen onClose={onClose} title={candidate.displayName}>
      <dl className="grid grid-cols-2 gap-4 text-sm">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs font-semibold text-text-muted">{label}</dt>
            <dd className="mt-0.5 font-medium text-text-primary">{value}</dd>
          </div>
        ))}
        <div className="col-span-2">
          <dt className="text-xs font-semibold text-text-muted">Lối sống</dt>
          <dd className="mt-0.5 font-medium text-text-primary">
            {lifestyles.length ? lifestyles.join(', ') : 'Chưa cập nhật'}
          </dd>
        </div>
      </dl>
    </Modal>
  );
}

/**
 * Modal displaying or editing the current user's roommate finder profile preferences.
 */
export function MyRoommateProfileDialog({ profile, onClose, onSave }: MyRoommateProfileDialogProps) {
  const [filters, setFilters] = useState(profile.defaultFilters);
  const [isMatchingEnabled, setIsMatchingEnabled] = useState(
    profile.hasProfile ? profile.isMatchingEnabled : Boolean(onSave)
  );

  useEffect(() => {
    setFilters(profile.defaultFilters);
    setIsMatchingEnabled(profile.hasProfile ? profile.isMatchingEnabled : Boolean(onSave));
  }, [profile, onSave]);

  const title = profile.hasProfile || !onSave
    ? 'Hồ sơ ghép trọ của tôi'
    : 'Tạo hồ sơ ghép trọ';
  const description = onSave
    ? 'Hồ sơ mock được lưu trong phiên hiện tại.'
    : 'Chế độ chỉ xem: cập nhật hồ sơ sẽ khả dụng khi kết nối máy chủ.';

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={title}
      description={description}
      footer={(
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            {onSave ? 'Hủy' : 'Đóng'}
          </Button>
          {onSave && (
            <Button type="button" onClick={() => onSave(filters, isMatchingEnabled)}>
              Lưu hồ sơ
            </Button>
          )}
        </>
      )}
    >
      <div className="flex flex-col gap-5">
        <label className="flex items-center gap-2.5 font-medium text-text-primary cursor-pointer select-none">
          <input
            type="checkbox"
            className="w-4 h-4 rounded-xs accent-brand-500 cursor-pointer disabled:cursor-not-allowed"
            checked={isMatchingEnabled}
            disabled={!onSave}
            onChange={(event) => setIsMatchingEnabled(event.target.checked)}
          />
          Bật tìm bạn ở ghép
        </label>
        <RoommateFilterFields
          draftFilters={filters}
          disabled={!onSave}
          onGenderChange={(gender) => setFilters((prev) => ({ ...prev, gender }))}
          onBudgetChange={(maxBudget) => setFilters((prev) => ({ ...prev, maxBudget }))}
          onAreaChange={(area) => setFilters((prev) => ({ ...prev, area }))}
          onToggleLifestyle={(tag) => setFilters((prev) => ({
            ...prev,
            lifestyles: prev.lifestyles.includes(tag)
              ? prev.lifestyles.filter((value) => value !== tag)
              : [...prev.lifestyles, tag],
          }))}
        />
      </div>
    </Modal>
  );
}
