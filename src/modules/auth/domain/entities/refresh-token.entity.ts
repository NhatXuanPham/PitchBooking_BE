import { BaseEntity } from '../../../../shared/domain/base.entity.js';

export interface RefreshTokenProps {
  userId: number;
  tokenHash: string;
  familyId: string;
  revoked: boolean;
  revokedAt: Date | null;
  usedAt: Date | null;
  expiresAt: Date;
  familyExpiresAt: Date;
  claims: Record<string, unknown> | null;
  createdAt: Date;
}

export class RefreshToken extends BaseEntity<RefreshTokenProps, number> {
  private constructor(props: RefreshTokenProps, id?: number) {
    super(props, id);
  }

  static create(
    props: Omit<RefreshTokenProps, 'revoked' | 'revokedAt' | 'usedAt'> & {
      revoked?: boolean;
      revokedAt?: Date | null;
      usedAt?: Date | null;
    },
  ): RefreshToken {
    return new RefreshToken({
      ...props,
      revoked: props.revoked ?? false,
      revokedAt: props.revokedAt ?? null,
      usedAt: props.usedAt ?? null,
    });
  }

  static reconstitute(props: RefreshTokenProps, id: number): RefreshToken {
    return new RefreshToken(props, id);
  }

  get userId(): number {
    return this.props.userId;
  }

  get tokenHash(): string {
    return this.props.tokenHash;
  }

  get familyId(): string {
    return this.props.familyId;
  }

  get revoked(): boolean {
    return this.props.revoked;
  }

  get revokedAt(): Date | null {
    return this.props.revokedAt;
  }

  get usedAt(): Date | null {
    return this.props.usedAt;
  }

  get expiresAt(): Date {
    return this.props.expiresAt;
  }

  get familyExpiresAt(): Date {
    return this.props.familyExpiresAt;
  }

  get claims(): Record<string, unknown> | null {
    return this.props.claims;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  isExpired(now: Date = new Date()): boolean {
    return now >= this.props.expiresAt || now >= this.props.familyExpiresAt;
  }

  isUsed(): boolean {
    return this.props.usedAt !== null;
  }

  isValid(now: Date = new Date()): boolean {
    return !this.props.revoked && !this.isUsed() && !this.isExpired(now);
  }

  revoke(at: Date = new Date()): void {
    if (!this.props.revoked) {
      this.props.revoked = true;
      this.props.revokedAt = at;
    }
  }
}
