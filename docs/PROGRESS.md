# PROJECT PROGRESS

## Current Phase

Sprint 0 — Discovery and Architecture, desde el 2026-10-18 (`SPRINT.md`). Sin código de producto.

## Completed

- [x] Documentación de origen analizada (`analisis/analisis_documentacion.md`)
- [x] Kit del consultor v0.1 en Office (ADR-0002, ADR-0016)
- [x] Alcance operativo y jerarquía de ubicación (ADR-0003)
- [x] Lote como unidad central (ADR-0004)
- [x] Eventos inmutables como fuente de verdad (ADR-0005)
- [x] Offline desde el diseño (ADR-0006)
- [x] Identificación independiente de la tecnología (ADR-0014)
- [x] Esqueleto de gobierno tomado de base-shop (ADR-0018)
- [x] Stack: TypeScript y NestJS (ADR-0007)
- [x] Base de datos híbrida: PostgreSQL en servidor externo, una base por productor, y SQLite en nodo local (ADR-0007, ADR-0008)
- [x] Hosting y servidor se deciden con el primer cliente; mientras tanto, solo entorno local (ADR-0019)
- [x] Un solo repositorio: `Ferchoner/trazabilidad-agro` (ADR-0020)
- [x] Kit recorrido con el caso Productor A (T-007): 33 mejoras aprobadas por Fernando el 2026-10-19
- [x] T-011 Hallazgos H-01 a H-15 del caso Productor A llevados a reglas, casos de uso, modelo, base de datos, seguridad y ADR, con su origen marcado; se confirman con el primer productor real (ADR-0017); aprobada por Fernando el 2026-11-30
- [x] T-014 Demo por charola y mapa de cavidades (ADR-0024): 121 charolas del caso con los mismos totales; ensayo completo en navegador del 2026-11-30 con los 10 criterios cumplidos y reconstrucción idéntica; aprobada por Fernando el 2026-11-30
- [x] T-015 Interruptor de tema claro/oscuro en el demo y revisión de ambos temas; aprobada por Fernando el 2026-11-24
- [x] T-016 Finales de línea uniformes (LF) con `.gitattributes`; `npm run check` del demo pasa completo en Windows; aprobada por Fernando el 2026-11-24
- [x] T-017 Agente `revisor-de-cambios` y skills `verificar-cambio`, `verificar-trazabilidad` y `ensayar-demo` de Claude Code en `.claude/`; el ensayo cierra el proceso de Node de su puerto; aprobada por Fernando el 2026-11-30 (PR #12 y #13)
- [x] T-018 La etiqueta de lote lleva la tabla de siembra ("Sembrado en", P-43); aprobada por Fernando el 2026-11-30 (PR #14)
- [x] T-019 Aplicación sobre una sola tabla desde la ficha del lote: opción por tabla, elección por escaneo y aviso de alcance con la regla del evento; 76 pruebas en verde y ensayo en navegador del 2026-11-30; aprobada por Fernando el 2026-11-30 (PR #18)

## In Progress

- T-002 Actores y alcance del MVP (borrador en `REQUIREMENTS.md`)
- T-006 Contradicciones y ambigüedades (18 huecos mapeados)
- T-008 Prueba técnica: rehacer la exploración en NestJS con PostgreSQL y SQLite
- T-010 Repositorio creado y documentación subida; falta la CI (con T-100) y proteger `main`

## Review

- T-012 Demo para futuros clientes en `demo/`: NestJS 11 y SQLite local con los datos ficticios del Productor A; 33 pruebas en verde y recorrido en navegador de PC y teléfono. Guía en Word en la carpeta compartida (`demo/`). Siguiente paso: Fernando lo presenta y se decide si va a un hosting (ADR-0021).
- T-013 Demo con aspecto de producto, escáner e impresión de etiquetas: 45 pruebas en verde (33 antes); recorrido en navegador con pistola simulada; las etiquetas impresas a PDF se leen con un decodificador independiente. Falta probar con pistola e impresora reales. Guía de prueba para la Ribetec RT-425 TT en `planes/PRUEBA-T-013-impresora-ribetec-rt425tt.md`.
- T-021 Identidad visual de Trazeed en "Próximamente" y el demo (ADR-0026, PR #23): logos, paleta y Quicksand en tema claro y oscuro; 113 pruebas en verde (incluida una de contraste de colores) y recorrido en navegador de la carpeta estática y del demo local sin errores de consola ni CSP. Falta que Fernando lo revise y lo suba por FTP.
- T-300 Kit v0.2 con las 33 mejoras aplicadas: Word 00 a 06 y 09 regenerados desde sus fuentes, nuevos Word 11 (acta de arranque), 12 (ficha de oportunidad), 13 (prueba de trazabilidad) y 14 (borrador de confidencialidad, requiere revisión legal), Excel 05, 07, 08 y 10 ajustados y presentación corregida. La v0.1 queda en `kit_consultor/versiones_anteriores/v0.1/`. M-32 (prompt del informe) se prueba con el primer cliente.
- T-301 Plantilla Excel 15 "Configuración del productor" y prompt de configuración v1 en `AI_WORKFLOW.md`.

## Next

- Aprobar las ADR en estado Propuesta (T-003)

## Fuera del MVP

Pedidos y reservas (Fase 4), insumos (Fase 3), conectores ERP/SAP (Fase 5), RFID/IoT (Fase 6).

## Blocked

Nada bloqueado.

## Pending Decisions

### Stack e infraestructura

| ID | Decisión | Bloquea | Responsable |
|---|---|---|---|
| P-04 | Navegadores mínimos, volumen por temporada y usuarios simultáneos. La PC de referencia ya está fijada: 2016, Windows 10, 4 GB, disco mecánico (H-11, `REQUIREMENTS.md` §9) | T-401 | Fernando / primer cliente |
| P-06 | HTTPS en la red local para PWA instalable y cámara como lector | T-132 | Equipo |
| P-08 | Conexión nodo local–servidor: autenticación del nodo y frecuencia de sincronización (TLS y dominio, con el cliente) | T-105 | Equipo |

### Se deciden con el primer cliente (ADR-0019)

No bloquean el Sprint 0.

| ID | Decisión |
|---|---|
| P-05 | Respaldo fuera del sitio y procedimiento de restauración en el servidor |
| P-07 | Proveedor del servidor externo, región, tamaño y costo mensual |

### Dominio (se confirman con cada productor, doc 02 del kit)

| ID | Decisión | Bloquea |
|---|---|---|
| P-10 | Estado del lote en tres ejes (ADR-0009) | T-104 |
| P-11 | Tamaño del bloque de folios por dispositivo y qué hacer si se agota sin conexión (ADR-0010) | T-122 |
| P-12 | Resolución de conflictos: quién y cómo (ADR-0013) | T-133 |
| P-13 | Resiembra con plántula de otra variedad (la mezcla de lotes ya se resolvió con BR-CHA-04) | T-124 |
| P-14 | Trazabilidad a nivel lote, charola o ambos; etiquetado de charolas | T-123 |
| P-15 | Fusión de lotes, trasplante y cambio de charola | T-124 |
| P-16 | Unidad de conteo de plántula | T-122 |
| P-17 | Criterios de paso entre etapas | T-104 |
| P-18 | Matriz de permisos: liberación, anulación, calidad | T-109 |
| P-19 | Normativa y certificaciones (SENASICA, GlobalG.A.P., exportación) | T-125 |
| P-20 | Origen del material vegetal y certificado fitosanitario | T-121 |
| P-21 | Reconciliación inventario operativo vs. financiero | Fase 4 |
| P-23 | Reportes mínimos del MVP (ya incluye la ficha de lote, UC-REP-04) | T-129 |
| P-24 | KPIs del piloto y metas | T-009 |

### API e integración

| ID | Decisión | Bloquea |
|---|---|---|
| P-30 | Importación: plantilla nuestra o mapear el Excel de cada productor | T-130 |
| P-31 | Prefijo, versionado y formato de errores de la API | T-005 |
| P-32 | Idioma de código y nombres técnicos (propuesta: inglés, como base-shop; interfaz en español) | T-101 |

### Seguridad

| ID | Decisión | Bloquea |
|---|---|---|
| P-40 | Autenticación local (PIN o contraseña) y clave de sincronización | T-109 |
| P-41 | Datos personales: aviso y conservación | T-127 |
| P-42 | Una aplicación en una mesa: bloquear la entrega de todo el lote con alguna charola ahí (lo que hace el demo, ADR-0024) o solo de las charolas tratadas | T-123 |
| P-44 | Demo publicado (ADR-0025): mostrar o no una línea discreta de "datos de ejemplo" en el inicio de sesión, ya que el prospecto lo abre sin consultor (ADR-0022 la quitó para presentaciones) | T-020 |
| P-46 | Logotipo horizontal de Trazeed para encabezados: el manual solo trae la versión vertical. Mientras el diseñador no entregue una, se arma con el icono y la palabra tomada del SVG del logo (ADR-0026) | T-021 |

### Decisiones cerradas

| ID | Decisión | Cierre |
|---|---|---|
| P-01 | Stack | TypeScript y NestJS (ADR-0007), 2026-10-18 |
| P-03 | Despliegue y motor | Híbrido: servidor PostgreSQL con una base por productor y nodo local SQLite (ADR-0007, ADR-0008), 2026-10-19 |
| P-02 | Repositorio | Uno solo: `Ferchoner/trazabilidad-agro` en GitHub (ADR-0020), 2026-10-19 |
| P-09 | Demo para futuros clientes | NestJS local en `demo/`, sin hosting hasta presentarlo (ADR-0021), 2026-10-19; publicado en el hosting estático como página que corre en el navegador (ADR-0025), 2026-12-14 |
| P-43 | Ubicación en la etiqueta de lote | La tabla de siembra ("Sembrado en"; planificado: "Planificado en"), opción C de `planes/PLAN-T-018-etiqueta-lote-repartido.md`; la ubicación actual se consulta escaneando. Decidido por Fernando el 2026-11-30 |
| P-22 | Reservas y pedidos | Reservas en Fase 4 (BR-ENT-04); una entrega puede tener varios lotes por pedido (BR-ENT-02), 2026-10-19 |
| P-45 | Dominio de trazeed | Sin dominio propio en el hosting por el costo adicional: `trazeed.com` sigue redirigiendo a `shplastics.com.mx/trazeed/` y el demo se muestra en `shplastics.com.mx/trazeed/demo/`. Decidido por Fernando el 2026-12-14 |

## Notas

- El demo (T-012) usa `node:sqlite`, el SQLite que trae Node.js 24: se instala en Windows sin compilar nada. Es evidencia para la consecuencia de ADR-0007 que revisa T-008, no una decisión del producto.

- La exploración técnica (`spikes/prototipo-python-sqlite`) se hizo antes de abrir el Sprint 0. Aporta evidencia para ADR-0007, ADR-0010 y ADR-0013 (encontró el problema de orden con eventos de la misma hora) y no es código de producto.
