import { DomainError } from '../domain/errors';
import {
  IdempotencyConflict,
  InputError,
  NotFoundError,
  PermissionError,
} from '../application/trace.service';

/** Error como Problem Details (RFC 9457), como en base-shop. Sin detalles internos al cliente. */
export interface Problem {
  type: 'about:blank';
  title: string;
  status: number;
  detail: string;
  code?: string;
}

/**
 * Traduce un error conocido a Problem Details; `undefined` si no es de la aplicación.
 * Lo usan el filtro de NestJS y el adaptador del navegador (ADR-0025).
 */
export function knownProblem(err: unknown): Problem | undefined {
  const problem = (status: number, title: string, detail: string, code?: string): Problem => ({
    type: 'about:blank',
    title,
    status,
    detail,
    ...(code ? { code } : {}),
  });
  if (err instanceof DomainError) return problem(422, 'Regla de negocio', err.message, err.code);
  if (err instanceof PermissionError) return problem(403, 'Sin permiso', err.message);
  if (err instanceof IdempotencyConflict)
    return problem(409, 'Evento repetido con otro contenido', err.message, 'BR-EVT-02');
  if (err instanceof InputError) return problem(400, 'Datos incompletos', err.message);
  if (err instanceof NotFoundError) return problem(404, err.message, err.message);
  return undefined;
}

export const INTERNAL_PROBLEM: Problem = {
  type: 'about:blank',
  title: 'Error interno',
  status: 500,
  detail: 'Ocurrió un error inesperado.',
};
