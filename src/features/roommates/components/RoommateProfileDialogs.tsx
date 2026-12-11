import { useState } from 'react';

import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

import { ROOMMATE_LIFESTYLE_OPTIONS } from '../constants';
import type { RoommateCandidate, RoommateFilterValues, RoommateMyProfile } from '../types';
import { formatRoommateBudgetMillion } from '../utils/validation';
import { RoommateFilterFields } from './RoommatesFilterPanel';

interface CandidateProfileDialogProps {
  candidate: RoommateCandidate;
  onClose: () => void;
}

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
      <dl className="grid grid-cols-2 gap-4">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="font-semibold text-text-primary">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div className="col-span-2">
          <dt className="font-semibold text-text-primary">Lối sống</dt>
          <dd>{lifestyles.length ? lifestyles.join(', ') : 'Chưa cập nhật'}</dd>
        </div>
      </dl>
    </Modal>
  );
}

interface MyRoommateProfileDialogProps {
  profile: RoommateMyProfile;
  onClose: () => void;
  onSave?: (filters: RoommateFilterValues, isMatchingEnabled: boolean) => void;
}

export function MyRoommateProfileDialog({ profile, onClose, onSave }: MyRoommateProfileDialogProps) {
  const [filters, setFilters] = useState(profile.defaultFilters);
  const [isMatchingEnabled, setIsMatchingEnabled] = useState(
    profile.hasProfile ? profile.isMatchingEnabled : Boolean(onSave)
  );
  const title = profile.hasProfile || !onSave
    ? 'Hồ sơ ghép trọ của tôi'
    : 'Tạo hồ sơ ghép trọ';

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={title}
      description={onSave ? 'Hồ sơ mock được lưu trong phiên hiện tại.' : undefined}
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
        <label className="flex items-center gap-2 font-medium text-text-primary">
          <input
            type="checkbox"
            className="accent-brand-500"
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
