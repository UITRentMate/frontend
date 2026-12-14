import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { SavedRoomsProvider } from '../../features/rooms/saved/SavedRoomsProvider';
import { NoticeProvider } from './NoticeProvider';

function ScrollToHash() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash, pathname]);
  return null;
}

/** Provider dùng chung cho mọi trang. Header/Footer riêng của từng trang nằm ở layout con. */
export function RootLayout() {
  return (
    <SavedRoomsProvider>
      <NoticeProvider>
        <ScrollToHash />
        <Outlet />
      </NoticeProvider>
    </SavedRoomsProvider>
  );
}
