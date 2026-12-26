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
