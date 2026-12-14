import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../../../components/ui/Icon';
import { useNotice } from '../../../components/layout/NoticeProvider';
import { useSavedRooms } from '../saved/SavedRoomsProvider';
import { AUTH_COPY, OWNER_COPY } from './homeCopy';
import { HomeLogo } from './HomeLogo';
import { SavedRoomsDialog } from './SavedRoomsDialog';

const primary = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-2.5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#14229c] sm:px-5';
const navItem = 'inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-muted hover:bg-chip lg:px-4';

export function HomeHeader() {
  const notify = useNotice();
  const { saved } = useSavedRooms();
  const [showSaved, setShowSaved] = useState(false);
  const { pathname } = useLocation();
  const searching = pathname.startsWith('/home') || pathname.startsWith('/rooms');
  return (
    <header className="sticky top-0 z-20 border-b border-line-strong/60 bg-white/95 shadow-xs backdrop-blur-sm">
      <div className="shell flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-1.5 lg:min-h-[72px] lg:flex-nowrap lg:py-0">
        <HomeLogo />
        <nav aria-label="Điều hướng chính" className="order-3 flex w-full flex-wrap items-center gap-x-1 lg:order-0 lg:w-auto lg:gap-2">
          <Link to="/home" aria-current={searching ? 'page' : undefined} className={searching ? 'relative inline-flex min-h-11 items-center rounded-lg bg-chip px-3 text-sm font-semibold text-brand after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-brand lg:px-4 lg:after:inset-x-4' : navItem}>Tìm phòng</Link>
          <Link to="/home#o-ghep" className={navItem}>Ghép người ở ghép</Link>
          <button type="button" onClick={() => notify(...OWNER_COPY)} className={`${navItem} font-medium`}>Dành cho chủ trọ</button>
        </nav>
        <div className="flex items-center gap-1 sm:gap-4">
          <button type="button" onClick={() => notify('Đăng nhập', AUTH_COPY)} className="min-h-11 px-1.5 text-sm font-semibold hover:text-brand sm:px-2">Đăng nhập</button>
          <button type="button" onClick={() => notify('Đăng ký', AUTH_COPY)} className={primary}>Đăng ký</button>
          <button type="button" aria-label={`Phòng đã lưu (${saved.length})`} onClick={() => setShowSaved(true)} className="relative grid size-11 place-items-center rounded-full">
            <span className="grid size-9 place-items-center rounded-full border border-line-strong bg-chip"><Icon file="ef318.svg" /></span>
            {saved.length > 0 && <span className="absolute top-0 right-0 min-w-4 rounded-full bg-brand px-1 text-xs text-white">{saved.length}</span>}
          </button>
        </div>
      </div>
      {showSaved && <SavedRoomsDialog onClose={() => setShowSaved(false)} />}
    </header>
  );
}
