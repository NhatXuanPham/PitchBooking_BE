import { describe, expect, it } from 'vitest';
import { BusinessRuleViolationError } from '../../../../shared/domain/domain.error.js';
import { Email } from './email.vo.js';
import { Username } from './username.vo.js';

describe('Email ValueObject', () => {
  it('normalizes whitespace and casing and supports value equality', () => {
    const a = Email.create('  Jane.Doe@Example.COM ');
    const b = Email.create('jane.doe@example.com');

    expect(a.value).toBe('jane.doe@example.com');
    expect(a.toString()).toBe('jane.doe@example.com');
    expect(a.equals(b)).toBe(true);
    expect(a.equals(Email.create('other@example.com'))).toBe(false);
  });

  it('rejects invalid email formats', () => {
    expect(() => Email.create('')).toThrow(BusinessRuleViolationError);
    expect(() => Email.create('not-an-email')).toThrow(
      BusinessRuleViolationError,
    );
    expect(() => Email.create('a@b')).toThrow(BusinessRuleViolationError);
  });
});

describe('Username ValueObject', () => {
  it('normalizes whitespace and casing and supports value equality', () => {
    const a = Username.create('  Jane_Doe-01 ');
    const b = Username.create('jane_doe-01');

    expect(a.value).toBe('jane_doe-01');
    expect(a.toString()).toBe('jane_doe-01');
    expect(a.equals(b)).toBe(true);
  });

  it('rejects too-short or invalid-character usernames', () => {
    expect(() => Username.create('ab')).toThrow(BusinessRuleViolationError);
    expect(() => Username.create('bad user!')).toThrow(
      BusinessRuleViolationError,
    );
  });
});
