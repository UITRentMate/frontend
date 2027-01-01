import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';

import { Loading } from '@/components/ui';
import { RootLayout } from '@/components/layout/RootLayout';
import { LandingLayout } from '@/features/landing/layout/LandingLayout';
import { HomeLayout } from '@/features/rooms/layout/HomeLayout';
import MainLayout from '@/layouts/MainLayout';
import OwnerLayout from '@/layouts/OwnerLayout';
import AdminLayout from '@/layouts/AdminLayout';

import AdminRoutes from './AdminRoutes';
import ProtectedRoutes from './ProtectedRoutes';
import { ROUTES } from './paths';

const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const LandingPage = lazy(() => import('@/pages/LandingPage'));
const DiscoveryHomePage = lazy(() => import('@/pages/HomePage'));
const DiscoveryRoomDetailPage = lazy(() => import('@/pages/RoomDetailPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const LandlordVerificationPage = lazy(
  () => import('@/pages/profile/LandlordVerificationPage'),
);
const RentalRequestPage = lazy(() => import('@/pages/rental-request/RentalRequestPage'));
const ScheduleTourPage = lazy(() => import('@/pages/schedule-tour/ScheduleTourPage'));
const MyRequestsPage = lazy(() => import('@/pages/my-requests/MyRequestsPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'));
const AdminUserDetailPage = lazy(() => import('@/pages/admin/AdminUserDetailPage'));
const AdminUserDocumentsPage = lazy(() => import('@/pages/admin/AdminUserDocumentsPage'));
const AdminKycQueuePage = lazy(() => import('@/pages/admin/AdminKycQueuePage'));
const AdminKycDetailPage = lazy(() => import('@/pages/admin/AdminKycDetailPage'));
const AdminListingsPage = lazy(() => import('@/pages/admin/AdminListingsPage'));
const AdminListingDetailPage = lazy(() => import('@/pages/admin/AdminListingDetailPage'));
const AdminComplaintsPage = lazy(() => import('@/pages/admin/AdminComplaintsPage'));
const AdminComplaintDetailPage = lazy(() => import('@/pages/admin/AdminComplaintDetailPage'));
const AdminAuditLogsPage = lazy(() => import('@/pages/admin/AdminAuditLogsPage'));
const AdminAuditActorDetailPage = lazy(() => import('@/pages/admin/AdminAuditActorDetailPage'));
const LandlordDashboardPage = lazy(() =>
  import('@/pages/landlord/LandlordDashboardPage').then((module) => ({
    default: module.LandlordDashboardPage,
  })),
);
const LandlordPropertiesPage = lazy(() => import('@/pages/landlord/LandlordPropertiesPage'));
const LandlordAppointmentsPage = lazy(() => import('@/pages/landlord/LandlordAppointmentsPage'));
const LandlordContractsPage = lazy(() => import('@/pages/landlord/LandlordContractsPage'));
const LandlordResidentsPage = lazy(() => import('@/pages/landlord/LandlordResidentsPage'));
const LandlordUtilitiesInvoicesPage = lazy(
  () => import('@/pages/landlord/LandlordUtilitiesInvoicesPage'),
);
const LandlordDebtLedgerPage = lazy(() => import('@/pages/landlord/LandlordDebtLedgerPage'));
const LandlordIncidentsPage = lazy(() => import('@/pages/landlord/LandlordIncidentsPage'));
const NotFoundPage = lazy(() => import('@/pages/errors/NotFoundPage'));
const BookingConfirmationPage = lazy(
  () => import('@/pages/booking-confirmation/BookingConfirmationPage'),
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
  () => import('@/pages/contract-confirmation/ContractConfirmationPage'),
);
const ContractRenewalPage = lazy(() => import('@/pages/contract-renewal/ContractRenewalPage'));
const ContractTerminationPage = lazy(
  () => import('@/pages/contract-termination/ContractTerminationPage'),
);
const CoResidentsPage = lazy(() => import('@/pages/co-residents/CoResidentsPage'));
const CoResidentDetailPage = lazy(
  () => import('@/pages/co-resident-detail/CoResidentDetailPage'),
);
const ResidentInvitationsPage = lazy(() => import('@/pages/ResidentInvitationsPage'));
const IncidentsPage = lazy(() => import('@/pages/incidents/IncidentsPage'));
const IncidentReportPage = lazy(() => import('@/pages/incidents/IncidentReportPage'));
const IncidentDetailPage = lazy(() => import('@/pages/incidents/IncidentDetailPage'));
const ComplaintsPage = lazy(() => import('@/pages/complaints/ComplaintsPage'));
const ComplaintDetailPage = lazy(
  () => import('@/pages/complaint-detail/ComplaintDetailPage'),
);
const MessagesPage = lazy(() => import('@/pages/messages/MessagesPage'));
const MessageDetailPage = lazy(() => import('@/pages/messages/MessageDetailPage'));
const NotificationsPage = lazy(() => import('@/pages/notifications/NotificationsPage'));
const RoommatesPage = lazy(() => import('@/pages/roommates/RoommatesPage'));
const RoommateDetailPage = lazy(() => import('@/pages/roommates/RoommateDetailPage'));
const RoommateProfilePage = lazy(() => import('@/pages/roommates/RoommateProfilePage'));
const RoommateGroupsPage = lazy(() => import('@/pages/roommates/RoommateGroupsPage'));
const TermsPage = lazy(() => import('@/features/legal/components/TermsPage'));
const PrivacyPolicyPage = lazy(() => import('@/features/legal/components/PrivacyPolicyPage'));

const routeFallback = <Loading message="Đang tải trang..." fullScreen />;

export const router = createBrowserRouter([
  // 1. Tuyến đường Đăng nhập & Đăng ký (Toàn màn hình, độc lập với MainLayout)
  {
    path: ROUTES.LOGIN,
    element: (
      <Suspense fallback={routeFallback}>
        <LoginPage />
      </Suspense>
    ),
  },
  {
    path: ROUTES.REGISTER,
    element: (
      <Suspense fallback={routeFallback}>
        <RegisterPage />
      </Suspense>
    ),
  },
  {
    path: ROUTES.FORGOT_PASSWORD,
    element: (
      <Suspense fallback={routeFallback}>
        <ForgotPasswordPage />
      </Suspense>
    ),
  },
  {
    path: ROUTES.RESET_PASSWORD,
    element: (
      <Suspense fallback={routeFallback}>
        <ResetPasswordPage />
      </Suspense>
    ),
  },
  {
    element: <AdminRoutes />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          {
            path: ROUTES.ADMIN_DASHBOARD,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminDashboardPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_USERS,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminUsersPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_USER_DETAIL,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminUserDetailPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_USER_DOCUMENTS,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminUserDocumentsPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_LANDLORD_KYC,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminKycQueuePage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_LANDLORD_KYC_DETAIL,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminKycDetailPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_LISTINGS,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminListingsPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_LISTING_DETAIL,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminListingDetailPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_COMPLAINTS,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminComplaintsPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_COMPLAINT_DETAIL,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminComplaintDetailPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_AUDIT_LOGS,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminAuditLogsPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ADMIN_AUDIT_ACTOR_DETAIL,
            element: (
              <Suspense fallback={routeFallback}>
                <AdminAuditActorDetailPage />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoutes requiredRole="landlord" />,
    children: [
      {
        element: <OwnerLayout />,
        children: [
          {
            path: ROUTES.LANDLORD_DASHBOARD,
            element: (
              <Suspense fallback={routeFallback}>
                <LandlordDashboardPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.LANDLORD_PROPERTIES,
            element: (
              <Suspense fallback={routeFallback}>
                <LandlordPropertiesPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.LANDLORD_APPOINTMENTS,
            element: (
              <Suspense fallback={routeFallback}>
                <LandlordAppointmentsPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.LANDLORD_CONTRACTS,
            element: (
              <Suspense fallback={routeFallback}>
                <LandlordContractsPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.LANDLORD_RESIDENTS,
            element: (
              <Suspense fallback={routeFallback}>
                <LandlordResidentsPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.LANDLORD_UTILITIES_INVOICES,
            element: (
              <Suspense fallback={routeFallback}>
                <LandlordUtilitiesInvoicesPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.LANDLORD_DEBT_LEDGER,
            element: (
              <Suspense fallback={routeFallback}>
                <LandlordDebtLedgerPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.LANDLORD_INCIDENTS,
            element: (
              <Suspense fallback={routeFallback}>
                <LandlordIncidentsPage />
              </Suspense>
            ),
          },
        ],
      },
    ],
  },

  // 2. Tuyến Landing, Homepage tìm phòng và Chi tiết phòng (FE-03 & FE-04)
  {
    element: <RootLayout />,
    children: [
      {
        element: <LandingLayout />,
        children: [
          {
            path: ROUTES.HOME,
            element: (
              <Suspense fallback={routeFallback}>
                <LandingPage />
              </Suspense>
            ),
          },
        ],
      },
      {
        element: <HomeLayout />,
        children: [
          {
            path: ROUTES.ROOMS,
            element: (
              <Suspense fallback={routeFallback}>
                <DiscoveryHomePage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.ROOM_DETAIL,
            element: (
              <Suspense fallback={routeFallback}>
                <DiscoveryRoomDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'home',
            element: <Navigate to={ROUTES.ROOMS} replace />,
          },
        ],
      },

      // 3. Các tuyến đường giao diện chính sử dụng MainLayout (Navbar + Footer)
      {
        path: ROUTES.HOME,
        element: <MainLayout />,
        children: [
          {
            path: ROUTES.TERMS,
            element: (
              <Suspense fallback={routeFallback}>
                <TermsPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.PRIVACY,
            element: (
              <Suspense fallback={routeFallback}>
                <PrivacyPolicyPage />
              </Suspense>
            ),
          },
          // Tuyến bảo vệ yêu cầu đăng nhập (Protected Routes)
      {
        element: <ProtectedRoutes />,
        children: [
          {
            path: 'profile',
            element: (
              <Suspense fallback={routeFallback}>
                <ProfilePage />
              </Suspense>
            ),
          },
          {
            element: <ProtectedRoutes requiredRole="tenant" />,
            children: [
              {
                path: 'profile/landlord-verification',
                element: (
                  <Suspense fallback={routeFallback}>
                    <LandlordVerificationPage />
                  </Suspense>
                ),
              },
            ],
          },
          {
            element: <ProtectedRoutes requiredRole="tenant" />,
            children: [
              {
                path: 'rental-request',
                element: (
                  <Suspense fallback={routeFallback}>
                    <RentalRequestPage />
                  </Suspense>
                ),
              },
              {
                path: 'rooms/:id/rental-request',
                element: (
                  <Suspense fallback={routeFallback}>
                    <RentalRequestPage />
                  </Suspense>
                ),
              },
              {
                path: 'schedule-tour',
                element: (
                  <Suspense fallback={routeFallback}>
                    <ScheduleTourPage />
                  </Suspense>
                ),
              },
              {
                path: 'rooms/:id/schedule-tour',
                element: (
                  <Suspense fallback={routeFallback}>
                    <ScheduleTourPage />
                  </Suspense>
                ),
              },
              {
                path: 'my-requests',
                element: (
                  <Suspense fallback={routeFallback}>
                    <MyRequestsPage defaultTab="viewings" />
                  </Suspense>
                ),
              },
              {
                path: 'viewing-appointments',
                element: (
                  <Suspense fallback={routeFallback}>
                    <MyRequestsPage defaultTab="viewings" />
                  </Suspense>
                ),
              },
              {
                path: 'viewing-appointments/:id',
                element: (
                  <Suspense fallback={routeFallback}>
                    <MyRequestsPage defaultTab="viewings" />
                  </Suspense>
                ),
              },
              {
                path: 'rental-requests',
                element: (
                  <Suspense fallback={routeFallback}>
                    <MyRequestsPage defaultTab="rentals" />
                  </Suspense>
                ),
              },
              {
                path: 'rental-requests/:id',
                element: (
                  <Suspense fallback={routeFallback}>
                    <MyRequestsPage defaultTab="rentals" />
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
            ],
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
            element: <ProtectedRoutes requiredRole="tenant" />,
            children: [
              {
                path: 'resident-invitations',
                element: (
                  <Suspense fallback={routeFallback}>
                    <ResidentInvitationsPage />
                  </Suspense>
                ),
              },
            ],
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
          {
            path: 'incidents',
            element: (
              <Suspense fallback={routeFallback}>
                <IncidentsPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.INCIDENT_REPORT,
            element: (
              <Suspense fallback={routeFallback}>
                <IncidentReportPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.INCIDENT_DETAIL,
            element: (
              <Suspense fallback={routeFallback}>
                <IncidentDetailPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.REPAIR_TICKET_DETAIL,
            element: (
              <Suspense fallback={routeFallback}>
                <IncidentDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'complaints',
            element: (
              <Suspense fallback={routeFallback}>
                <ComplaintsPage />
              </Suspense>
            ),
          },
          {
            path: 'complaints/:id',
            element: (
              <Suspense fallback={routeFallback}>
                <ComplaintDetailPage />
              </Suspense>
            ),
          },
          {
            path: 'complaint-detail',
            element: (
              <Suspense fallback={routeFallback}>
                <ComplaintDetailPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.NOTIFICATIONS,
            element: (
              <Suspense fallback={routeFallback}>
                <NotificationsPage />
              </Suspense>
            ),
          },
          {
            path: 'messages',
            element: (
              <Suspense fallback={routeFallback}>
                <MessagesPage />
              </Suspense>
            ),
          },
          {
            path: ROUTES.MESSAGE_DETAIL,
            element: (
              <Suspense fallback={routeFallback}>
                <MessageDetailPage />
              </Suspense>
            ),
          },
          {
            element: <ProtectedRoutes requiredRole="tenant" />,
            children: [
              {
                path: 'roommates',
                element: (
                  <Suspense fallback={routeFallback}>
                    <RoommatesPage />
                  </Suspense>
                ),
              },
              {
                path: 'roommates/me',
                element: (
                  <Suspense fallback={routeFallback}>
                    <RoommateProfilePage />
                  </Suspense>
                ),
              },
              {
                path: 'roommates/groups',
                element: (
                  <Suspense fallback={routeFallback}>
                    <RoommateGroupsPage />
                  </Suspense>
                ),
              },
              {
                path: 'roommates/:candidateId',
                element: (
                  <Suspense fallback={routeFallback}>
                    <RoommateDetailPage />
                  </Suspense>
                ),
              },
            ],
          },
        ],
      },

      // Tuyến 404 Not Found
      {
        path: '*',
        element: (
          <Suspense fallback={routeFallback}>
            <NotFoundPage />
          </Suspense>
        ),
      },
    ],
      },
    ],
  },
]);

export default router;
