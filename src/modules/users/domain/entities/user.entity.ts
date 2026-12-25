import { BaseEntity } from '../../../../shared/domain/base.entity.js';
import type { Gender } from '../../../../generated/prisma/enums.js';
import type { RoleCode } from '../constants/role.constants.js';
import type { Email } from '../value-objects/email.vo.js';
import type { Username } from '../value-objects/username.vo.js';

export interface UserProps {
  username: Username;
  email: Email;
  isActive: boolean;
  isEmailVerified: boolean;
  fullName: string | null;
  phoneNumber: string | null;
  address: string | null;
  dateOfBirth: Date | null;
  gender: Gender | null;
  roles: RoleCode[];
  createdAt: Date;
  updatedAt: Date;
}

export class User extends BaseEntity<UserProps, number> {
  private constructor(props: UserProps, id: number) {
    super(props, id);
  }

  static reconstitute(props: UserProps, id: number): User {
    return new User(props, id);
  }

  override get id(): number {
    return this._id as number;
  }

  get username(): Username {
    return this.props.username;
  }

  get email(): Email {
    return this.props.email;
  }

  get isActive(): boolean {
    return this.props.isActive;
  }

  get isEmailVerified(): boolean {
    return this.props.isEmailVerified;
  }

  get fullName(): string | null {
    return this.props.fullName;
  }

  get phoneNumber(): string | null {
    return this.props.phoneNumber;
  }

  get address(): string | null {
    return this.props.address;
  }

  get dateOfBirth(): Date | null {
    return this.props.dateOfBirth;
  }

  get gender(): Gender | null {
    return this.props.gender;
  }

  get roles(): readonly RoleCode[] {
    return this.props.roles;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  hasRole(role: RoleCode): boolean {
    return this.props.roles.includes(role);
  }
}
