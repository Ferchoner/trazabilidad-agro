import {
  CaptureInput,
  InputError,
  RegisterLotInput,
  TraceService,
} from '../application/trace.service';
import { ProducerConfig } from '../domain/types';
import { Clock, SystemClock } from '../platform/clock';
import { DemoApi } from '../presentation/demo-api';
import { INTERNAL_PROBLEM, knownProblem, Problem } from '../presentation/problem';
import { buildProductorASeed } from '../seed/productor-a';
import { KeyValueStorage, WebEventStore } from './web-event-store';

export interface LocalRequest {
  method?: string;
  headers?: Record<string, string | undefined>;
  /** Cuerpo JSON como texto, igual que lo manda `fetch`. */
  body?: string;
}

export interface LocalResponse {
  status: number;
  contentType: string;
  body: unknown;
}

type Handler = (
  params: string[],
  query: URLSearchParams,
  user: string | undefined,
  body: unknown,
) => unknown;

interface Route {
  method: 'GET' | 'POST';
  pattern: RegExp;
  status: number;
  handler: Handler;
}

const USER_HEADER = 'x-demo-user';
const ONE = '([^/]+)';

/**
 * La API del demo atendida dentro del navegador (ADR-0025): las mismas rutas, códigos y
 * respuestas que `api.controller.ts` de NestJS, sobre la misma `DemoApi`. `test/api.spec.ts`
 * corre los mismos casos contra las dos salidas.
 */
export class LocalApi {
  private readonly routes: Route[];

  constructor(private readonly api: DemoApi) {
    const get = (path: string, handler: Handler): Route => ({
      method: 'GET',
      pattern: new RegExp(`^/api/${path}$`),
      status: 200,
      handler,
    });
    const post = (path: string, status: number, handler: Handler): Route => ({
      method: 'POST',
      pattern: new RegExp(`^/api/${path}$`),
      status,
      handler,
    });
    const opt = (q: URLSearchParams, name: string) => q.get(name) ?? undefined;
    this.routes = [
      get('config', () => api.config()),
      get('summary', () => api.summary()),
      get('catalog', () => api.catalog()),
      get('lots', () => api.lots()),
      get(`lots/${ONE}`, ([id]) => api.lot(id)),
      get('inventory', () => api.inventory()),
      get('losses', () => api.losses()),
      get('dispatches', () => api.dispatches()),
      get('events', (_, q) => api.events(opt(q, 'limit'), opt(q, 'status'))),
      get('labels', () => api.labels()),
      get(`locations/${ONE}/reach`, ([id], q) =>
        api.reach(id, opt(q, 'date'), opt(q, 'productId')),
      ),
      get(`scan/${ONE}`, ([code]) => api.scan(code)),
      get('import-check', () => api.importCheck()),
      post('lots', 201, (_, __, user, body) =>
        api.registerLot(user as string, body as RegisterLotInput),
      ),
      post('events', 201, (_, __, user, body) =>
        api.submit(user as string, body as { events?: CaptureInput[] } & Partial<CaptureInput>),
      ),
      post('admin/reset', 200, (_, __, user) => api.reset(user as string)),
    ];
  }

  /** Atiende una petición como lo haría el servidor del demo local. */
  handle(url: string, request: LocalRequest = {}): LocalResponse {
    const method = (request.method ?? 'GET').toUpperCase();
    const parsed = parseUrl(url);
    try {
      for (const route of this.routes) {
        if (route.method !== method) continue;
        const match = route.pattern.exec(parsed.pathname);
        if (!match) continue;
        const params = match.slice(1).map(decodeParam);
        const body = method === 'POST' ? parseBody(request.body) : undefined;
        const result = route.handler(params, parsed.searchParams, userOf(request), body);
        return {
          status: route.status,
          contentType: 'application/json; charset=utf-8',
          body: result,
        };
      }
      const message = `Cannot ${method} ${parsed.pathname}`;
      return problemResponse({ type: 'about:blank', title: message, status: 404, detail: message });
    } catch (err) {
      const problem = knownProblem(err);
      if (!problem) console.error(err);
      return problemResponse(problem ?? INTERNAL_PROBLEM);
    }
  }

  /** Igual que `fetch` para la interfaz (`api()` de `public/app.js`). */
  fetch = async (url: string, init: RequestInit = {}): Promise<Response> => {
    const headers: Record<string, string> = {};
    new Headers(init.headers).forEach((value, key) => (headers[key] = value));
    const res = this.handle(url, {
      method: init.method,
      headers,
      body: typeof init.body === 'string' ? init.body : undefined,
    });
    return new Response(JSON.stringify(res.body), {
      status: res.status,
      headers: { 'content-type': res.contentType },
    });
  };
}

/** Ruta y consulta de una dirección relativa como `/api/lots?limit=5` (la interfaz no manda otra cosa). */
function parseUrl(url: string): { pathname: string; searchParams: URLSearchParams } {
  const [beforeHash] = url.split('#');
  const q = beforeHash.indexOf('?');
  return q < 0
    ? { pathname: beforeHash, searchParams: new URLSearchParams() }
    : {
        pathname: beforeHash.slice(0, q),
        searchParams: new URLSearchParams(beforeHash.slice(q + 1)),
      };
}

function problemResponse(problem: Problem): LocalResponse {
  return { status: problem.status, contentType: 'application/problem+json', body: problem };
}

function decodeParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new InputError('La dirección no es válida.');
  }
}

function parseBody(text: string | undefined): unknown {
  if (text === undefined || text === '') return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new InputError('El cuerpo de la petición no es JSON válido.');
  }
}

function userOf(request: LocalRequest): string | undefined {
  const headers = request.headers ?? {};
  const key = Object.keys(headers).find((k) => k.toLowerCase() === USER_HEADER);
  return key ? headers[key] : undefined;
}

export interface LocalDemoOptions {
  storage: KeyValueStorage;
  config: ProducerConfig;
  clock?: Clock;
}

/** Arma el demo del navegador: almacén en `localStorage`, casos de uso y API local. */
export function createLocalDemo(options: LocalDemoOptions) {
  const store = new WebEventStore(options.storage);
  const trace = new TraceService(
    store,
    options.config,
    options.clock ?? new SystemClock(),
    buildProductorASeed,
  );
  return { store, trace, api: new LocalApi(new DemoApi(trace)) };
}
