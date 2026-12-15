import {
  CaptureInput,
  InputError,
  NotFoundError,
  RegisterLotInput,
  TraceService,
} from '../application/trace.service';
import { isIsoDate } from '../domain/dates';
import { checkExcelRows } from '../domain/excel-check';
import { LABEL_FORMATS } from '../domain/label-formats';
import { labelsData, resolveCode, SCAN_CODE_RE } from '../domain/labels';
import {
  dispatchesReport,
  eventView,
  inventoryByLocation,
  inventoryByVariety,
  laborReach,
  listLots,
  locationPath,
  lossesReport,
  lotDetail,
  summary,
} from '../domain/queries';
import { EXCEL_2026_ROWS } from '../seed/excel-2026';

/**
 * Operaciones de la API del demo sin framework. Las expone NestJS (`api.controller.ts`) en el
 * demo local y el adaptador del navegador (`web/local-api.ts`) en el demo publicado (ADR-0025),
 * así las dos salidas responden lo mismo.
 */
export class DemoApi {
  constructor(private readonly trace: TraceService) {}

  config() {
    const c = this.trace.config;
    return {
      producer: c.producer,
      levels: c.levels,
      stages: c.stages,
      roles: Object.fromEntries(Object.entries(c.roles).map(([k, v]) => [k, v.label])),
      users: c.users.map((u) => ({
        ...u,
        permissions: [...new Set(u.roles.flatMap((r) => c.roles[r]?.can ?? []))],
      })),
      lossCauses: c.lossCauses,
      inspectionResults: c.inspectionResults,
      labelFormats: LABEL_FORMATS,
      today: this.trace.today(),
    };
  }

  summary() {
    return summary(this.trace.current, this.trace.config, this.trace.today());
  }

  catalog() {
    const s = this.trace.current;
    return {
      varieties: [...s.varieties.values()],
      materials: [...s.materials.values()].map((m) => ({
        ...m,
        variety: s.varieties.get(m.varietyId)?.name ?? '',
      })),
      products: [...s.products.values()],
      locations: [...s.locations.values()].map((l) => ({
        ...l,
        path: locationPath(s, l.id) || l.name,
        levelLabel: this.trace.config.levels[l.level],
      })),
    };
  }

  lots() {
    return listLots(this.trace.current, this.trace.config, this.trace.today());
  }

  lot(id: string) {
    const s = this.trace.current;
    const lot = s.lots.get(id) ?? s.lots.get(s.folios.get(id.toUpperCase()) ?? '');
    if (!lot) throw new NotFoundError('El lote no existe.');
    return lotDetail(s, lot, this.trace.config, this.trace.today());
  }

  inventory() {
    const s = this.trace.current;
    return {
      byVariety: inventoryByVariety(s, this.trace.config, this.trace.today()),
      byLocation: inventoryByLocation(s, this.trace.config),
    };
  }

  losses() {
    return lossesReport(this.trace.current);
  }

  dispatches() {
    return dispatchesReport(this.trace.current);
  }

  events(limit?: string, status?: string) {
    const s = this.trace.current;
    const max = Math.min(Math.max(Number(limit) || 200, 1), 2000);
    const all = [...s.order]
      .reverse()
      .map((id) => eventView(s, s.events.get(id)!, this.trace.config));
    const filtered = status ? all.filter((e) => e.status === status) : all;
    return { total: filtered.length, events: filtered.slice(0, max) };
  }

  labels() {
    return labelsData(this.trace.current, this.trace.config);
  }

  /** A qué lotes alcanzaría una labor sobre esta ubicación (ADR-0012, T-019). No cambia nada. */
  reach(id: string, date?: string, productId?: string) {
    const s = this.trace.current;
    if (!s.locations.has(id)) throw new NotFoundError('La ubicación no existe.');
    const day = date ?? this.trace.today();
    if (!isIsoDate(day)) throw new InputError('La fecha debe tener el formato AAAA-MM-DD.');
    if (productId !== undefined && !s.products.has(productId))
      throw new InputError('El producto no está en el catálogo.');
    return laborReach(s, id, day, productId);
  }

  /** Qué es un código leído con la pistola o la cámara (ADR-0014). No cambia nada. */
  scan(code: string) {
    if (!SCAN_CODE_RE.test(code)) throw new InputError('El código leído no es válido.');
    return resolveCode(this.trace.current, code);
  }

  importCheck() {
    const names = [...this.trace.current.varieties.values()].map((v) => v.name);
    const rows = checkExcelRows(EXCEL_2026_ROWS, names, this.trace.config);
    return {
      file: 'Control de siembra 2026, hoja Siembras 2026',
      rows,
      totals: {
        rows: rows.length,
        ok: rows.filter((r) => r.result === 'OK').length,
        warnings: rows.filter((r) => r.result === 'ADVERTENCIA').length,
        errors: rows.filter((r) => r.result === 'ERROR').length,
      },
      note: 'La hoja Pedidos no se importa: pedidos y reservas quedan fuera del MVP (BR-ENT-04, P-22).',
    };
  }

  registerLot(user: string, body: RegisterLotInput) {
    if (!body || typeof body !== 'object') throw new InputError('Faltan los datos del lote.');
    const result = this.trace.registerLot(user, body);
    return { ...result, lot: this.lot(result.lotId) };
  }

  submit(user: string, body: { events?: CaptureInput[] } & Partial<CaptureInput>) {
    const inputs = Array.isArray(body?.events)
      ? body.events
      : body?.type
        ? [body as CaptureInput]
        : [];
    return this.trace.submit(user, inputs);
  }

  reset(user: string) {
    this.trace.reset(user);
    return { ok: true };
  }
}
