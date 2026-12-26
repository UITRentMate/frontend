export function formatChatTime(iso: string | null | undefined): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  return new Date(ms).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Ho_Chi_Minh',
  });
}

export function getConversationCategoryLabel(category: string): string {
  switch (category) {
    case 'ROOM_TOUR':
      return 'Xem phòng';
    case 'ROOM_RENTAL':
      return 'Thuê & Hợp đồng';
    case 'ROOMMATE':
      return 'Ở ghép';
    default:
      return 'Tất cả';
  }
}

export function getSafeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? url : null;
  } catch {
    return null;
  }
}

export function getGenderLabel(gender: string): string {
  if (gender === 'MALE') return 'Nam';
  if (gender === 'FEMALE') return 'Nữ';
  return 'Bất kỳ';
}

export function getSleepLabel(sleep: string): string {
  if (sleep === 'EARLY') return 'Ngủ sớm';
  if (sleep === 'LATE') return 'Thức khuya';
  return 'Linh hoạt';
}

export function getCookingLabel(cooking: string): string {
  if (cooking === 'RARELY') return 'Ít nấu ăn';
  if (cooking === 'FREQUENTLY') return 'Thường xuyên nấu';
  return 'Thỉnh thoảng nấu';
}

export function getNoiseLabel(noise: string): string {
  if (noise === 'QUIET') return 'Yên tĩnh';
  if (noise === 'LIVELY') return 'Sôi nổi';
  return 'Vừa phải';
}

export function formatBudgetVnd(amount: number): string {
  return `${Number(amount || 0).toLocaleString('vi-VN')} đ`;
}

export function getGroupStatusLabel(status: string): string {
  switch (status) {
    case 'OPEN':
      return 'Đang mở';
    case 'FULL':
      return 'Đã đủ người';
    case 'LOCKED_IN_RENTAL':
      return 'Đang khóa theo HĐ thuê';
    case 'DISSOLVED':
      return 'Đã giải tán';
    default:
      return status;
  }
}

export function getConnectionStatusLabel(status: string): string {
  switch (status) {
    case 'ACCEPTED':
      return 'Đã kết nối';
    case 'REJECTED':
      return 'Đã từ chối';
    case 'CANCELLED':
      return 'Đã hủy';
    default:
      return 'Đang chờ';
  }
}
