export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class EntityNotFoundError extends DomainError {
  readonly code = 'ENTITY_NOT_FOUND';

  constructor(entityName: string, identifier: string | number) {
    super(`${entityName} with identifier "${identifier}" was not found`);
  }
}

export class ConflictDomainError extends DomainError {
  readonly code = 'CONFLICT';
}

export class BusinessRuleViolationError extends DomainError {
  readonly code = 'BUSINESS_RULE_VIOLATION';
}

export class UnauthorizedDomainError extends DomainError {
  readonly code = 'UNAUTHORIZED';
}

export class ForbiddenDomainError extends DomainError {
  readonly code = 'FORBIDDEN';
}
