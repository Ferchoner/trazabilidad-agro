import { TraceEvent } from '../domain/types';

/**
 * Lo que los casos de uso necesitan de un almacén de eventos (ADR-0005). Lo cumplen el
 * almacén SQLite del demo local y el del navegador del demo publicado (ADR-0025).
 * Solo agrega; `reset` existe únicamente para "Restablecer datos" del demo (ADR-0021).
 */
export interface EventLog {
  get(id: string): TraceEvent | undefined;
  all(): TraceEvent[];
  count(): number;
  nextDeviceSeq(deviceId: string): number;
  /** Guarda varios eventos de una vez: o se guardan todos o ninguno. */
  append(events: TraceEvent[]): void;
  reset(): void;
}
