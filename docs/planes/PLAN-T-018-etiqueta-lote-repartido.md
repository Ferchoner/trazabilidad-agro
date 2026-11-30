# PLAN T-018: Ubicación en la etiqueta de un lote repartido en varias tablas (análisis)

Estado: **implementado; P-43 cerrada por Fernando el 2026-11-30 con la opción C** (tabla de siembra). T-018 aprobada por Fernando al fusionar el PR #14 (2026-11-30).
Origen: ensayo del demo con `/ensayar-demo` del 2026-11-30 (base temporal, datos ficticios del caso Productor A). Se movió la charola `L-0815-C05` de Inv 1 › Sector B › Tabla M2 a Inv 1 › Sector A › Tabla M1. La ficha mostró "Repartido en 2 tablas", pero la vista previa de la etiqueta del lote siguió diciendo solo "Inv 1 › Sector B › Tabla M2".
Decisiones relacionadas: ADR-0023 (etiquetas), ADR-0024 (charolas; un lote puede estar en varias mesas), BR-LOT-11 (la ubicación sale de las transferencias, no de la etiqueta), `PLAN-T-013` §función 8 (contenido de la etiqueta de lote), T-013, T-014.

## 1. Qué pasa hoy

- La etiqueta de lote lleva una sola línea de ubicación: la `location` del lote (`demo/public/app.js:330`, `lotLabelItem`).
- Esa ubicación es la **tabla con más plántulas vivas** del lote: `refreshLotLocation` (`demo/src/domain/projection.ts:154`) la recalcula tras cada movimiento de charolas.
- La pantalla Etiquetas arma la misma línea por otro camino: `labelsData` (`demo/src/domain/labels.ts:62`, campo `location` en la línea 76) con `l.locationId`. Cualquier cambio debe cubrir los dos caminos.
- La ficha sí muestra todas las tablas (`app.js:656`, a partir de `traySummary` en `demo/src/domain/queries.ts:99`).
- El caso semilla ya trae un lote repartido: L-0818 (12 charolas en Inv 2 › B › M2 y 4 en Inv 2 › B › M3). Su etiqueta muestra solo M2. El problema existe desde T-014 sin necesidad de mover nada.

## 2. Por qué importa

- La etiqueta física se queda donde se pega: en el caso Productor A, en la estaca de la mesa (`PLAN-T-014` §2). Si dice una tabla y la charola está en otra, quien la lee en campo recibe un dato falso.
- Incluso sin repartir, **cualquier** movimiento posterior a la impresión deja la etiqueta desactualizada. BR-LOT-11 ya lo asume: la ubicación del lote sale de sus transferencias, no de la etiqueta. La ubicación actual siempre se consulta escaneando el folio, que abre la ficha.
- En el formato R58 (58 × 40 mm) cabe una sola línea corta de ubicación, y la cantidad ya se oculta por falta de espacio.

## 3. Lo que no cambia

- **Eventos guardados:** `LabelPrinted` guarda formato, copias y, si aplica, charolas, pero no el texto de la etiqueta (`projection.ts:767`). Cambiar lo que se imprime no cambia el significado de ningún evento (regla 12).
- **Etiquetas de charola y de tabla:** las de charola no llevan ubicación y la de tabla es la ubicación misma.
- **Proyección:** `lot.locationId` sigue siendo la tabla principal; la usan otras partes de la ficha, como la aplicación sobre "Todo su sector" (`app.js:1440`) y el escaneo de la tabla destino (`app.js:729`).

## 4. Opciones (P-43)

| # | Qué dice la etiqueta | A favor | En contra |
|---|---|---|---|
| A | Todas las tablas actuales: "Inv 1 › A › M1 (1 ch.) · Inv 1 › B › M2 (14 ch.)" | Completa al imprimir | No cabe en 58 mm ni en 80 mm con 3 o más tablas; se desactualiza con el siguiente movimiento |
| B | La tabla principal y cuántas más: "Inv 1 › B › M2 y 1 tabla más" | Corta; avisa que está repartido | Sigue desactualizándose; "y 1 tabla más" no dice cuál |
| C | **La ubicación de siembra**, marcada como tal: "Sembrado en Inv 1 › B › M2" | Es un dato que nunca cambia y siempre es verdad; cabe en todos los formatos; va con "Siembra 17 ago 2026", que ya está en la etiqueta; cumple BR-LOT-11 | La etiqueta deja de decir dónde está hoy el lote (eso lo da el escaneo) |
| D | Sin ubicación | Lo más simple; igual que la etiqueta de charola | Pierde un dato útil al pegar la etiqueta recién sembrada; cambia el criterio de T-013 |

**Recomendación: C.** La etiqueta es papel fijo y la ubicación del lote cambia; solo un dato histórico se mantiene verdadero. Para el lote recién sembrado, C imprime lo mismo que hoy. Si la etiqueta se reimprime tras un movimiento, dice honestamente dónde se sembró, y la ubicación actual se obtiene escaneando.

## 5. Plan de implementación (opción C)

1. **Dominio:** exponer la ubicación de siembra del lote, la primera entrada de `lot.locationHistory`, que fija `LotSown` (`projection.ts:432`). Para un lote planificado sin sembrar, la ubicación planificada o "—".
2. **Datos de la etiqueta:** usar esa ubicación en `labelsData` (`labels.ts`) y en la vista del lote que consume `lotLabelItem` (`app.js:330`), y borrar el uso de `lot.location.path` en la etiqueta.
3. **Plantilla:** `labelHtml` (`app.js:343`) imprime "Sembrado en …" en T100X50, R80 y CARTA. En R58, la ruta corta. No hay que mover estilos si cabe en la línea actual: se comprueba en el ensayo.
4. **Pruebas:**
   - prueba de dominio o API: tras mover una charola, la etiqueta del lote sigue mostrando la ubicación de siembra;
   - L-0818 del caso semilla devuelve su tabla de siembra;
   - un lote movido completo devuelve también su tabla de siembra.
5. **Ensayo:** `/ensayar-demo` con foco en etiquetas: vista previa de los 4 formatos para L-0815 tras mover C05 y para L-0818, y un evento `LabelPrinted` en la ficha.
6. **Documentación:**
   - `PLAN-T-013` §función 8 ("tabla" pasa a "tabla de siembra");
   - `demo/README.md` (sección Etiquetas);
   - nota en ADR-0023 o un ADR nuevo si Fernando lo pide;
   - guía en Word de la carpeta compartida: **PENDIENTE**, responsable Fernando, porque no está en este repositorio (ADR-0020).

## 6. Riesgos

- **Etiquetas ya impresas:** las impresas antes del cambio siguen diciendo la tabla de entonces. No se corrigen solas; el escaneo da la ubicación actual.
- **Productor real:** si un productor real pega la etiqueta del lote en la mesa para localizarlo, pedirá la ubicación actual. Se confirma con el primer productor real (como BR-LOT-11).
- **Producto:** T-123 (charola configurable por productor) hereda esta decisión.
