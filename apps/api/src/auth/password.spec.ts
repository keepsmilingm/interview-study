import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './password';

describe('password helpers', () => {
  it('verifies a password against its salted hash', () => {
    const hash = hashPassword('codex123');

    expect(hash).not.toBe('codex123');
    expect(verifyPassword('codex123', hash)).toBe(true);
    expect(verifyPassword('wrong', hash)).toBe(false);
  });
});
