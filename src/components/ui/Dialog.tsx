import { useEffect, useId, useRef, type ReactNode } from 'react';

type Variant = 'home' | 'landing';

const SHELL: Record<Variant, string> = {
  home: 'rounded-2xl border border-line-strong bg-white p-5 shadow-2xl backdrop:bg-ink/65 sm:p-7',
  landing: 'rounded border border-line bg-white p-5 shadow-2xl backdrop:bg-ink/45 sm:p-7',
};
const CLOSE: Record<Variant, string> = {
  home: 'rounded-full bg-chip text-2xl text-brand',
  landing: 'rounded border border-line text-xl hover:bg-wash',
};

interface Props {
  title: string;
  onClose: () => void;
  variant?: Variant;
  children: ReactNode;
}

export function Dialog({ title, onClose, variant = 'home', children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = overflow;
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`fixed inset-0 m-auto max-h-[calc(100dvh-32px)] w-[min(560px,calc(100%-32px))] overflow-auto text-ink ${SHELL[variant]}`}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const r = e.currentTarget.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) onClose();
      }}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <h2 id={titleId} className={`font-bold ${variant === 'home' ? 'text-2xl leading-8' : 'pt-2 text-xl'}`}>{title}</h2>
        <button type="button" autoFocus={variant === 'landing'} aria-label="Đóng" onClick={onClose} className={`grid size-11 shrink-0 place-items-center ${CLOSE[variant]}`}>×</button>
      </div>
      {children}
    </dialog>
  );
}
