import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const migration = readFileSync(
  'drizzle/migrations/0004_scope_staff_role_reads.sql',
  'utf8',
);
const policy = migration.split('DO $$')[0] ?? '';

describe('Staff role assignment read policy', () => {
  it('restricts reads to the owner or authorized staff managers', () => {
    expect(policy).toMatch(/ALTER POLICY role_read ON public\.user_roles/);
    expect(policy).toMatch(/user_id\s*=\s*\(SELECT auth\.uid\(\)\)/);
    expect(policy).toMatch(/OR public\.can_manage\(\(SELECT auth\.uid\(\)\), 'staff'\)/);
    expect(policy).not.toMatch(/USING\s*\(\s*true\s*\)/i);
  });
});