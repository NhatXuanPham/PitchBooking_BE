import { BaseValueObject } from '../../../../shared/domain/base.value-object.js';
import { BusinessRuleViolationError } from '../../../../shared/domain/domain.error.js';

interface UsernameProps extends Record<string, unknown> {
  value: string;
}

const MIN_USERNAME_LENGTH = 5;
const MAX_USERNAME_LENGTH = 50;
const USERNAME_REGEX = /^[a-z0-9_.-]+$/;

export class Username extends BaseValueObject<UsernameProps> {
  private constructor(props: UsernameProps) {
    super(props);
  }

  static create(raw: string): Username {
    const normalized = raw.trim().toLowerCase();

    if (
      normalized.length < MIN_USERNAME_LENGTH ||
      normalized.length > MAX_USERNAME_LENGTH
    ) {
      throw new BusinessRuleViolationError(
        `Username must be between ${MIN_USERNAME_LENGTH} and ${MAX_USERNAME_LENGTH} characters`,
      );
    }

    if (!USERNAME_REGEX.test(normalized)) {
      throw new BusinessRuleViolationError(
        'Username may only contain letters, numbers, underscores, dots, and hyphens',
      );
    }

    return new Username({ value: normalized });
  }

  get value(): string {
    return this.props.value;
  }

  toString(): string {
    return this.props.value;
  }
}
