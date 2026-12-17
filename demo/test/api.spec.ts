import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { createApp } from '../src/bootstrap';
import { FixedClock } from '../src/platform/clock';
import { ApiClient, nestClient, webClient } from './api-clients';
import { ids, NOW } from './helpers';

describe('interfaz servida por el demo local', () => {
  let app: NestExpressApplication;

  beforeEach(async () => {
    app = await createApp({ databasePath: ':memory:', clock: new FixedClock(NOW) }, false);
    await app.init();
  });
  afterEach(() => app.close());

  it('sirve la interfaz', async () => {
    const page = await request(app.getHttpServer()).get('/').expect(200);
    expect(page.text).toContain('alt="Trazeed"');
  });

  it('sirve los logos y las fuentes de la marca desde el propio demo (ADR-0026)', async () => {
    const server = app.getHttpServer();
    const logo = await request(server).get('/marca/logo-horizontal.svg').expect(200);
    expect(logo.headers['content-type']).toMatch(/image\/svg\+xml/);
    const font = await request(server).get('/marca/fuentes/quicksand-500.woff2').expect(200);
    expect(font.headers['content-type']).toMatch(/font\/woff2/);
    expect(font.headers['content-security-policy']).toContain("default-src 'self'");
  });

  it('no muestra avisos de demo en la interfaz (ADR-0022)', async () => {
    const page = await request(app.getHttpServer()).get('/').expect(200);
    expect(page.text).not.toMatch(/demo|ficticio/i);
  });
});

// Las mismas pruebas contra el demo local (NestJS) y el publicado (API en el navegador, ADR-0025).
describe.each([
  ['NestJS', nestClient],
  ['navegador', webClient],
])('API del demo (%s)', (_name, makeClient) => {
  let api: ApiClient;

  beforeEach(async () => {
    api = await makeClient();
  });
  afterEach(() => api.close());

  it('da los datos del caso', async () => {
    const s = await api.get('/api/summary', 200);
    expect(s.body).toMatchObject({
      producer: 'Productor A',
      nextFolio: 'L-0822',
      conflicts: 0,
    });
    const lots = await api.get('/api/lots', 200);
    expect(lots.body).toHaveLength(8);
    const detail = await api.get('/api/lots/L-0816', 200);
    expect(detail.body).toMatchObject({ hold: 'EN_CUARENTENA', stageLabel: 'Enraizado' });
    expect(detail.body.history.length).toBeGreaterThan(5);
    const inv = await api.get('/api/inventory', 200);
    expect(inv.body.byLocation[0].quantity).toBe(10270 - 312 - 1900);
    const check = await api.get('/api/import-check', 200);
    expect(check.body.totals).toMatchObject({ rows: 11, errors: 4 });
  });

  it('registra un lote con el usuario elegido', async () => {
    const res = await api.post('/api/lots', 201, {
      user: 'jefe',
      body: {
        varietyId: ids.variety('Festival'),
        plantMaterialId: ids.material('festival-vn'),
        locationId: ids.loc('INV2-B-M1'),
        sow: { trays: 12, cavities: 72, quantity: 860 },
      },
    });
    expect(res.body).toMatchObject({
      folio: 'L-0822',
      lot: { stageLabel: 'Sembrado', currentQty: 860 },
    });
  });

  it('responde Problem Details con la regla incumplida', async () => {
    const res = await api.post('/api/lots', 422, {
      user: 'jefe',
      body: {
        varietyId: ids.variety('Festival'),
        locationId: ids.loc('INV2-B-M1'),
        sow: { trays: 1, cavities: 72, quantity: 100 },
      },
    });
    expect(res.contentType).toContain('application/problem+json');
    expect(res.body).toMatchObject({ status: 422, code: 'BR-LOT-03' });
  });

  it('rechaza sin usuario o sin permiso', async () => {
    await api.post('/api/events', 403, { body: { type: 'LossRecorded' } });
    await api.post('/api/admin/reset', 403, { user: 'campo' });
    await api.post('/api/admin/reset', 200, { user: 'dueno' });
  });

  it('no muestra avisos de demo en los datos (ADR-0022)', async () => {
    const cfg = await api.get('/api/config', 200);
    expect(JSON.stringify(cfg.body)).not.toMatch(/ficticio/i);
    const catalog = await api.get('/api/catalog', 200);
    expect(JSON.stringify(catalog.body)).not.toMatch(/ficticio/i);
  });

  it('resuelve códigos escaneados sin cambiar nada (ADR-0014)', async () => {
    const before = await api.get('/api/summary', 200);
    const lot = await api.get('/api/scan/l-0813', 200);
    expect(lot.body).toMatchObject({ kind: 'lot', folio: 'L-0813', id: ids.lot('L-0813') });
    const table = await api.get('/api/scan/INV1-A-M1', 200);
    expect(table.body).toMatchObject({
      kind: 'location',
      level: 'TABLE',
      id: ids.loc('INV1-A-M1'),
    });
    const tray = await api.get('/api/scan/L-0818-C13', 200);
    expect(tray.body).toMatchObject({ kind: 'tray', folio: 'L-0818', index: 13 });
    const unknown = await api.get('/api/scan/XYZ-123', 200);
    expect(unknown.body).toMatchObject({ kind: 'unknown' });
    await api.get(`/api/scan/${encodeURIComponent('L-08ñ')}`, 400);
    const after = await api.get('/api/summary', 200);
    expect(after.body.events).toBe(before.body.events);
  });

  it('da las charolas del lote con su mapa y las de las etiquetas (ADR-0024)', async () => {
    const lot = await api.get('/api/lots/L-0818', 200);
    expect(lot.body.trayList).toHaveLength(16);
    expect(lot.body.trayList[4].cells).toHaveLength(128);
    expect(lot.body.locations.map((l: { code: string }) => l.code)).toEqual([
      'INV2-B-M2',
      'INV2-B-M3',
    ]);
    const labels = await api.get('/api/labels', 200);
    expect(labels.body.trays.some((t: { code: string }) => t.code === 'L-0818-C16')).toBe(true);
  });

  it('registra la impresión de etiquetas por rol (ADR-0023)', async () => {
    const labels = await api.get('/api/labels', 200);
    expect(labels.body.formats.map((f: { code: string }) => f.code)).toEqual([
      'T100X50',
      'R80',
      'R58',
      'CARTA',
    ]);
    expect(
      labels.body.locations.filter((l: { level: string }) => l.level === 'TABLE'),
    ).toHaveLength(12);
    const print = (user: string, expected: number) =>
      api.post('/api/events', expected, {
        user,
        body: {
          type: 'LabelPrinted',
          entityType: 'lot',
          entityId: ids.lot('L-0813'),
          payload: { format: 'R58', copies: 2 },
        },
      });
    await print('campo', 403);
    await print('oficina', 201);
    const after = await api.get('/api/labels', 200);
    const l0813 = after.body.lots.find((l: { folio: string }) => l.folio === 'L-0813');
    expect(l0813.prints).toMatchObject([
      { format: 'R58', copies: 2, reprint: false, user: 'Encargada de oficina' },
    ]);
  });

  it('una aplicación en una sola tabla bloquea solo a los lotes con charolas ahí (T-019)', async () => {
    await api.post('/api/events', 201, {
      user: 'jefe',
      body: {
        type: 'LotTransferred',
        entityType: 'lot',
        entityId: ids.lot('L-0813'),
        payload: { toLocationId: ids.loc('INV1-B-M1'), trays: ['L-0813-C20'] },
      },
    });
    const reach = await api.get(`/api/locations/${ids.loc('INV1-B-M1')}/reach`, 200, {
      query: { date: '2026-10-19', productId: ids.product('captan') },
    });
    expect(reach.body).toMatchObject({
      code: 'INV1-B-M1',
      until: '2026-11-02',
      lots: [
        { folio: 'L-0813', trays: 1 },
        { folio: 'L-0814', trays: 18 },
      ],
    });
    await api.post('/api/events', 201, {
      user: 'jefe',
      body: {
        type: 'ApplicationRecorded',
        entityType: 'location',
        entityId: ids.loc('INV1-B-M1'),
        payload: { productId: ids.product('captan'), dose: '2 g/L', reason: 'Preventivo' },
      },
    });
    const safety = async (folio: string) => (await api.get(`/api/lots/${folio}`, 200)).body.safety;
    expect(await safety('L-0813')).toMatchObject({ code: 'BR-LAB-03' });
    expect(await safety('L-0814')).toMatchObject({ code: 'BR-LAB-03' });
    expect(await safety('L-0815')).toBeNull();
  });

  it('la consulta de alcance valida la ubicación y la fecha', async () => {
    await api.get('/api/locations/00000000-0000-4000-8000-000000000000/reach', 404, {
      query: { date: '2026-10-19' },
    });
    await api.get(`/api/locations/${ids.loc('INV1-B-M1')}/reach`, 400, {
      query: { date: '19/10/2026' },
    });
    await api.get(`/api/locations/${ids.loc('INV1-B-M1')}/reach`, 400, {
      query: { date: '2026-10-19', productId: 'no-existe' },
    });
  });

  it('responde 404 a un lote o una ruta que no existen', async () => {
    const lot = await api.get('/api/lots/L-9999', 404);
    expect(lot.body).toMatchObject({ status: 404, detail: 'El lote no existe.' });
    await api.get('/api/no-existe', 404);
  });

  it('lista la bitácora de eventos', async () => {
    const res = await api.get('/api/events', 200, { query: { limit: '5' } });
    expect(res.body.events).toHaveLength(5);
    expect(res.body.total).toBeGreaterThan(100);
  });
});
