const LAST_FOUR_DIGITS_REGEX = /^\d{4}$/;
const FULL_ID_CARD_DIGITS_REGEX = /^\d{9,12}$/;

export function maskIdCardNumber(value: string | null | undefined): string {
  const trimmed = value?.trim() ?? '';
  if (!trimmed) {
    return '';
  }
  if (trimmed.length <= 4) {
    return '*'.repeat(trimmed.length);
  }
  return `${'*'.repeat(trimmed.length - 4)}${trimmed.slice(-4)}`;
}

export function matchesIdCardQuery(
  idCardNumber: string | null | undefined,
  rawKeyword: string,
): boolean {
  const keyword = rawKeyword.trim();
  if (!LAST_FOUR_DIGITS_REGEX.test(keyword) && !FULL_ID_CARD_DIGITS_REGEX.test(keyword)) {
    return false;
  }
  const trimmedId = idCardNumber?.trim() ?? '';
  if (!trimmedId) {
    return false;
  }
  return keyword.length === 4 ? trimmedId.endsWith(keyword) : trimmedId === keyword;
}
