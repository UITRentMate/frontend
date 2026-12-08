export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  USERS: {
    ME: '/users/me',
    CHANGE_PASSWORD: '/users/me/password',
  },
  ROOMS: {
    LIST: '/rooms',
    DETAIL: (id: string) => `/rooms/${id}`,
  },
  RENTAL: {
    ROOM_INFO: (id: string) => `/rooms/${id}/rental-info`,
    TENANT_PROFILE: '/user/profile/tenant',
    REQUESTS: '/rental-requests',
  },
  TOUR: {
    ROOM_SNAPSHOT: (roomId: string) => `/rooms/${roomId}/tour-snapshot`,
    ROOM_SLOTS: (roomId: string) => `/rooms/${roomId}/tour-slots`,
    BOOKINGS: '/tour-bookings',
  },
  // Proposed FE-06 endpoints. Confirm these contracts when integrating the backend.
  PROPERTIES: {
    OVERVIEW: '/properties/management',
    CREATE: '/properties',
    UPDATE_SETTINGS: (propertyId: string) => `/properties/${encodeURIComponent(propertyId)}/settings`,
    CREATE_ROOM: (propertyId: string) => `/properties/${encodeURIComponent(propertyId)}/rooms`,
    UPDATE_ROOM_PRICING: (propertyId: string, roomId: string) =>
      `/properties/${encodeURIComponent(propertyId)}/rooms/${encodeURIComponent(roomId)}/pricing`,
  },
} as const;
