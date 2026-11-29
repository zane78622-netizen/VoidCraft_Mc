import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const migration = readFileSync('drizzle/migrations/0005_pause_automatic_founder_provisioning.sql', 'utf8');

describe('Immediate signup Founder safety', () => {
  it('does not grant Founder privileges from an automatically confirmed signup', () => {
    const functionBody = migration.split('$$')[1] ?? '';
    expect(functionBody).toMatch(/RETURN NEW;/);
    expect(functionBody).not.toMatch(/INSERT\s+INTO\s+public\.user_roles/i);
    expect(functionBody).not.toMatch(/UPDATE\s+public\.founder_invites/i);
    expect(migration).toMatch(/REVOKE ALL ON FUNCTION public\.provision_verified_founder\(\) FROM PUBLIC, anon, authenticated/);
  });
});