export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const VN_PHONE_REGEX = /^0\d{9}$/;

export const LOWERCASE_REGEX = /[a-z]/;
export const UPPERCASE_REGEX = /[A-Z]/;
export const NUMBER_REGEX = /[0-9]/;
export const SPECIAL_CHAR_REGEX = /[^A-Za-z0-9]/;
export const SPECIAL_OR_NUMBER_REGEX = /[0-9!@#$%^&*(),.?":{}|<>_\-+=[\]\\/;'~`]/;
export const PASSWORD_NUMBER_OR_SPECIAL_REGEX = SPECIAL_OR_NUMBER_REGEX;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72; // bcrypt UTF-8 byte limit enforced by backend
export const PASSWORD_RULE_MESSAGE =
  'Mật khẩu cần từ 8 đến 72 ký tự (không dấu), gồm chữ thường, chữ hoa, số và ký tự đặc biệt.';

const utf8Encoder = new TextEncoder();

export function getUtf8ByteLength(value: string): number {
  return utf8Encoder.encode(value).length;
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length <= 255 && EMAIL_REGEX.test(trimmed);
}

export function isValidVnPhone(phone: string): boolean {
  return VN_PHONE_REGEX.test(phone.trim());
}

export function hasMinPasswordLength(password: string): boolean {
  return password.length >= PASSWORD_MIN_LENGTH;
}

export function hasValidMaxPasswordLength(password: string): boolean {
  return getUtf8ByteLength(password) <= PASSWORD_MAX_LENGTH;
}

export function hasValidPasswordLength(password: string): boolean {
  return hasMinPasswordLength(password) && hasValidMaxPasswordLength(password);
}

export function hasPasswordLowercase(password: string): boolean {
  return LOWERCASE_REGEX.test(password);
}

export function hasPasswordUppercase(password: string): boolean {
  return UPPERCASE_REGEX.test(password);
}

export function hasPasswordNumber(password: string): boolean {
  return NUMBER_REGEX.test(password);
}

export function hasPasswordSpecialChar(password: string): boolean {
  return SPECIAL_CHAR_REGEX.test(password);
}

export function hasPasswordNumberOrSpecial(password: string): boolean {
  return SPECIAL_OR_NUMBER_REGEX.test(password);
}

export function isStrongBackendPassword(password: string): boolean {
  return (
    hasValidPasswordLength(password) &&
    hasPasswordLowercase(password) &&
    hasPasswordUppercase(password) &&
    hasPasswordNumber(password) &&
    hasPasswordSpecialChar(password)
  );
}

export function validateChangePasswordRules(payload: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): string | null {
  if (!payload.currentPassword) {
    return 'Vui lòng nhập mật khẩu hiện tại.';
  }
  if (!hasValidMaxPasswordLength(payload.currentPassword)) {
    return `Mật khẩu hiện tại không được vượt quá ${PASSWORD_MAX_LENGTH} ký tự không dấu.`;
  }
  if (!isStrongBackendPassword(payload.newPassword)) {
    return PASSWORD_RULE_MESSAGE;
  }
  if (payload.newPassword === payload.currentPassword) {
    return 'Mật khẩu mới không được trùng với mật khẩu hiện tại.';
  }
  if (!payload.confirmPassword) {
    return 'Vui lòng xác nhận mật khẩu mới.';
  }
  if (payload.confirmPassword !== payload.newPassword) {
    return 'Xác nhận mật khẩu mới không trùng khớp.';
  }
  return null;
}
