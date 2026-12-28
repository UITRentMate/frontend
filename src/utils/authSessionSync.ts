const AUTH_SYNC_CHANNEL_NAME = 'rentmate_auth_sync';
const AUTH_SYNC_STORAGE_KEY = 'rentmate_auth_sync_event';
const AUTH_CONFLICT_NOTICE_KEY = 'rentmate_auth_conflict_notice';

export const SESSION_ENDED_OTHER_TAB_MESSAGE =
  'Phiên đăng nhập trên tab này đã kết thúc do bạn vừa đăng nhập tài khoản khác ở một tab khác. Vui lòng đăng nhập lại.';

export const SESSION_LOGGED_OUT_OTHER_TAB_MESSAGE =
  'Bạn đã đăng xuất tài khoản ở một tab khác.';

export interface AuthSyncEvent {
  type: 'login' | 'logout';
  userId?: string;
  role?: string;
  tabId: string;
  timestamp: number;
}

export interface ExpectedSessionUser {
  id: string;
  role: string;
}

function createTabInstanceId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tab-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const AUTH_TAB_ID = createTabInstanceId();

function decodeBase64Url(segment: string): string | null {
  try {
    const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + '='.repeat(padLen);
    if (typeof atob === 'function') {
      return atob(padded);
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Đọc claim sub/role từ payload JWT chỉ để phát hiện xung đột phiên giữa nhiều tab phía client.
 * Không bao giờ dùng hàm này để cấp quyền bảo mật.
 */
export function decodeJwtIdentity(token: string): { sub: string; role: string } | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const decoded = decodeBase64Url(parts[1]);
  if (!decoded) return null;
  try {
    const payload = JSON.parse(decoded) as { sub?: unknown; role?: unknown };
    const sub = typeof payload.sub === 'string' ? payload.sub.trim() : '';
    const role = typeof payload.role === 'string' ? payload.role.trim().toLowerCase() : '';
    if (!sub || !role) return null;
    return { sub, role };
  } catch {
    return null;
  }
}

/**
 * Kiểm tra access token mới refresh có khớp với tài khoản hiện tại trên tab này hay không.
 * Chỉ đối chiếu `sub` (ID người dùng) để không đăng xuất nhầm khi tài khoản được nâng cấp vai trò (vd: duyệt Chủ trọ).
 */
export function isJwtMatchingUser(
  token: string,
  expectedUser: ExpectedSessionUser | null,
): boolean {
  if (!expectedUser) return true;
  const claims = decodeJwtIdentity(token);
  if (!claims) return true;
  return claims.sub === expectedUser.id.trim();
}

export function setSessionConflictNotice(message: string): void {
  try {
    sessionStorage.setItem(AUTH_CONFLICT_NOTICE_KEY, message);
  } catch {
    // Bỏ qua nếu trình duyệt chặn sessionStorage
  }
}

export function consumeSessionConflictNotice(): string | null {
  try {
    const value = sessionStorage.getItem(AUTH_CONFLICT_NOTICE_KEY);
    if (value) {
      sessionStorage.removeItem(AUTH_CONFLICT_NOTICE_KEY);
    }
    return value;
  } catch {
    return null;
  }
}

export function broadcastAuthEvent(payload: {
  type: 'login' | 'logout';
  userId?: string;
  role?: string;
}): void {
  const event: AuthSyncEvent = {
    ...payload,
    tabId: AUTH_TAB_ID,
    timestamp: Date.now(),
  };

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const channel = new BroadcastChannel(AUTH_SYNC_CHANNEL_NAME);
      channel.postMessage(event);
      channel.close();
    }
  } catch {
    // BroadcastChannel có thể không khả dụng trên một số môi trường cũ
  }

  try {
    localStorage.setItem(AUTH_SYNC_STORAGE_KEY, JSON.stringify(event));
    localStorage.removeItem(AUTH_SYNC_STORAGE_KEY);
  } catch {
    // Bỏ qua nếu localStorage bị khóa
  }
}

export function subscribeAuthEvents(handler: (event: AuthSyncEvent) => void): () => void {
  const deliver = (raw: unknown) => {
    if (!raw || typeof raw !== 'object') return;
    const candidate = raw as Partial<AuthSyncEvent>;
    if (
      (candidate.type !== 'login' && candidate.type !== 'logout') ||
      typeof candidate.tabId !== 'string' ||
      candidate.tabId === AUTH_TAB_ID ||
      typeof candidate.timestamp !== 'number'
    ) {
      return;
    }
    handler({
      type: candidate.type,
      userId: typeof candidate.userId === 'string' ? candidate.userId : undefined,
      role: typeof candidate.role === 'string' ? candidate.role : undefined,
      tabId: candidate.tabId,
      timestamp: candidate.timestamp,
    });
  };

  let channel: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(AUTH_SYNC_CHANNEL_NAME);
      channel.onmessage = (messageEvent: MessageEvent<unknown>) => {
        deliver(messageEvent.data);
      };
    }
  } catch {
    channel = null;
  }

  const handleStorage = (storageEvent: StorageEvent) => {
    if (storageEvent.key !== AUTH_SYNC_STORAGE_KEY || !storageEvent.newValue) return;
    try {
      deliver(JSON.parse(storageEvent.newValue));
    } catch {
      // Bỏ qua payload không hợp lệ
    }
  };

  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener('storage', handleStorage);
    if (channel) {
      channel.close();
    }
  };
}
