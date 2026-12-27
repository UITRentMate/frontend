import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const {
  getSavedRoomsStorageKey,
  parseSavedRooms,
  readSavedRooms,
  writeSavedRooms,
} = await import('../src/features/rooms/saved/savedRoomsStorage.ts');

test('getSavedRoomsStorageKey scopes saved rooms per user and falls back to guest', () => {
  assert.equal(getSavedRoomsStorageKey('user-123'), 'rentmate_saved_rooms_v1:user-123');
  assert.equal(getSavedRoomsStorageKey('  user-456  '), 'rentmate_saved_rooms_v1:user-456');
  assert.equal(getSavedRoomsStorageKey(null), 'rentmate_saved_rooms_v1:guest');
  assert.equal(getSavedRoomsStorageKey('   '), 'rentmate_saved_rooms_v1:guest');
});

test('parseSavedRooms filters malformed records, handles bad JSON, and deduplicates by id', () => {
  assert.deepEqual(parseSavedRooms(null), []);
  assert.deepEqual(parseSavedRooms('{bad json'), []);
  assert.deepEqual(parseSavedRooms('{"id":"r1","name":"Not an array"}'), []);

  const parsed = parseSavedRooms(
    JSON.stringify([
      { id: 'r1', name: 'Phòng A101' },
      { id: 'r1', name: 'Bản trùng A101' },
      { id: '', name: 'Thiếu id' },
      { id: 'r2' },
      null,
      { id: 'r3', name: 'Phòng B202' },
    ]),
  );
  assert.deepEqual(parsed, [
    { id: 'r1', name: 'Phòng A101' },
    { id: 'r3', name: 'Phòng B202' },
  ]);
});

test('writeSavedRooms and readSavedRooms persist across reloads using window.localStorage', () => {
  const store = new Map();
  const prevWindow = globalThis.window;
  globalThis.window = {
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => {
        store.set(k, v);
      },
    },
  };
  try {
    const keyA = getSavedRoomsStorageKey('user-a');
    const keyB = getSavedRoomsStorageKey('user-b');
    writeSavedRooms(keyA, [{ id: 'r1', name: 'Phòng A101' }]);
    assert.deepEqual(readSavedRooms(keyA), [{ id: 'r1', name: 'Phòng A101' }]);
    assert.deepEqual(readSavedRooms(keyB), []);
  } finally {
    if (prevWindow === undefined) {
      delete globalThis.window;
    } else {
      globalThis.window = prevWindow;
    }
  }
});
