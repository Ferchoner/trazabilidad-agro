---
name: verificar-trazabilidad
description: Comprueba eventos, charolas y proyecciones de inventario de Productor A.
disable-model-invocation: true
---

Operación o regla: $ARGUMENTS

1. Identifica las reglas en `docs/BUSINESS_RULES.md`, los ADR en `docs/DECISIONS.md` y el plan pertinente en `docs/planes/`. Sigue el flujo desde `demo/src/presentation/api.controller.ts` por `demo/src/application/trace.service.ts` hasta el almacén y la proyección. Identifica el evento, el rol y el efecto esperado.
2. Según el cambio, comprueba que mover charolas actualice ubicación sin alterar cantidades, que resiembra dentro del lote conserve el total y que una entrega inválida no deje eventos parciales. Comprueba orden y significado de eventos ya guardados, reconstrucción y reintentos cuando aplique.
3. Desde `demo/`, elige las suites pertinentes. Para una revisión integral usa `npm test -- --runInBand test/charolas.spec.ts test/domain.spec.ts test/event-store.spec.ts test/api.spec.ts`. Para cambios en el caso Productor A incluye `test/seed.spec.ts`.
4. Compara historia e inventario antes y después con datos de prueba. Reporta la regla, el escenario y el resultado observados. Registra por separado lo que quedó pendiente.
