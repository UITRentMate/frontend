import React from 'react';
import { CircleIcon, CheckCircle2Icon } from '@/components/ui/icons';
import type { PasswordCriteriaProps } from '../types';

export const PasswordCriteria: React.FC<PasswordCriteriaProps> = ({
  hasMinLength,
  hasLetterAndNumber,
  hasValidMaxBytes = true,
  hasLowercase,
  hasUppercase,
  hasNumber,
  hasSpecialChar,
  className = '',
}) => {
  const usesStrictCriteria =
    hasLowercase !== undefined &&
    hasUppercase !== undefined &&
    hasNumber !== undefined &&
    hasSpecialChar !== undefined;

  const items = usesStrictCriteria
    ? [
        { met: hasMinLength && hasValidMaxBytes, label: '8–72 ký tự (không dấu)' },
        { met: hasLowercase, label: 'Chữ thường (a-z)' },
        { met: hasUppercase, label: 'Chữ hoa (A-Z)' },
        { met: hasNumber, label: 'Chữ số (0-9)' },
        { met: hasSpecialChar, label: 'Ký tự đặc biệt' },
      ]
    : [
        { met: hasMinLength, label: 'Tối thiểu 8 ký tự' },
        { met: hasLetterAndNumber, label: 'Gồm chữ cái và số' },
      ];

  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-1 text-xs select-none ${className}`}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className={`flex items-center gap-1.5 transition-colors duration-200 ${
            item.met ? 'text-[#10B981] font-medium' : 'text-[#6E7DB4]'
          }`}
        >
          {item.met ? (
            <CheckCircle2Icon className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
          ) : (
            <CircleIcon className="w-3.5 h-3.5 text-[#9FA8CD] shrink-0" />
          )}
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
};

export default PasswordCriteria;
