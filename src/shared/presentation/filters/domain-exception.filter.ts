import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  BusinessRuleViolationError,
  ConflictDomainError,
  DomainError,
  EntityNotFoundError,
  ForbiddenDomainError,
  UnauthorizedDomainError,
} from '../../domain/domain.error.js';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter<DomainError> {
  catch(exception: DomainError, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const statusCode = this.mapStatusCode(exception);

    response.status(statusCode).json({
      statusCode,
      code: exception.code,
      message: exception.message,
    });
  }

  private mapStatusCode(exception: DomainError): HttpStatus {
    if (exception instanceof EntityNotFoundError) {
      return HttpStatus.NOT_FOUND;
    }
    if (exception instanceof ConflictDomainError) {
      return HttpStatus.CONFLICT;
    }
    if (exception instanceof UnauthorizedDomainError) {
      return HttpStatus.UNAUTHORIZED;
    }
    if (exception instanceof ForbiddenDomainError) {
      return HttpStatus.FORBIDDEN;
    }
    if (exception instanceof BusinessRuleViolationError) {
      return HttpStatus.BAD_REQUEST;
    }
    return HttpStatus.BAD_REQUEST;
  }
}
