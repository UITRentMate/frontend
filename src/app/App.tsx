import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { RootLayout } from '../components/layout/RootLayout';
import { EmptyState } from '../components/ui/States';
import { LandingLayout } from '../features/landing/layout/LandingLayout';
import { HomeLayout } from '../features/rooms/layout/HomeLayout';
import HomePage from '../pages/HomePage';
import LandingPage from '../pages/LandingPage';
import RoomDetailPage from '../pages/RoomDetailPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RootLayout />}>
          {/* Landing: header/footer riêng */}
          <Route element={<LandingLayout />}>
            <Route index element={<LandingPage />} />
          </Route>
          {/* Homepage + chi tiết phòng: header/footer riêng */}
          <Route element={<HomeLayout />}>
            <Route path="home" element={<HomePage />} />
            <Route path="rooms/:id" element={<RoomDetailPage />} />
            <Route path="*" element={<div className="shell max-w-xl py-16"><EmptyState title="Không tìm thấy trang" /></div>} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
