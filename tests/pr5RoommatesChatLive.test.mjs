// Compatible with Node.js 20.19+ / 22 LTS / 24+: node --test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  formatBudgetVnd,
  getConnectionStatusLabel,
  getConversationCategoryLabel,
  getGroupStatusLabel,
  getSafeImageUrl,
} = await import('../src/features/roommate-matching-api/utils/liveFormatters.ts');

test('PR 5 liveFormatters map conversation, roommate, and group statuses safely', () => {
  assert.equal(getConversationCategoryLabel('ROOM_TOUR'), 'Xem phòng');
  assert.equal(getConversationCategoryLabel('ROOMMATE'), 'Ở ghép');
  assert.equal(getGroupStatusLabel('LOCKED_IN_RENTAL'), 'Đang khóa theo HĐ thuê');
  assert.equal(getConnectionStatusLabel('ACCEPTED'), 'Đã kết nối');
  assert.equal(getSafeImageUrl('https://res.cloudinary.com/demo/pic.jpg'), 'https://res.cloudinary.com/demo/pic.jpg');
  assert.equal(getSafeImageUrl('javascript:alert(1)'), null);
  assert.ok(formatBudgetVnd(3000000).endsWith('đ'));
});
