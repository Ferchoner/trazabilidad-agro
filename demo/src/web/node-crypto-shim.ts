import { sha256Hex } from './sha256';

/**
 * Sustituye a `node:crypto` al compilar el demo para el navegador (ADR-0025, `scripts/build-web.mjs`).
 * Solo cubre lo que usa `platform/ids.ts`: `createHash('sha256')` y `randomUUID()`.
 */
export function createHash(algorithm: string) {
  if (algorithm !== 'sha256') throw new Error(`Algoritmo no disponible: ${algorithm}`);
  let text = '';
  const hash = {
    update(chunk: string) {
      text += chunk;
      return hash;
    },
    digest(encoding: string) {
      if (encoding !== 'hex') throw new Error(`Codificación no disponible: ${encoding}`);
      return sha256Hex(text);
    },
  };
  return hash;
}

/** UUID v4 con el generador criptográfico del navegador. */
export function randomUUID(): string {
  const c = globalThis.crypto;
  if (typeof c.randomUUID === 'function') return c.randomUUID();
  // randomUUID solo existe en contexto seguro; getRandomValues existe siempre.
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
