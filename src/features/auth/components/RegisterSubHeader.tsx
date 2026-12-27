import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '@/routes/paths';
import { ExternalLinkIcon } from '@/components/ui/icons';
import type { RegisterSubHeaderProps } from '../types';

export const RegisterSubHeader: React.FC<RegisterSubHeaderProps> = ({ className = '' }) => {
  return (
    <header className={`flex items-center justify-between select-none ${className}`}>
      {/* Cụm bên trái: Logo RentMate */}
      <Link to={ROUTES.HOME} className="flex items-center gap-2 group transition">
        <img
          src="/favicon.png"
          alt=""
          aria-hidden="true"
          className="size-8 shrink-0 rounded-lg border border-line-strong/70 bg-white object-cover transition-transform group-hover:scale-105"
        />
        <span className="font-heading font-bold text-lg text-[#091540] tracking-tight">
          Rent<span className="text-[#1B2CC1]">Mate</span>
        </span>
      </Link>

      {/* Cụm bên phải: Link Hỗ trợ kèm icon mở rộng */}
      <Link
        to={ROUTES.HOME}
        className="text-sm font-medium text-[#6E7DB4] hover:text-[#091540] transition flex items-center gap-1.5"
      >
        <span>Hỗ trợ</span>
        <ExternalLinkIcon className="w-3.5 h-3.5 text-[#6E7DB4]" />
      </Link>
    </header>
  );
};

export default RegisterSubHeader;
