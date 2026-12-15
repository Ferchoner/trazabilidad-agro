import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Response } from 'express';
import { INTERNAL_PROBLEM, knownProblem, Problem } from './problem';

/** Errores como Problem Details (RFC 9457), como en base-shop. Sin detalles internos al cliente. */
@Catch()
export class ProblemFilter implements ExceptionFilter {
  private readonly logger = new Logger('API');

  catch(err: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    let problem: Problem | undefined = knownProblem(err);
    if (!problem && err instanceof HttpException) {
      problem = {
        type: 'about:blank',
        title: err.message,
        status: err.getStatus(),
        detail: err.message,
      };
    }
    if (!problem) {
      this.logger.error(err instanceof Error ? err.stack : String(err));
      problem = INTERNAL_PROBLEM;
    }
    res.status(problem.status).type('application/problem+json').json(problem);
  }
}
