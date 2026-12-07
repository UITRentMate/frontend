import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';

import MainLayout from '@/layouts/MainLayout';
import OwnerLayout from '@/layouts/OwnerLayout';
import { Loading } from '@/components/ui/Loading';
import {
  LoginPage,
  RegisterPage,
  HomePage,
  RoomsPage,
  RoomDetailPage,
  AdminDashboardPage,
  LandlordDashboardPage,
  LandlordPropertiesPage,
  NotFoundPage,
} from '@/pages';
import ProtectedRoutes from './ProtectedRoutes';
import AdminRoutes from './AdminRoutes';
import { ROUTES } from './paths';

const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const RentalRequestPage = lazy(() => import('@/pages/rental-request/RentalRequestPage'));
const ScheduleTourPage = lazy(() => import('@/pages/schedule-tour/ScheduleTourPage'));
const BookingConfirmationPage = lazy(
  () => import('@/pages/booking-confirmation/BookingConfirmationPage')
);
const BookingDetailPage = lazy(() => import('@/pages/booking-detail/BookingDetailPage'));
const DepositPaymentPage = lazy(() => import('@/pages/deposit-payment/DepositPaymentPage'));
const ContractDetailPage = lazy(() => import('@/pages/contract-detail/ContractDetailPage'));

const ContractsPage = lazy(() => import('@/pages/contracts/ContractsPage'));
const InvoicesPage = lazy(() => import('@/pages/invoices/InvoicesPage'));
const PaymentHistoryPage = lazy(() => import('@/pages/payment-history/PaymentHistoryPage'));
const InvoiceDetailPage = lazy(() => import('@/pages/invoice-detail/InvoiceDetailPage'));
const InvoicePaymentPage = lazy(() => import('@/pages/invoice-payment/InvoicePaymentPage'));

const ContractConfirmationPage = lazy(
  () => import('@/pages/contract-confirmation/ContractConfirmationPage')
);

const ContractRenewalPage = lazy(() => import('@/pages/contract-renewal/ContractRenewalPage'));

const ContractTerminationPage = lazy(
  () => import('@/pages/contract-termination/ContractTerminationPage')
);
const CoResidentsPage = lazy(() => import('@/pages/co-residents/CoResidentsPage'));
const CoResidentDetailPage = lazy(
  () => import('@/pages/co-resident-detail/CoResidentDetailPage')
);

const authRouteFallback = <Loading message="Đang tải trang..." fullScreen />;

export const router = createBrowserRouter([
  // 1. Tuyến đường Đăng nhập & Đăng ký (Toàn màn hình, độc lập với MainLayout)
  {
    path: ROUTES.LOGIN,
    element: <LoginPage />,
  },
  {
    path: ROUTES.REGISTER,
    element: <RegisterPage />,
  },
  {
    path: ROUTES.FORGOT_PASSWORD,
    element: (
      <Suspense fallback={authRouteFallback}>
        <ForgotPasswordPage />
      </Suspense>
    ),
  },
  {
    path: ROUTES.RESET_PASSWORD,
    element: (
      <Suspense fallback={authRouteFallback}>
        <ResetPasswordPage />
      </Suspense>
    ),
  },
  {
    element: <ProtectedRoutes requiredRole="landlord" />,
    children: [
      {
        element: <OwnerLayout />,
        children: [
          { path: ROUTES.LANDLORD_DASHBOARD, element: <LandlordDashboardPage /> },
          { path: ROUTES.LANDLORD_PROPERTIES, element: <LandlordPropertiesPage /> },
        ],
      },
    ],
  },

  // 2. Các tuyến đường giao diện chính sử dụng MainLayout (Navbar + Footer)
  {
    path: ROUTES.HOME,
    element: <MainLayout />,
    children: [
      // Tuyến công khai (Public Routes)
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'rooms',
        element: <RoomsPage />,
      },
      {
        path: 'rooms/:id',
        element: <RoomDetailPage />,
      },

      // Tuyến bảo vệ yêu cầu đăng nhập (Protected Routes)
      {
        element: <ProtectedRoutes />,
        children: [
          {
            path: 'profile',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ProfilePage />
              </Suspense>
            ),
          },
          {
            path: 'rental-request',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <RentalRequestPage />
              </Suspense>
            ),
          },
          {
            path: 'rooms/:id/rental-request',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <RentalRequestPage />
              </Suspense>
            ),
          },
          {
            path: 'schedule-tour',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ScheduleTourPage />
              </Suspense>
            ),
          },
          {
            path: 'rooms/:id/schedule-tour',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ScheduleTourPage />
              </Suspense>
            ),
          },
          {
            path: 'rooms/:id/booking-confirmation',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <BookingConfirmationPage />
              </Suspense>
            ),
          },
          {
            path: 'booking-detail',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <BookingDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'rooms/:id/booking-detail',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <BookingDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'deposit-payment',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <DepositPaymentPage />
              </Suspense>
            ),
          },
          {
            path: 'rooms/:id/deposit-payment',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <DepositPaymentPage />
              </Suspense>
            ),
          },
          {
            path: 'contract-confirmation',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ContractConfirmationPage />
              </Suspense>
            ),
          },
          {
            path: 'contracts/:id/confirm',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ContractConfirmationPage />
              </Suspense>
            ),
          },
          {
            path: 'contract-renewal',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ContractRenewalPage />
              </Suspense>
            ),
          },
          {
            path: 'contracts/:id/renew',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ContractRenewalPage />
              </Suspense>
            ),
          },
          {
            path: 'contract-termination',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ContractTerminationPage />
              </Suspense>
            ),
          },
          {
            path: 'contracts/:id/terminate',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ContractTerminationPage />
              </Suspense>
            ),
          },
          {
            path: 'co-residents',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <CoResidentsPage />
              </Suspense>
            ),
          },
          {
            path: 'contracts/:id/co-residents',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <CoResidentsPage />
              </Suspense>
            ),
          },
          {
            path: 'co-resident-detail',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <CoResidentDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'contracts/:id/co-residents/:residentId',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <CoResidentDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'contracts',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ContractsPage />
              </Suspense>
            ),
          },
          {
            path: 'invoices',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <InvoicesPage />
              </Suspense>
            ),
          },
          {
            path: 'invoices/payment-history',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <PaymentHistoryPage />
              </Suspense>
            ),
          },
          {
            path: 'invoice-detail',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <InvoiceDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'invoices/:id',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <InvoiceDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'invoice-payment',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <InvoicePaymentPage />
              </Suspense>
            ),
          },
          {
            path: 'invoices/:id/pay',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <InvoicePaymentPage />
              </Suspense>
            ),
          },
          {
            path: 'contract-detail',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ContractDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'contracts/:id',
            element: (
              <Suspense fallback={<Loading message="Đang tải trang..." fullScreen />}>
                <ContractDetailPage />
              </Suspense>
            ),
          },
        ],
      },

      // Tuyến bảo vệ dành riêng cho Quản trị viên (Admin Routes)
      {
        element: <AdminRoutes />,
        children: [
          {
            path: 'admin/dashboard',
            element: <AdminDashboardPage />,
          },
        ],
      },

      // Tuyến 404 Not Found
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);

export default router;
