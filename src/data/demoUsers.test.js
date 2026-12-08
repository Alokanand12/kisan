import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  DEMO_ADMIN_ACCOUNT,
  ensureDemoAdminAccount,
} from './demoUsers.js';

test('adds the demo admin even when another admin account already exists', () => {
  const existingAdmin = {
    id: 'custom-admin',
    email: 'owner@example.com',
    role: 'admin',
  };

  const accounts = ensureDemoAdminAccount([existingAdmin]);

  assert.equal(accounts.length, 2);
  assert.equal(accounts[0], existingAdmin);
  assert.equal(accounts[1].email, DEMO_ADMIN_ACCOUNT.email);
  assert.equal(accounts[1].role, 'admin');
});

test('does not duplicate the demo admin when its email already exists', () => {
  const existingDemoAdmin = {
    ...DEMO_ADMIN_ACCOUNT,
    email: DEMO_ADMIN_ACCOUNT.email.toUpperCase(),
  };

  const accounts = ensureDemoAdminAccount([existingDemoAdmin]);

  assert.equal(accounts.length, 1);
  assert.equal(accounts[0], existingDemoAdmin);
});

test('recovers a non-array stored user list by returning the demo admin account', () => {
  const accounts = ensureDemoAdminAccount({ invalid: true });

  assert.equal(accounts.length, 1);
  assert.equal(accounts[0].email, DEMO_ADMIN_ACCOUNT.email);
});
