# PLAN T-019: Registrar una aplicación sobre una sola tabla desde la ficha del lote

Estado: **aprobado por Fernando el 2026-11-30** con el alcance de este plan; **implementado** (PR #18) y **T-019 aprobada el 2026-11-30** tras el ensayo en navegador (§6).
Origen: ensayo completo de T-014 del 2026-11-30 (`PLAN-T-014` §8). El dominio ya admite una aplicación sobre cualquier ubicación (ADR-0012) y una prueba lo cubre, pero la ficha solo ofrece "Este lote" o "Todo su sector". En el ensayo, la aplicación en una sola tabla solo se pudo registrar por la API.
Decisiones relacionadas: ADR-0012 (labores sobre una ubicación se ligan a los lotes presentes), ADR-0024 (un lote puede estar en varias mesas), P-42 (bloquear solo las charolas tratadas: abierta, para el producto), BR-LAB-02, BR-LAB-03.

## 1. Qué cambia

1. **Opciones de "Sobre":** en "Registrar aplicación" de la ficha, "Sobre" ofrece:
   - "Este lote";
   - una opción por cada tabla donde el lote tiene charolas, con cuántas son suyas;
   - "Todo su sector".
2. **Escaneo:** con "Registrar aplicación" abierto, escanear la etiqueta de una de esas tablas la deja elegida. Es como se trabaja en campo: se aplica en la mesa y se escanea su estaca. Si la tabla escaneada no tiene charolas del lote, se avisa y no se elige.
3. **Aviso:** al elegir una tabla o el sector, aparece a qué lotes alcanza y hasta cuándo no se entregan. Lo calcula el servidor con la misma regla que aplica el evento (`lotsAtLocation`), según la fecha de la operación y el producto.

## 2. Lo que no cambia

- **Eventos:** se guarda el mismo `ApplicationRecorded` sobre una ubicación (regla 12). No hay eventos nuevos ni cambios de payload.
- **Alcance de la regla:** una labor en una tabla alcanza a todo lote con alguna charola ahí (regla conservadora de `PLAN-T-014` §5.2). Bloquear solo las charolas tratadas sigue en P-42.
- **Pantalla Inventario:** no se agrega un registro de labores por tabla sin pasar por un lote. Es un flujo nuevo y se decide aparte.

## 3. Implementación

1. **Dominio:** consulta `laborReach(state, locationId, date, productId?)` en `queries.ts`:
   - devuelve la ubicación, la fecha y los lotes que `lotsAtLocation` alcanzaría, con sus charolas en esa ubicación;
   - si se da el producto, agrega la fecha hasta la que no se entregan (o `null` si su intervalo es desconocido).
2. **API:** `GET /api/locations/:id/reach?date=YYYY-MM-DD&productId=…`. Solo lee: valida la fecha y responde 404 si la ubicación no existe.
3. **Interfaz:** opciones, escaneo y aviso del §1 en `app.js`.
4. **Pruebas:**
   - de dominio: el alcance coincide con lo que liga el evento, incluido un lote repartido;
   - de API: registrar la aplicación en una sola tabla bloquea solo a los lotes con charolas ahí;
   - de API: la consulta responde 404 y 400 con datos inválidos.
5. **Ensayo** en navegador con `/ensayar-demo`. Lo invoca Fernando.

## 4. Criterios de aceptación

- En la ficha de un lote sembrado, "Sobre" ofrece "Este lote", una opción por cada tabla donde el lote tiene charolas y "Todo su sector".
- Con el formulario abierto, escanear una de esas tablas la elige; escanear otra tabla avisa sin elegirla. Con el formulario cerrado, el escaneo de una tabla sigue llevando a "Mover a otra tabla".
- Al elegir una tabla o el sector se ve a qué lotes alcanza y hasta cuándo no se entregan.
- La aplicación en una tabla se guarda como `ApplicationRecorded` sobre esa tabla y bloquea solo a los lotes con charolas ahí.
- `npm run check` en verde, sin debilitar pruebas.

## 5. Riesgos

- **Aviso calculado con el estado de hoy:** el servidor lo calcula con los movimientos registrados hasta hoy. Una captura atrasada de un movimiento puede cambiar el alcance real; el evento siempre se liga con la regla al aplicarse (ADR-0013).
- **Más opciones en el teléfono:** son tantas como tablas tenga el lote; en el caso Productor A, una o dos.

## 6. Cierre (2026-11-30)

Ensayo con `/ensayar-demo` sobre `main`, con base temporal, datos ficticios del caso Productor A y el usuario Jefe de invernadero. Antes se movió la charola L-0817-C01 a Inv 2 › B › M3 para que la tabla tuviera dos lotes.

- **Opciones de "Sobre" en L-0818:** "Este lote", "Tabla M2 (12 de sus charolas)", "Tabla M3 (4 de sus charolas)" y "Todo su sector".
- **Escaneo con el formulario abierto:**
  - INV2-B-M3 elige M3 y avisa que alcanza a L-0817 (1 charola) y L-0818 (4 charolas), sin entregar hasta el 14 dic 2026;
  - INV2-A-M2 avisa que no tiene charolas del lote y no cambia la elección.
- **El aviso se recalcula:**
  - con un producto sin intervalo de seguridad dice que los lotes quedan con advertencia;
  - con la fecha del 1 oct dice que ese día no había lotes en la tabla.
- **Escaneo con el formulario cerrado:** sigue llevando a "Mover a otra tabla".
- **Al guardar:** se registra `ApplicationRecorded` sobre la tabla y solo L-0817 y L-0818 quedan en intervalo de seguridad.
- **Consola:** sin errores.
- **Sin equipo físico:** los escaneos se hicieron con el campo de escaneo, que se comporta como la pistola en modo teclado.
