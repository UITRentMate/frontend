import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  MAX_COMPLAINT_ATTACHMENTS,
  isValidComplaintDetailStatus,
  isValidLinkedIncidentStatus,
  normalizeComplaintDetailId,
  isSafeComplaintAttachmentUrl,
  formatComplaintAttachmentSize,
  shouldRetryComplaintDetailQuery,
  resolveComplaintErrorVariant,
  hasNavigableLinkedIncident,
  normalizeComplaintDetailRecord,
  findMockComplaintDetailById,
} from '../src/features/complaint-detail/utils/validation.ts';
import { resolveComplaintStatusNote } from '../src/features/complaint-detail/constants.ts';
import { MOCK_COMPLAINT_DETAILS_BY_ID } from '../src/features/complaint-detail/services/mockData.ts';

assert.strictEqual(MAX_COMPLAINT_ATTACHMENTS, 20);

// 1. ID normalization & dot-segment / BiDi blocking
assert.strictEqual(normalizeComplaintDetailId('  CMP-2027-001  '), 'CMP-2027-001');
assert.strictEqual(normalizeComplaintDetailId('cmp\u0000-2027\n\u202E-001'), 'cmp-2027-001');
assert.strictEqual(normalizeComplaintDetailId('.'), '');
assert.strictEqual(normalizeComplaintDetailId('..'), '');
assert.strictEqual(normalizeComplaintDetailId('   '), '');
assert.strictEqual(normalizeComplaintDetailId(undefined), '');
assert.strictEqual(normalizeComplaintDetailId('x'.repeat(150)).length, 100);

// 2. Status type guards
assert.strictEqual(isValidComplaintDetailStatus('PENDING_RECEPTION'), true);
assert.strictEqual(isValidComplaintDetailStatus('VERIFYING'), true);
assert.strictEqual(isValidComplaintDetailStatus('RESOLVED'), true);
assert.strictEqual(isValidComplaintDetailStatus('UNKNOWN'), false);

assert.strictEqual(isValidLinkedIncidentStatus('NEW'), true);
assert.strictEqual(isValidLinkedIncidentStatus('IN_PROGRESS'), true);
assert.strictEqual(isValidLinkedIncidentStatus('PENDING_INSPECTION'), true);
assert.strictEqual(isValidLinkedIncidentStatus('CLOSED'), true);
assert.strictEqual(isValidLinkedIncidentStatus('OTHER'), false);

// 3. Safe attachment URL validation
assert.strictEqual(isSafeComplaintAttachmentUrl('https://cdn.rentmate.vn/proof.jpg'), true);
assert.strictEqual(isSafeComplaintAttachmentUrl('http://localhost:3000/img.png', true), true);
assert.strictEqual(isSafeComplaintAttachmentUrl('http://localhost:3000/img.png', false), false);
assert.strictEqual(isSafeComplaintAttachmentUrl('http://evil.com/img.png', true), false);
assert.strictEqual(isSafeComplaintAttachmentUrl('https://user:pass@evil.com/img.png'), false);
assert.strictEqual(isSafeComplaintAttachmentUrl('/assets/proof.png'), true);
assert.strictEqual(isSafeComplaintAttachmentUrl('//evil.com/x.png'), false);
assert.strictEqual(isSafeComplaintAttachmentUrl('/\\evil.com/x.png'), false);
assert.strictEqual(isSafeComplaintAttachmentUrl('/\n/evil.com/x.png'), false);
assert.strictEqual(isSafeComplaintAttachmentUrl('/\t/evil.com/x.png'), false);
assert.strictEqual(
  isSafeComplaintAttachmentUrl('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='),
  true
);
assert.strictEqual(isSafeComplaintAttachmentUrl('javascript:alert(1)'), false);
assert.strictEqual(isSafeComplaintAttachmentUrl('data:text/html,<script>alert(1)</script>'), false);
assert.strictEqual(isSafeComplaintAttachmentUrl('data:image/svg+xml,<svg onload=alert(1)/>'), false);
assert.strictEqual(isSafeComplaintAttachmentUrl('vbscript:msgbox(1)'), false);
assert.strictEqual(isSafeComplaintAttachmentUrl(''), false);

// 4. Attachment file size formatter
assert.strictEqual(formatComplaintAttachmentSize(2516582), '2.4 MB');
assert.strictEqual(formatComplaintAttachmentSize(512000), '500 KB');
assert.strictEqual(formatComplaintAttachmentSize(512), '512 B');
assert.strictEqual(formatComplaintAttachmentSize('1.8 MB'), '1.8 MB');
assert.strictEqual(formatComplaintAttachmentSize(-1), 'Không rõ dung lượng');

// 5. Retry policy (4xx never retried)
assert.strictEqual(
  shouldRetryComplaintDetailQuery(0, Object.assign(new Error('not found'), { statusCode: 404 })),
  false
);
assert.strictEqual(
  shouldRetryComplaintDetailQuery(0, Object.assign(new Error('rate limit'), { statusCode: 429 })),
  false
);
assert.strictEqual(
  shouldRetryComplaintDetailQuery(0, Object.assign(new Error('server'), { statusCode: 500 })),
  true
);
assert.strictEqual(
  shouldRetryComplaintDetailQuery(1, Object.assign(new Error('server'), { statusCode: 500 })),
  false
);

// 6. Runtime payload normalizer
assert.throws(() => normalizeComplaintDetailRecord(null));
assert.throws(() => normalizeComplaintDetailRecord([]));
assert.throws(() => normalizeComplaintDetailRecord({ complaintCode: 'CMP-1' }));

const validMock = findMockComplaintDetailById(MOCK_COMPLAINT_DETAILS_BY_ID, 'cmp-2027-001');
assert.ok(validMock);
assert.strictEqual(validMock.complaintCode, 'CMP-2027-001');
assert.strictEqual(
  findMockComplaintDetailById(MOCK_COMPLAINT_DETAILS_BY_ID, '  CMP-2027-001  ')?.id,
  'cmp-2027-001'
);
assert.strictEqual(findMockComplaintDetailById(MOCK_COMPLAINT_DETAILS_BY_ID, 'unknown'), null);

const sanitized = normalizeComplaintDetailRecord({
  id: 'cmp-x',
  complaintCode: 'CMP-X',
  title: '  Sự cố demo  ',
  status: 'INVALID_STATUS',
  viewerRole: 'CO_RESIDENT',
  submittedAt: '10/03/2027 08:00',
  elapsedSinceIncidentLabel: '',
  receiverLabel: '',
  detailedDescription: 'Chi tiết',
  statusNote: '',
  attachments: [
    null,
    { id: '', fileName: 'bad.jpg' },
    {
      id: 'att-1',
      fileName: 'valid.jpg',
      fileSizeLabel: '1.2 MB',
      fileUrl: 'javascript:alert(1)',
    },
    {
      id: 'att-2',
      fileName: 'safe.png',
      fileSizeLabel: '500 KB',
      fileUrl: 'https://cdn.example.com/safe.png',
    },
  ],
  linkedIncident: {
    id: 'inc-1',
    incidentCode: 'INC-1',
    title: 'Vòi nước',
    createdAt: '07/03/2027 08:00',
    status: 'BAD_INC_STATUS',
    roomShortLabel: 'AG-302',
  },
  roomContext: {
    roomId: 'room-1',
    roomLabel: 'AG-302',
    address: 'Q10',
    landlordName: 'An',
  },
});

assert.strictEqual(sanitized.status, 'PENDING_RECEPTION');
assert.strictEqual(sanitized.linkedIncident.status, 'NEW');
assert.strictEqual(sanitized.attachments.length, 2);
assert.strictEqual(sanitized.attachments[0].fileUrl, undefined);
assert.strictEqual(sanitized.attachments[1].fileUrl, 'https://cdn.example.com/safe.png');
assert.strictEqual(sanitized.receiverLabel, 'Quản trị viên hệ thống (Admin) RentMate');

// Empty fileSizeLabel falls back to fileSizeBytes, duplicate IDs dropped, max cap enforced, status notes formatted
const extraAttachments = Array.from({ length: 25 }, (_, idx) => ({
  id: idx === 1 ? 'att-0' : `att-${idx}`,
  fileName: `proof\u202E-${idx}.jpg`,
  fileSizeLabel: '',
  fileSizeBytes: 2516582,
}));
const cappedPayload = normalizeComplaintDetailRecord({
  id: 'cmp-capped',
  complaintCode: 'CMP-CAPPED',
  receiverLabel: 'Admin Đội Vận Hành',
  attachments: extraAttachments,
});
assert.strictEqual(cappedPayload.attachments.length, 19);
assert.strictEqual(cappedPayload.attachments[0].fileSizeLabel, '2.4 MB');
assert.strictEqual(cappedPayload.attachments[0].fileName, 'proof-0.jpg');
assert.match(
  resolveComplaintStatusNote('VERIFYING', '', cappedPayload.receiverLabel),
  /Admin Đội Vận Hành/
);

// Error variant & navigable incident checks
assert.strictEqual(
  resolveComplaintErrorVariant({ hasSession: false, hasValidId: true }),
  'session'
);
assert.strictEqual(
  resolveComplaintErrorVariant({ hasSession: true, hasValidId: true, errorStatusCode: 401 }),
  'session'
);
assert.strictEqual(
  resolveComplaintErrorVariant({ hasSession: true, hasValidId: false }),
  'invalid-id'
);
assert.strictEqual(
  resolveComplaintErrorVariant({ hasSession: true, hasValidId: true, errorStatusCode: 403 }),
  'not-found'
);
assert.strictEqual(
  resolveComplaintErrorVariant({ hasSession: true, hasValidId: true, errorStatusCode: 404 }),
  'not-found'
);
assert.strictEqual(
  resolveComplaintErrorVariant({ hasSession: true, hasValidId: true, errorStatusCode: 500 }),
  'fetch'
);
assert.strictEqual(
  hasNavigableLinkedIncident({
    id: '',
    incidentCode: 'Chưa cập nhật',
    title: 'T',
    createdAt: 'D',
    status: 'NEW',
    roomShortLabel: 'R',
  }),
  false
);
assert.strictEqual(hasNavigableLinkedIncident(validMock.linkedIncident), true);

// 7. Static wiring assertions
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const readProjectFile = (relPath) =>
  fs.readFileSync(path.join(projectRoot, relPath), 'utf8');

const pathsSource = readProjectFile('src/routes/paths.ts');
assert.match(pathsSource, /COMPLAINT_DETAIL:\s*'\/complaint-detail'/);
assert.match(pathsSource, /COMPLAINT_DETAIL_BY_ID:\s*'\/complaints\/:id'/);

const endpointsSource = readProjectFile('src/api/endpoints.ts');
assert.match(endpointsSource, /DETAIL:\s*\(complaintId:\s*string\)\s*=>\s*`\/complaints\/\$\{encodeURIComponent\(complaintId\)\}`/);

const viteEnvSource = readProjectFile('src/vite-env.d.ts');
assert.match(viteEnvSource, /readonly\s+VITE_COMPLAINT_DETAIL_MOCK\?:\s*string/);

const appRoutesSource = readProjectFile('src/routes/AppRoutes.tsx');
assert.match(appRoutesSource, /ComplaintDetailPage/);
assert.match(appRoutesSource, /path:\s*'complaints\/:id'/);

const complaintDetailPageSource = readProjectFile(
  'src/pages/complaint-detail/ComplaintDetailPage.tsx'
);
assert.match(complaintDetailPageSource, /key=\{`\$\{user\?\.id \?\? 'anonymous'\}/);

const complaintDetailFeatureSource = readProjectFile(
  'src/features/complaint-detail/components/ComplaintDetailFeature.tsx'
);
assert.match(complaintDetailFeatureSource, /ROUTES\.CONTRACT_DETAIL_BY_ID\.replace/);

const complaintsFeatureSource = readProjectFile(
  'src/features/complaints/components/ComplaintsFeature.tsx'
);
assert.match(complaintsFeatureSource, /ROUTES\.COMPLAINT_DETAIL_BY_ID\.replace/);

console.log('[PASS] Complaint Detail validation unit tests passed.');
