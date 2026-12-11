import { useState } from 'react';

import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

import type { MyRoommateProfileDialogProps } from '../types';
import { RoommateFilterFields } from './RoommatesFilterPanel';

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
