import { matchPath } from 'react-router-dom';

import { ROUTES } from '@/routes/paths';
import type { NotificationItem } from '@/types/notification.types';

import type { NotificationKind } from '../types';

const notificationTargets = [
  ROUTES.HOME,
  ROUTES.MESSAGES,
  ROUTES.MESSAGE_DETAIL,
  ROUTES.CONTRACTS,
  ROUTES.CONTRACT_DETAIL_BY_ID,
  ROUTES.CONTRACT_RENEWAL_BY_ID,
  ROUTES.CONTRACT_CONFIRMATION_BY_ID,
  ROUTES.CONTRACT_TERMINATION_BY_ID,
  ROUTES.CONTRACT_CO_RESIDENTS_BY_ID,
  ROUTES.CONTRACT_CO_RESIDENT_DETAIL_BY_ID,
  ROUTES.PROFILE,
  ROUTES.LANDLORD_VERIFICATION,
  ROUTES.VIEWING_APPOINTMENTS,
  ROUTES.VIEWING_APPOINTMENT_DETAIL,
  ROUTES.RENTAL_REQUESTS,
  ROUTES.RENTAL_REQUEST_DETAIL,
  ROUTES.INVOICES,
  ROUTES.PAYMENT_HISTORY,
  ROUTES.INVOICE_DETAIL_BY_ID,
  ROUTES.INVOICE_PAYMENT_BY_ID,
  ROUTES.INCIDENTS,
  ROUTES.INCIDENT_REPORT,
  ROUTES.INCIDENT_DETAIL,
  ROUTES.REPAIR_TICKET_DETAIL,
  ROUTES.COMPLAINTS,
  ROUTES.COMPLAINT_DETAIL_BY_ID,
  ROUTES.ROOMS,
  ROUTES.ROOM_DETAIL,
  ROUTES.ROOM_RENTAL_REQUEST,
  ROUTES.ROOM_BOOKING_DETAIL,
  ROUTES.BOOKING_DETAIL,
  ROUTES.LANDLORD_DASHBOARD,
  ROUTES.LANDLORD_PROPERTIES,
  ROUTES.LANDLORD_APPOINTMENTS,
  ROUTES.LANDLORD_CONTRACTS,
  ROUTES.LANDLORD_RESIDENTS,
  ROUTES.LANDLORD_UTILITIES_INVOICES,
  ROUTES.LANDLORD_DEBT_LEDGER,
  ROUTES.LANDLORD_INCIDENTS,
  ROUTES.ADMIN_DASHBOARD,
  ROUTES.ADMIN_USERS,
  ROUTES.ADMIN_LISTINGS,
  ROUTES.ADMIN_LANDLORD_KYC,
  ROUTES.ADMIN_LANDLORD_KYC_DETAIL,
  ROUTES.ADMIN_COMPLAINTS,
  ROUTES.ADMIN_COMPLAINT_DETAIL,
  ROUTES.RESIDENT_INVITATIONS,
  ROUTES.ROOMMATES,
  ROUTES.ROOMMATE_GROUPS,
  ROUTES.ROOMMATE_PROFILE,
  ROUTES.ROOMMATE_DETAIL,
];

const listTargets = {
  message: ROUTES.MESSAGES,
  complaint: ROUTES.COMPLAINTS,
  invoice: ROUTES.INVOICES,
  incident: ROUTES.INCIDENTS,
  contract: ROUTES.CONTRACTS,
  system: undefined,
} as const;

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
});
const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Ho_Chi_Minh',
});

export function getNotificationKind(item: NotificationItem): NotificationKind {
  const event = item.eventType.toUpperCase();
  const entity = item.relatedEntityType?.toUpperCase();
  if (event.includes('MESSAGE') || entity === 'MESSAGE' || entity === 'CONVERSATION') return 'message';
  if (event.startsWith('COMPLAINT') || entity === 'COMPLAINT') return 'complaint';
  if (event.startsWith('INVOICE') || entity?.startsWith('INVOICE')) return 'invoice';
  if (event.startsWith('REPAIR_') || item.category === 'REPAIR') return 'incident';
  if (event.startsWith('CONTRACT') || entity === 'CONTRACT') return 'contract';
  return 'system';
}

export function getNotificationContext(item: NotificationItem): string {
  const payload = item.payload;
  const roomCode = typeof payload?.roomCode === 'string' ? `Phòng ${payload.roomCode}` : undefined;
  const identifiers = [payload?.incidentCode, payload?.contractCode]
    .filter((value): value is string => typeof value === 'string' && Boolean(value.trim()));
  return [roomCode, ...identifiers].filter(Boolean).join(' · ');
}

export function getNotificationDestination(item: NotificationItem, kind: NotificationKind): string | undefined {
  const raw = item.actionUrl?.trim();
  const hasControlChars = raw ? /[\u0000-\u001F\u007F]/.test(raw) : false;
  if (raw && !hasControlChars && raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('\\')) {
    const origin = 'https://rentmate.invalid';
    try {
      const target = new URL(raw, origin);
      if (target.origin === origin && notificationTargets.some((route) => matchPath(route, target.pathname))) {
        return `${target.pathname}${target.search}${target.hash}`;
      }
    } catch {
      // The category fallback also covers malformed links from legacy notifications.
    }
  }

  return listTargets[kind];
}

export function formatNotificationDate(value: string): string {
  const date = new Date(value);
  return Number.isFinite(date.getTime())
    ? `${dateFormatter.format(date)} · ${timeFormatter.format(date)}`
    : 'Không rõ thời gian';
}

export function normalizeNotificationSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/đ/g, 'd').trim();
}
