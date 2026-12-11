const test = require('node:test');
const assert = require('node:assert/strict');
const { hasAllowedSignature } = require('../../src/utils/file-signature');

test('PDF, JPEG and PNG signatures are detected', () => {
  assert.equal(hasAllowedSignature(Buffer.from('%PDF-1.7'), 'pdf'), true);
  assert.equal(hasAllowedSignature(Buffer.from([0xff, 0xd8, 0xff, 0xdb]), 'jpeg'), true);
  assert.equal(hasAllowedSignature(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'png'), true);
});

test('incorrect or unsupported signatures are rejected', () => {
  assert.equal(hasAllowedSignature(Buffer.from('not a pdf'), 'pdf'), false);
  assert.equal(hasAllowedSignature(Buffer.from('text'), 'jpeg'), false);
  assert.equal(hasAllowedSignature(Buffer.from('text'), 'exe'), false);
  assert.equal(hasAllowedSignature('not a buffer', 'pdf'), false);
});
