export const ROUTES = {
  HOME: '/',
  ROOMS: '/rooms',
  ROOM_DETAIL: '/rooms/:id',
  CREATE_ROOM: '/rooms/new',
  RENTAL_REQUEST: '/rental-request',
  ROOM_RENTAL_REQUEST: '/rooms/:id/rental-request',
  ROOM_BOOKING_CONFIRMATION: '/rooms/:id/booking-confirmation',
  SCHEDULE_TOUR: '/schedule-tour',
  ROOM_SCHEDULE_TOUR: '/rooms/:id/schedule-tour',
  BOOKING_DETAIL: '/booking-detail',
  ROOM_BOOKING_DETAIL: '/rooms/:id/booking-detail',
  DEPOSIT_PAYMENT: '/deposit-payment',
  ROOM_DEPOSIT_PAYMENT: '/rooms/:id/deposit-payment',
  CONTRACTS: '/contracts',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  PROFILE: '/profile',
  ADMIN_DASHBOARD: '/admin/dashboard',
  LANDLORD_DASHBOARD: '/landlord/dashboard',
  LANDLORD_PROPERTIES: '/landlord/properties',
  NOT_FOUND: '*',
} as const;

export type RouteKey = keyof typeof ROUTES;
export type RoutePath = typeof ROUTES[RouteKey];
