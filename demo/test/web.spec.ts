import { execFileSync } from 'node:child_process';
import { createHash, webcrypto } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { summary } from '../src/domain/queries';
import { TraceEvent } from '../src/domain/types';
import { FixedClock } from '../src/platform/clock';
import { canonicalJson } from '../src/platform/ids';
import { buildProductorASeed } from '../src/seed/productor-a';
import { createLocalDemo } from '../src/web/local-api';
import { createHash as shimHash, randomUUID } from '../src/web/node-crypto-shim';
import { sha256Hex } from '../src/web/sha256';
import { MemoryStorage, STORAGE_KEY, WebEventStore } from '../src/web/web-event-store';
import { config, ids, makeService, NOW, snapshot } from './helpers';

const nodeSha = (text: string) => createHash('sha256').update(text).digest('hex');

describe('huella SHA-256 del navegador (ADR-0025, regla 12)', () => {
  it('da lo mismo que node:crypto en textos de todos los tamaños', () => {
    const texts = [
      '',
      'abc',
      'a'.repeat(55),
      'a'.repeat(56),
      'a'.repeat(64),
      'x'.repeat(1000),
      'Plántula ñandú 🍓 cuarentena',
    ];
    for (const t of texts) expect(sha256Hex(t)).toBe(nodeSha(t));
    expect(shimHash('sha256').update('abc').digest('hex')).toBe(nodeSha('abc'));
  });

  it('da la misma huella e id a cada evento del caso', () => {
    const seed = buildProductorASeed(config);
    for (const e of seed) expect(sha256Hex(canonicalJson(e))).toBe(nodeSha(canonicalJson(e)));

    let fromShim: TraceEvent[] = [];
    jest.isolateModules(() => {
      jest.doMock('node:crypto', () => require('../src/web/node-crypto-shim'));
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { buildProductorASeed: build } = require('../src/seed/productor-a');
      fromShim = build(config);
    });
    jest.dontMock('node:crypto');
    expect(fromShim.map((e) => [e.id, e.hash])).toEqual(seed.map((e) => [e.id, e.hash]));
  });

  it('genera UUID v4', () => {
    expect(randomUUID()).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});

describe('almacén de eventos del navegador', () => {
  const seed = buildProductorASeed(config);

  it('conserva los eventos al recargar y no se pueden editar', () => {
    const storage = new MemoryStorage();
    const store = new WebEventStore(storage);
    store.append(seed);
    const copy = store.all();
    (copy[0].payload as Record<string, unknown>).cambiado = true;
    expect(store.get(seed[0].id)).toEqual(seed[0]);

    const reopened = new WebEventStore(storage);
    expect(reopened.all().map((e) => e.id)).toEqual(seed.map((e) => e.id));
    expect(reopened.get(seed[0].id)).toEqual(seed[0]);
    expect(reopened.count()).toBe(seed.length);
  });

  it('guarda todo o nada', () => {
    const storage = new MemoryStorage();
    const store = new WebEventStore(storage);
    const [a, b] = seed;
    expect(() => store.append([a, a])).toThrow();
    expect(store.count()).toBe(0);
    store.append([a]);
    expect(() => store.append([b, a])).toThrow(/ya está guardado/);
    expect(store.count()).toBe(1);

    const full = new MemoryStorage();
    const fullStore = new WebEventStore(full);
    full.setItem = () => {
      throw new Error('QuotaExceededError');
    };
    expect(() => fullStore.append([a])).toThrow(/Quota/);
    expect(fullStore.count()).toBe(0);
  });

  it('cuenta la secuencia por dispositivo', () => {
    const store = new WebEventStore(new MemoryStorage());
    store.append(seed);
    const device = seed[seed.length - 1].deviceId;
    const max = Math.max(...seed.filter((e) => e.deviceId === device).map((e) => e.deviceSeq));
    expect(store.nextDeviceSeq(device)).toBe(max + 1);
    expect(store.nextDeviceSeq('otro')).toBe(1);
  });

  it('descarta datos de otra versión o dañados', () => {
    const storage = new MemoryStorage();
    storage.setItem('trazeed-demo:eventos:v0', '{"version":1,"events":[]}');
    storage.setItem('tema', 'dark');
    storage.setItem(STORAGE_KEY, '{no es json');
    const store = new WebEventStore(storage);
    expect(store.count()).toBe(0);
    expect(storage.getItem('trazeed-demo:eventos:v0')).toBeNull();
    expect(storage.getItem('tema')).toBe('dark');
  });
});

describe('demo publicado contra demo local', () => {
  const register = {
    varietyId: ids.variety('Festival'),
    plantMaterialId: ids.material('festival-vn'),
    locationId: ids.loc('INV2-B-M1'),
    sow: { trays: 12, cavities: 72, quantity: 860 },
  };

  it('reconstruye el mismo estado con la misma captura', () => {
    const local = makeService();
    const web = createLocalDemo({
      storage: new MemoryStorage(),
      config,
      clock: new FixedClock(NOW),
    });
    expect(snapshot(web.trace.current)).toBe(snapshot(local.service.current));
    const s = summary(web.trace.current, config, '2026-10-19');
    expect([s.sown, s.lost, s.dispatched, s.plantsInGreenhouse]).toEqual([10270, 312, 1900, 8058]);

    local.service.registerLot('jefe', register);
    web.trace.registerLot('jefe', register);
    const lotWeb = web.trace.current.lots.get(web.trace.current.folios.get('L-0822')!)!;
    const lotLocal = local.service.current.lots.get(local.service.current.folios.get('L-0822')!)!;
    expect(lotWeb.currentQty).toBe(lotLocal.currentQty);
    expect(web.trace.rebuildFromStore().lots.size).toBe(local.service.rebuildFromStore().lots.size);
  });

  it('lo capturado sigue ahí al recargar y "Restablecer datos" vuelve al caso', () => {
    const storage = new MemoryStorage();
    const clock = new FixedClock(NOW);
    const first = createLocalDemo({ storage, config, clock });
    first.trace.registerLot('jefe', register);

    const reloaded = createLocalDemo({ storage, config, clock });
    expect(reloaded.trace.current.folios.has('L-0822')).toBe(true);
    expect(snapshot(reloaded.trace.current)).toBe(snapshot(first.trace.current));

    reloaded.trace.reset('dueno');
    const again = createLocalDemo({ storage, config, clock });
    expect(again.trace.current.folios.has('L-0822')).toBe(false);
    expect(snapshot(again.trace.current)).toBe(snapshot(makeService().service.current));
  });
});

describe('carpeta para el hosting estático (npm run build:web)', () => {
  const out = mkdtempSync(join(tmpdir(), 'trazeed-'));
  const site = join(out, 'trazeed');
  const demo = join(site, 'demo');

  beforeAll(() => {
    execFileSync(
      process.execPath,
      [join(__dirname, '..', 'scripts', 'build-web.mjs'), '--out', out],
      {
        stdio: 'pipe',
      },
    );
  }, 60_000);

  it('pone "Próximamente" en la raíz y el demo en demo/', () => {
    const home = readFileSync(join(site, 'index.html'), 'utf8');
    expect(home).toContain('Próximamente');
    expect(home).not.toMatch(/href="demo/);
    for (const f of ['estilos.css', '.htaccess']) expect(existsSync(join(site, f))).toBe(true);
    for (const f of [
      'index.html',
      'app.js',
      'estilos.css',
      'tema.js',
      'codigo128.js',
      'escaner.js',
      'motor.js',
    ])
      expect(existsSync(join(demo, f))).toBe(true);
  });

  it('copia los logos y las fuentes de la marca a las dos páginas, sin el LEEME (ADR-0026)', () => {
    for (const dir of [site, demo]) {
      for (const f of [
        'favicon.svg',
        'logo-color.svg',
        'logo-color-oscuro.svg',
        'logo-horizontal.svg',
        'logo-horizontal-oscuro.svg',
        'fuentes/quicksand-500.woff2',
        'fuentes/OFL.txt',
      ])
        expect(existsSync(join(dir, 'marca', f))).toBe(true);
      expect(existsSync(join(dir, 'marca', 'LEEME.md'))).toBe(false);
    }
  });

  it('carga el motor antes de la interfaz, con CSP y fuera de buscadores', () => {
    const html = readFileSync(join(demo, 'index.html'), 'utf8');
    expect(html.indexOf('motor.js')).toBeGreaterThan(0);
    expect(html.indexOf('motor.js')).toBeLessThan(html.indexOf('app.js'));
    expect(html).toContain('http-equiv="Content-Security-Policy"');
    expect(html).toContain('name="robots" content="noindex, nofollow"');
  });

  it('no usa recursos externos', () => {
    const files = [
      join(site, 'index.html'),
      join(site, 'estilos.css'),
      join(demo, 'index.html'),
      join(demo, 'estilos.css'),
      join(demo, 'motor.js'),
    ];
    for (const f of files) {
      const text = readFileSync(f, 'utf8').replaceAll('http://www.w3.org/2000/svg', '');
      expect({ f, urls: text.match(/https?:\/\/[^\s"')]+/g) ?? [] }).toEqual({ f, urls: [] });
    }
    expect(readFileSync(join(demo, 'motor.js'), 'utf8')).not.toMatch(/require\(|node:/);
  });

  it('el motor atiende la API dentro de un navegador sin servidor', async () => {
    type Page = {
      trazeedLocal?: { fetch: (url: string, init?: RequestInit) => Promise<Response> };
    };
    const page: Page & Record<string, unknown> = {
      localStorage: new MemoryStorage(),
      crypto: webcrypto,
      TextEncoder,
      URL,
      URLSearchParams,
      Headers,
      Response,
      console,
    };
    page.window = page;
    runInNewContext(readFileSync(join(demo, 'motor.js'), 'utf8'), page);
    const res = await page.trazeedLocal!.fetch('/api/summary', {
      headers: { 'x-demo-user': 'jefe' },
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ producer: 'Productor A', sown: 10270, lost: 312 });
    const saved = JSON.parse((page.localStorage as MemoryStorage).getItem(STORAGE_KEY)!);
    expect(saved.events.map((e: TraceEvent) => e.hash)).toEqual(
      buildProductorASeed(config).map((e) => e.hash),
    );
  });
});
