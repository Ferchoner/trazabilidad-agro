import configJson from '../../config/productor-a.json';
import { ProducerConfig } from '../domain/types';
import { validateConfig } from '../platform/validate-config';
import { createLocalDemo } from './local-api';
import { KeyValueStorage, MemoryStorage } from './web-event-store';

/**
 * Entrada del demo publicado (ADR-0025). `scripts/build-web.mjs` la compila a `motor.js`, que se
 * carga antes de `app.js`; la interfaz usa `window.trazeedLocal.fetch` en lugar de la red.
 */
const page = globalThis as unknown as {
  localStorage: KeyValueStorage;
  trazeedLocal?: { fetch: (url: string, init?: RequestInit) => Promise<Response> };
};

function browserStorage(): KeyValueStorage {
  try {
    const s = page.localStorage;
    const probe = 'trazeed-demo:prueba';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    // Sin almacenamiento del navegador (modo privado estricto): funciona, pero no se conserva.
    return new MemoryStorage();
  }
}

const config = configJson as unknown as ProducerConfig;
validateConfig(config);
const demo = createLocalDemo({ storage: browserStorage(), config });

page.trazeedLocal = { fetch: demo.api.fetch };
