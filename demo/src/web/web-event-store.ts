import { TraceEvent } from '../domain/types';
import { EventLog } from '../platform/event-log';

/** Lo mínimo de `localStorage` que usa el almacén; en pruebas, un mapa en memoria. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

const PREFIX = 'trazeed-demo:eventos:';
/**
 * Versión de los datos guardados. Se sube si cambia la semilla o el significado de lo guardado:
 * el navegador descarta lo anterior y vuelve a cargar el caso Productor A.
 */
export const STORAGE_KEY = `${PREFIX}v1`;

/**
 * Almacén de eventos del demo publicado (ADR-0025): los eventos viven en el navegador del
 * visitante, en `localStorage`. Igual que el de SQLite, solo agrega (ADR-0005): no hay forma de
 * editar ni borrar un evento, salvo `reset` de "Restablecer datos" (ADR-0021).
 */
export class WebEventStore implements EventLog {
  /** Cada evento como texto JSON: lo que se entrega es siempre una copia nueva. */
  private rows: string[];
  private readonly ids: Set<string>;

  constructor(
    private readonly storage: KeyValueStorage,
    private readonly key = STORAGE_KEY,
  ) {
    this.discardOldVersions();
    this.rows = this.load();
    this.ids = new Set(this.rows.map((r) => (JSON.parse(r) as TraceEvent).id));
  }

  get(id: string): TraceEvent | undefined {
    if (!this.ids.has(id)) return undefined;
    return this.all().find((e) => e.id === id);
  }

  all(): TraceEvent[] {
    return this.rows.map((r) => JSON.parse(r) as TraceEvent);
  }

  count(): number {
    return this.rows.length;
  }

  nextDeviceSeq(deviceId: string): number {
    let max = 0;
    for (const e of this.all()) if (e.deviceId === deviceId && e.deviceSeq > max) max = e.deviceSeq;
    return max + 1;
  }

  /** Guarda todos o ninguno: un id repetido o un navegador sin espacio no deja nada a medias. */
  append(events: TraceEvent[]): void {
    const fresh = new Set<string>();
    for (const e of events) {
      if (this.ids.has(e.id) || fresh.has(e.id))
        throw new Error(`El evento ${e.id} ya está guardado (ADR-0005).`);
      fresh.add(e.id);
    }
    const next = [...this.rows, ...events.map((e) => JSON.stringify(e))];
    this.persist(next);
    this.rows = next;
    for (const id of fresh) this.ids.add(id);
  }

  /** Solo para "Restablecer datos" del demo. */
  reset(): void {
    this.persist([]);
    this.rows = [];
    this.ids.clear();
  }

  private persist(rows: string[]): void {
    this.storage.setItem(this.key, `{"version":1,"events":[${rows.join(',')}]}`);
  }

  private load(): string[] {
    const text = this.storage.getItem(this.key);
    if (!text) return [];
    try {
      const data = JSON.parse(text) as { version?: number; events?: unknown };
      if (data.version !== 1 || !Array.isArray(data.events)) return [];
      return (data.events as TraceEvent[]).map((e) => JSON.stringify(e));
    } catch {
      // Datos dañados en el navegador: se empieza otra vez con la semilla.
      return [];
    }
  }

  private discardOldVersions(): void {
    const old: string[] = [];
    for (let i = 0; i < this.storage.length; i++) {
      const k = this.storage.key(i);
      if (k && k.startsWith(PREFIX) && k !== this.key) old.push(k);
    }
    for (const k of old) this.storage.removeItem(k);
  }
}

/** `localStorage` en memoria, para pruebas o un navegador que no lo permite. */
export class MemoryStorage implements KeyValueStorage {
  private readonly map = new Map<string, string>();
  get length(): number {
    return this.map.size;
  }
  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}
