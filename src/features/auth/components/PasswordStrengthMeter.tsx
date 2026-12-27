import React, { useMemo } from 'react';

import {
  hasMinPasswordLength,
  hasPasswordLowercase,
  hasPasswordNumber,
  hasPasswordSpecialChar,
  hasPasswordUppercase,
  hasValidMaxPasswordLength,
} from '@/utils';

import { CheckCircle2Icon, CircleIcon } from '@/components/ui/icons';

import type { PasswordStrengthMeterProps } from '../types';

const STRENGTH_CONFIG = [
  { label: 'Chưa nhập', textClass: 'text-text-muted', barClass: 'bg-surface-accent' },
  { label: 'Yếu', textClass: 'text-danger', barClass: 'bg-danger' },
  { label: 'Trung bình', textClass: 'text-warning', barClass: 'bg-warning' },
  { label: 'Khá', textClass: 'text-brand-400', barClass: 'bg-brand-400' },
  { label: 'Mạnh', textClass: 'text-secondary-500', barClass: 'bg-secondary-500' },
] as const;

export function usePasswordStrength(
  password: string,
  hasMinLength: boolean,
  hasNumberOrSpecial: boolean
) {
  return useMemo(() => {
    if (!password) return STRENGTH_CONFIG[0];
    const hasMax = hasValidMaxPasswordLength(password);
    const hasLower = hasPasswordLowercase(password);
    const hasUpper = hasPasswordUppercase(password);
    const hasNum = hasPasswordNumber(password);
    const hasSpec = hasPasswordSpecialChar(password);
    if (!hasMax) return STRENGTH_CONFIG[1];

    let score = 0;
    if (hasMinLength && hasMinPasswordLength(password)) score += 1;
    if (hasLower && hasUpper) score += 1;
    if (hasNum) score += 1;
    if (hasSpec && hasNumberOrSpecial) score += 1;

    const clampedScore = Math.max(1, Math.min(4, score));
    return STRENGTH_CONFIG[clampedScore];
  }, [password, hasMinLength, hasNumberOrSpecial]);
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
  hasMinLength,
  hasNumberOrSpecial,
}) => {
  const strength = usePasswordStrength(password, hasMinLength, hasNumberOrSpecial);
  const strengthLevel = STRENGTH_CONFIG.indexOf(strength);

  const criteria = [
    { met: hasMinLength && hasValidMaxPasswordLength(password), label: '8–72 ký tự (không dấu)' },
    { met: hasPasswordLowercase(password), label: 'Có ít nhất 1 chữ thường (a-z)' },
    { met: hasPasswordUppercase(password), label: 'Có ít nhất 1 chữ hoa (A-Z)' },
    { met: hasPasswordNumber(password), label: 'Có ít nhất 1 chữ số (0-9)' },
    { met: hasPasswordSpecialChar(password), label: 'Có ít nhất 1 ký tự đặc biệt' },
  ];

  return (
    <>
      <div className="grid grid-cols-4 gap-1.5 mt-2.5" aria-hidden="true">
        {[1, 2, 3, 4].map((segment) => (
          <div
            key={segment}
            className={`h-1 rounded-pill transition-colors duration-200 ${
              strengthLevel >= segment ? strength.barClass : 'bg-surface-accent'
            }`}
          />
        ))}
      </div>

      <div className="mt-3 p-3.5 rounded-sm bg-brand-50/70 border border-brand-100/80 flex flex-col gap-2 text-xs select-none">
        {criteria.map((item) => (
          <div
            key={item.label}
            className={`flex items-center gap-2 transition-colors duration-200 ${
              item.met ? 'text-secondary-500 font-medium' : 'text-text-muted'
            }`}
          >
            {item.met ? (
              <CheckCircle2Icon className="w-3.5 h-3.5 text-secondary-500 shrink-0" />
            ) : (
              <CircleIcon className="w-3.5 h-3.5 text-text-disabled shrink-0" />
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </>
  );
};

export default PasswordStrengthMeter;
