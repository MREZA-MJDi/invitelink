const test = require('node:test');
const assert = require('node:assert/strict');
const { validateInvitationPayload } = require('../src/lib/validation');

const valid = {
  title: 'دعوت‌نامه آزمایشی',
  templateId: 'nava-secret-heart-pin',
  style: { templateSlug: 'nava-secret-heart-pin', unlockPin: '2486' },
  galleryUrls: [],
  sections: [{ id: 'cover', enabled: true }],
};

test('accepts a valid premium invitation payload', () => {
  assert.equal(validateInvitationPayload(valid), null);
});

test('rejects template ID mismatch between persisted and rendered template', () => {
  assert.match(validateInvitationPayload({ ...valid, templateId: 'nava-bit-love-mail' }), /شناسه قالب/);
});

test('rejects unknown persisted template IDs', () => {
  assert.match(validateInvitationPayload({ ...valid, templateId: 'nava-not-real' }), /شناسه قالب/);
});

test('rejects unsafe image URL schemes', () => {
  assert.match(validateInvitationPayload({ ...valid, coverUrl: 'javascript:alert(1)' }), /تصویر جلد/);
});

test('rejects unknown premium template slugs', () => {
  assert.match(validateInvitationPayload({ ...valid, style: { templateSlug: 'nava-unknown' } }), /شناسه قالب/);
});

test('rejects malformed demo PIN values', () => {
  assert.match(validateInvitationPayload({ ...valid, style: { ...valid.style, unlockPin: '12ab' } }), /۴ رقم/);
});

test('rejects invalid gallery and oversized content', () => {
  assert.match(validateInvitationPayload({ ...valid, galleryUrls: 'not-an-array' }), /گالری/);
  assert.match(validateInvitationPayload({ ...valid, bodyText: 'x'.repeat(5001) }), /bodyText/);
});

test('rejects publishing states outside the allowlist', () => {
  assert.match(validateInvitationPayload({ ...valid, status: 'admin' }), /وضعیت/);
});
