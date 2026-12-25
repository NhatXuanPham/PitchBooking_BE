import { BaseValueObject } from '../../../../shared/domain/base.value-object.js';
import { BusinessRuleViolationError } from '../../../../shared/domain/domain.error.js';

interface EmailProps extends Record<string, unknown> {
  value: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 255;

export class Email extends BaseValueObject<EmailProps> {
  private constructor(props: EmailProps) {
    super(props);
  }

  static create(raw: string): Email {
    const normalized = raw.trim().toLowerCase();

    if (
      normalized.length === 0 ||
      normalized.length > MAX_EMAIL_LENGTH ||
      !EMAIL_REGEX.test(normalized)
    ) {
      throw new BusinessRuleViolationError('Invalid email address');
    }

    return new Email({ value: normalized });
  }

  get value(): string {
    return this.props.value;
  }

  toString(): string {
    return this.props.value;
  }
}
