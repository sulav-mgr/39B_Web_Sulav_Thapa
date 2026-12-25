import test from 'node:test';
import assert from 'node:assert/strict';
import { canAccessView, isAdmin, isStudent } from '../assets/js/utils/access-control.mjs';

test('students can use the student workspace but cannot open administration pages', () => {
  assert.equal(canAccessView('Student', 'dashboard'), true);
  assert.equal(canAccessView('Student', 'browse'), true);
  assert.equal(canAccessView('Student', 'profile'), true);
  assert.equal(canAccessView('Student', 'users'), false);
  assert.equal(canAccessView('Student', 'my-materials'), true);
  assert.equal(canAccessView('Student', 'upload'), true);
  assert.equal(canAccessView('Student', 'review'), false);
  assert.equal(canAccessView('Student', 'subjects'), false);
});

test('administrators can use administration pages but not student-only upload pages', () => {
  assert.equal(canAccessView('Admin', 'dashboard'), true);
  assert.equal(canAccessView('Admin', 'browse'), true);
  assert.equal(canAccessView('Admin', 'profile'), true);
  assert.equal(canAccessView('Admin', 'users'), true);
  assert.equal(canAccessView('Admin', 'review'), true);
  assert.equal(canAccessView('Admin', 'subjects'), true);
  assert.equal(canAccessView('Admin', 'my-materials'), false);
  assert.equal(canAccessView('Admin', 'upload'), false);
  assert.equal(canAccessView('Admin', 'edit-material'), false);
});

test('unknown roles cannot open protected views', () => {
  assert.equal(canAccessView('Guest', 'dashboard'), false);
  assert.equal(canAccessView('Guest', 'review'), false);
  assert.equal(canAccessView(undefined, 'upload'), false);
  assert.equal(canAccessView('Student', 'unknown-view'), false);
  assert.equal(canAccessView('Admin', 'unknown-view'), false);
});

test('role helpers identify only the exact project roles', () => {
  assert.equal(isAdmin('Admin'), true);
  assert.equal(isAdmin('Student'), false);
  assert.equal(isStudent('Student'), true);
  assert.equal(isStudent('Admin'), false);
});
