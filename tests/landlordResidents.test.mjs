// Compatible with Node.js 20.19+ / 22 LTS / 24+: npm test
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { test } from 'node:test';

register('./ts-loader.mjs', import.meta.url);

const { landlordResidentsKeys } = await import(
  '../src/features/landlord-residents/hooks/landlordResidentsKeys.ts'
);
const { createMockLandlordResidentsOverview } = await import(
  '../src/features/landlord-residents/services/mockData.ts'
);
const {
  buildCt01CsvExport,
  filterLandlordResidents,
  findResidentCandidate,
  getResidentTabCounts,
  paginateResidents,
  shouldRetryLandlordResidentsQuery,
  validateAddResidentInput,
  validateRemoveResidentInput,
} = await import('../src/features/landlord-residents/utils/helpers.ts');
const { mockLandlordResidentsService: service } = await import(
  '../src/features/landlord-residents/services/mockLandlordResidentsService.ts'
);

async function withMockedApiClient(run) {
  const originalLocalStorage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const originalSessionStorage = Object.getOwnPropertyDescriptor(globalThis, 'sessionStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: () => null },
  });
  Object.defineProperty(globalThis, 'sessionStorage', {
    configurable: true,
    value: { getItem: () => null },
  });

  const { registerLandlordResidentsMockAdapter } = await import(
    '../src/features/landlord-residents/api/landlordResidentsMockHandler.ts'
  );
  const cleanup = registerLandlordResidentsMockAdapter();

  try {
    const { landlordResidentsApi } = await import(
      '../src/features/landlord-residents/api/landlordResidentsApi.ts'
    );
    await run(landlordResidentsApi);
  } finally {
    cleanup();
    if (originalLocalStorage) {
      Object.defineProperty(globalThis, 'localStorage', originalLocalStorage);
    } else {
      delete globalThis.localStorage;
    }
    if (originalSessionStorage) {
      Object.defineProperty(globalThis, 'sessionStorage', originalSessionStorage);
    } else {
      delete globalThis.sessionStorage;
    }
  }
}

test('Query keys are user-scoped and retry policy skips 4xx errors', () => {
  assert.deepEqual(landlordResidentsKeys.overview('owner-1'), [
    'landlord-residents',
    'owner-1',
    'overview',
  ]);
  assert.notDeepEqual(
    landlordResidentsKeys.overview('owner-1'),
    landlordResidentsKeys.overview('owner-2'),
  );
  assert.deepEqual(landlordResidentsKeys.detail('owner-1', 'res-1'), [
    'landlord-residents',
    'owner-1',
    'detail',
    'res-1',
  ]);

  for (const statusCode of [400, 401, 403, 404, 422]) {
    assert.equal(shouldRetryLandlordResidentsQuery(0, { statusCode }), false);
  }
  assert.equal(shouldRetryLandlordResidentsQuery(0, { statusCode: 500 }), true);
  assert.equal(shouldRetryLandlordResidentsQuery(1, { statusCode: 500 }), false);
});

test('Mock overview matches KPI figures, tab counts, filtering, pagination, and CT01 CSV export', () => {
  const overview = createMockLandlordResidentsOverview();
  assert.equal(overview.residents.length, 42);
  assert.equal(overview.summary.totalResidentsCount, 42);
  assert.equal(overview.summary.occupiedRoomsCount, 19);
  assert.equal(overview.summary.batchNeededCount, 5);
  assert.equal(overview.summary.missingCccdCount, 3);
  assert.equal(overview.summary.vacantSlotsCount, 6);
  assert.equal(overview.summary.totalCapacityQuota, 48);

  const tabCounts = getResidentTabCounts(overview.residents);
  assert.equal(tabCounts.all, 42);
  assert.equal(tabCounts.contract_holder, 19);
  assert.equal(tabCounts.roommate, 23);
  assert.equal(tabCounts.new_arrival, 5);
  assert.equal(tabCounts.missing_cccd, 3);

  const roomsByCode = Object.fromEntries(overview.rooms.map((room) => [room.roomCode, room]));
  const vacantFiltered = filterLandlordResidents(overview.residents, roomsByCode, {
    activeTab: 'all',
    searchQuery: '',
    floorFilter: 'vacant',
  });
  assert.ok(vacantFiltered.length > 0);
  assert.ok(
    vacantFiltered.every(
      (resident) =>
        roomsByCode[resident.roomCode].currentOccupants <
        roomsByCode[resident.roomCode].maxOccupants,
    ),
  );

  const searchP104 = filterLandlordResidents(overview.residents, roomsByCode, {
    activeTab: 'all',
    searchQuery: 'Hoàng Văn Thái',
    floorFilter: 'all',
  });
  assert.equal(searchP104.length, 1);
  assert.equal(searchP104[0].roomCode, 'P.104');

  const page1 = paginateResidents(overview.residents, 1, 5);
  assert.equal(page1.items.length, 5);
  assert.equal(page1.totalPages, 9);

  const csv = buildCt01CsvExport(page1.items);
  assert.match(csv, /Trần Hữu Nam/);
  assert.match(csv, /CT01|P\.102/);
});

test('Candidate search and add/remove validators enforce room capacity and required fields', () => {
  const overview = createMockLandlordResidentsOverview();
  const roomsByCode = Object.fromEntries(overview.rooms.map((room) => [room.roomCode, room]));

  const candidate = findResidentCandidate(overview.candidateDirectory, '0918 345 774');
  assert.ok(candidate);
  assert.equal(candidate.fullName, 'Nguyễn Văn Bình');

  assert.ok(
    validateAddResidentInput(
      {
        roomCode: 'P.102',
        phone: '0918345774',
        fullName: 'Nguyễn Văn Bình',
        gender: 'Nam',
        birthDateDisplay: '14/05/2004',
        cccdFull: '079204008123',
        cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
        permanentAddress: 'Pleiku, Gia Lai',
        hasTwoSidedCccd: true,
        moveInDateIso: '2026-10-20',
      },
      roomsByCode['P.102'],
    ),
  );

  assert.equal(
    validateAddResidentInput(
      {
        roomCode: 'P.104',
        phone: '0918345774',
        fullName: 'Nguyễn Văn Bình',
        gender: 'Nam',
        birthDateDisplay: '14/05/2004',
        cccdFull: '079204008123',
        cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
        permanentAddress: 'Pleiku, Gia Lai',
        hasTwoSidedCccd: true,
        moveInDateIso: '2026-10-20',
      },
      roomsByCode['P.104'],
    ),
    null,
  );

  assert.ok(validateRemoveResidentInput({ residentId: 'res-2', reason: 'Ngắn' }));
  assert.equal(
    validateRemoveResidentInput({ residentId: 'res-2', reason: 'Đã chuyển chỗ ở khác' }),
    null,
  );
});

test('Mock service add, remove, remind CCCD, and CT01 status updates recalculate room capacity and KPIs', async () => {
  service.reset();
  const initial = await service.getOverview();
  const p104Before = initial.rooms.find((room) => room.roomCode === 'P.104');
  assert.equal(p104Before.currentOccupants, 1);

  // Duplicate resident in same room should be blocked with 422
  await assert.rejects(
    () =>
      service.addResidentToRoom({
        roomCode: 'P.104',
        phone: '0977000331',
        fullName: 'Hoàng Văn Thái',
        gender: 'Nam',
        birthDateDisplay: '15/06/1999',
        cccdFull: '001199004331',
        cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
        permanentAddress: 'Đống Đa, Hà Nội',
        hasTwoSidedCccd: true,
        moveInDateIso: '2026-10-28',
      }),
    { statusCode: 422 },
  );

  const afterAdd = await service.addResidentToRoom({
    roomCode: 'P.104',
    phone: '0935881204',
    fullName: 'Võ Tấn Tài',
    gender: 'Nam',
    birthDateDisplay: '22/08/2003',
    cccdFull: '079203005512',
    cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
    permanentAddress: 'TP. Biên Hòa, Đồng Nai',
    hasTwoSidedCccd: true,
    moveInDateIso: '2026-10-28',
  });
  assert.equal(afterAdd.summary.totalResidentsCount, 43);
  assert.equal(afterAdd.summary.vacantSlotsCount, 5);
  assert.equal(afterAdd.rooms.find((room) => room.roomCode === 'P.104').currentOccupants, 2);

  // Removing a contract holder should be blocked with 422
  const holder = afterAdd.residents.find((item) => item.role === 'contract_holder');
  await assert.rejects(
    () => service.removeResident({ residentId: holder.id, reason: 'Thử gỡ chủ hợp đồng' }),
    { statusCode: 422 },
  );

  // Removing roommate decreases count and frees room slot
  const addedRoommate = afterAdd.residents.find((item) => item.fullName === 'Võ Tấn Tài');
  const afterRemove = await service.removeResident({
    residentId: addedRoommate.id,
    reason: 'Người ở cùng đã chuyển trọ khác',
  });
  assert.equal(afterRemove.summary.totalResidentsCount, 42);
  assert.equal(afterRemove.rooms.find((room) => room.roomCode === 'P.104').currentOccupants, 1);

  // Remind CCCD increments reminder count
  const missingDoc = afterRemove.residents.find(
    (item) => item.cccdVerificationStatus === 'missing',
  );
  const afterRemind = await service.remindCccd(missingDoc.id);
  assert.equal(
    afterRemind.residents.find((item) => item.id === missingDoc.id).reminderSentCount,
    1,
  );

  // Mark registered updates temporary residence status and batchNeededCount
  const batchReady = afterRemind.residents.find(
    (item) => item.residenceStatus === 'ready_for_batch',
  );
  const afterRegister = await service.markResidenceSubmitted(batchReady.id);
  assert.equal(
    afterRegister.residents.find((item) => item.id === batchReady.id).residenceStatus,
    'registered',
  );
  assert.equal(afterRegister.summary.batchNeededCount, 4);
});

test('Mock HTTP handler enforces payload validation, 422 full room guard, 404, and AbortSignal', async () => {
  service.reset();

  await withMockedApiClient(async (api) => {
    const overviewRes = await api.getOverview();
    assert.equal(overviewRes.success, true);
    assert.equal(overviewRes.data.residents.length, 42);

    const abortedController = new AbortController();
    abortedController.abort();
    await assert.rejects(() => api.getOverview(abortedController.signal));

    // Trying to add to full room P.102 returns 422
    await assert.rejects(
      () =>
        api.addResident({
          roomCode: 'P.102',
          phone: '0935881204',
          fullName: 'Võ Tấn Tài',
          gender: 'Nam',
          birthDateDisplay: '22/08/2003',
          cccdFull: '079203005512',
          cccdIssuingAuthority: 'Cục Cảnh sát QLHC về TTXH',
          permanentAddress: 'Đồng Nai',
          hasTwoSidedCccd: true,
          moveInDateIso: '2026-10-28',
        }),
      (err) => err && (err.statusCode === 422 || err.statusCode === 400),
    );

    await assert.rejects(
      () => api.removeResident({ residentId: 'non-existent-id', reason: 'Không tìm thấy cư dân' }),
      (err) => err && err.statusCode === 404,
    );
  });
});
