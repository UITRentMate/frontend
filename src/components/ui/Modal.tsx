import React, { useId, useRef } from 'react';
import { useDialogA11y } from '@/hooks/useDialogA11y';
import { XIcon } from './icons';
import type { ModalProps } from '@/types';

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  ariaLabel,
  description,
  children,
  footer,
  size = 'md',
  showCloseButton = true,
  className = '',
  bodyClassName = '',
}) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useDialogA11y(isOpen, onClose, dialogRef);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
    '2xl': 'max-w-[850px]',
    '3xl': 'max-w-[896px]',
    '4xl': 'max-w-[1160px]',
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? ariaLabel : undefined}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-brand-900/40 backdrop-blur-xs transition-opacity animate-fadeIn"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`relative flex flex-col max-h-[calc(100dvh-2rem)] w-full ${sizeClasses[size]} bg-white rounded-xl shadow-soft-lg border border-border-subtle z-10 overflow-hidden transform transition-all duration-200 animate-scaleUp ${className}`}
      >
        {/* Header */}
        {(title || description) && (
          <div className="flex shrink-0 items-start justify-between p-5 border-b border-border-subtle bg-white">
            <div>
              {title && (
                <h3 id={titleId} className="text-lg font-heading font-semibold text-text-primary">
                  {title}
                </h3>
              )}
              {description && (
                <p className="text-xs text-text-muted mt-1">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp thoại"
              className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-slate-100 transition cursor-pointer"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Close button if no header */}
        {!title && !description && showCloseButton && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="absolute top-4 right-4 p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-slate-100 transition z-10 cursor-pointer"
          >
            <XIcon className="w-4 h-4" />
          </button>
        )}

        {/* Body Content */}
        <div
          className={
            bodyClassName
              ? `min-h-0 overflow-y-auto text-sm text-text-secondary ${bodyClassName}`
              : 'p-5 min-h-0 overflow-y-auto max-h-[calc(80vh-8rem)] text-sm text-text-secondary'
          }
        >
          {children}
        </div>

        {/* Footer Actions */}
        {footer && (
          <div className="flex shrink-0 items-center justify-end gap-3 px-5 py-3.5 bg-slate-50 border-t border-border-subtle">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Modal;
