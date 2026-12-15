import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { createApp } from '../src/bootstrap';
import { FixedClock } from '../src/platform/clock';
import { createLocalDemo } from '../src/web/local-api';
import { MemoryStorage } from '../src/web/web-event-store';
import { config, NOW } from './helpers';

export interface ApiResponse {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
  contentType: string;
}

export interface CallOptions {
  user?: string;
  query?: Record<string, string>;
  body?: unknown;
}

/** Cliente de la API del demo: el mismo caso de prueba corre contra las dos salidas (ADR-0025). */
export interface ApiClient {
  get(path: string, expected: number, options?: CallOptions): Promise<ApiResponse>;
  post(path: string, expected: number, options?: CallOptions): Promise<ApiResponse>;
  close(): Promise<void>;
}

/** Demo local: NestJS por HTTP con supertest. */
export async function nestClient(): Promise<ApiClient> {
  const app: NestExpressApplication = await createApp(
    { databasePath: ':memory:', clock: new FixedClock(NOW) },
    false,
  );
  await app.init();
  const server = app.getHttpServer();
  const call = async (
    method: 'get' | 'post',
    path: string,
    expected: number,
    options: CallOptions = {},
  ) => {
    let req = request(server)[method](path);
    if (options.query) req = req.query(options.query);
    if (options.user !== undefined) req = req.set('x-demo-user', options.user);
    if (options.body !== undefined) req = req.send(options.body as object);
    const res = await req.expect(expected);
    return { status: res.status, body: res.body, contentType: res.headers['content-type'] ?? '' };
  };
  return {
    get: (path, expected, options) => call('get', path, expected, options),
    post: (path, expected, options) => call('post', path, expected, options),
    close: () => app.close(),
  };
}

/** Demo publicado: la API atendida dentro del navegador, con `localStorage` en memoria. */
export async function webClient(): Promise<ApiClient> {
  const { api } = createLocalDemo({
    storage: new MemoryStorage(),
    config,
    clock: new FixedClock(NOW),
  });
  const call = async (
    method: 'GET' | 'POST',
    path: string,
    expected: number,
    options: CallOptions = {},
  ) => {
    const query = options.query ? `?${new URLSearchParams(options.query).toString()}` : '';
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (options.user !== undefined) headers['x-demo-user'] = options.user;
    const res = await api.fetch(`${path}${query}`, {
      method,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
    const body = await res.json();
    if (res.status !== expected)
      throw new Error(`Se esperaba ${expected} y respondió ${res.status}: ${JSON.stringify(body)}`);
    return { status: res.status, body, contentType: res.headers.get('content-type') ?? '' };
  };
  return {
    get: (path, expected, options) => call('GET', path, expected, options),
    post: (path, expected, options) => call('POST', path, expected, options),
    close: async () => undefined,
  };
}
