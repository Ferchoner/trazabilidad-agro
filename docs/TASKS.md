# TASKS

## Estados

- TODO
- IN_PROGRESS
- BLOCKED
- REVIEW
- DONE
- DEFERRED (fuera del MVP)

Las decisiones pendientes (P-xx) están en `PROGRESS.md`. Una tarea BLOCKED indica qué decisión la bloquea. Los casos de uso (UC-xxx) están en `REQUIREMENTS.md`. Ninguna tarea de las secciones 2 y 3 empieza antes de cerrar el Sprint 0.

## 1. Discovery and Architecture (Sprint 0)

| ID | Tarea | Estado | Depende de | Criterios de aceptación |
|---|---|---|---|---|
| T-001 | Definir stack | DONE (hosting con el primer cliente, ADR-0019) | — | Todas las filas de la tabla de stack en `PROJECT.md` con decisión y ADR; ADR-0007 Aceptada |
| T-002 | Definir actores y alcance del MVP | IN_PROGRESS | T-006 | `REQUIREMENTS.md` con actores, módulos, estados, permisos, casos de uso con criterios de aceptación, flujos, errores y RNF; alcance de `PROJECT.md` §3 aprobado |
| T-003 | Aprobar arquitectura | TODO | — | ADR-0009, 0010, 0011, 0012, 0013 y 0015 en estado Aceptada; `ARCHITECTURE.md` y `DOMAIN_MODEL.md` sin PENDIENTE de arquitectura |
| T-004 | Aprobar modelo de datos | TODO | T-003 | `DATABASE.md` con esquema, índices y restricciones; prueba de reconstrucción definida |
| T-005 | Aprobar contratos de la API | TODO | T-003 | `API_SPEC.md` con cada operación: ruta, permiso, request, response, errores e idempotencia |
| T-006 | Resolver contradicciones y ambigüedades | IN_PROGRESS | — | Los 18 huecos de `REQUIREMENTS.md` §10 cerrados con ADR, regla o P-xx con responsable |
| T-007 | Recorrer el kit del consultor con el caso Productor A | DONE | — | Cada documento del kit (Office) aplicado al caso; lista de mejoras a documentos, preguntas y prompts con prioridad; preguntas que faltan para cerrar P-13 a P-24; configuración inicial del productor derivada del diagnóstico (ADR-0015, ADR-0017) |
| T-008 | Prueba técnica en una PC básica | IN_PROGRESS | — | Prototipo desechable que demuestre en la PC mínima: registro idempotente, reconstrucción, captura sin conexión desde teléfono, sincronización entre dos nodos e importación del Excel del Productor A, con tiempos medidos. Antecedente: exploración en Python + SQLite (`spikes/prototipo-python-sqlite`, 12 pruebas). Falta rehacerla con NestJS: mismo código contra PostgreSQL y SQLite, instalación del nodo local en Windows 10 sin compilar, consumo de memoria, sincronización nodo–servidor, reconstrucción con una semana de eventos atrasados (H-02) y bloques de folio por dispositivo (ADR-0010). PC de referencia: 2016, 4 GB, disco mecánico (H-11) |
| T-009 | Definir piloto y KPIs | TODO | T-007 | Operación del piloto acotada; KPIs de `kit_consultor/03` con línea base del Productor A y meta (P-24) |
| T-010 | Crear el repositorio y la CI mínima | IN_PROGRESS | T-001 | Repositorio con esta carpeta (ADR-0020), rama principal protegida y CI que corre pruebas y lint. La CI se activa con el primer proyecto de Node (T-100) |
| T-011 | Llevar a la plataforma los hallazgos del caso Productor A | DONE (aprobada por Fernando el 2026-11-30) | T-007 | H-01 a H-15 en `BUSINESS_RULES.md`, `REQUIREMENTS.md`, `DOMAIN_MODEL.md`, `DATABASE.md`, `SECURITY.md` y ADR, con la decisión de Fernando (2026-10-19) y su origen marcado |

## 2. Fundaciones técnicas (sin lógica de negocio)

| ID | Tarea | Estado | Depende de |
|---|---|---|---|
| T-100 | Proyecto base con configuración validada al arrancar y archivo de configuración por productor (ADR-0015) | TODO | T-001 |
| T-101 | Estructura de módulos y capas, con regla automática de límites | TODO | T-003 |
| T-102 | Almacén de eventos: UUID, huella, idempotencia, estados APLICADO/CONFLICTO/ANULADO | TODO | T-004 |
| T-103 | Proyecciones con aplicación incremental y reconstrucción determinista (ADR-0013) | TODO | T-102 |
| T-104 | Máquina de estados del lote configurable (ADR-0009) | TODO | T-102 |
| T-105 | Sincronización: cola del navegador, nodo a nodo y paquete por archivo | TODO | T-103 |
| T-106 | Respaldo automático, manual y restauración probada en local, y prueba de apagón durante una escritura (H-12; fuera del sitio con el cliente, P-05) | TODO | T-100 |
| T-107 | Infraestructura de pruebas: unitarias, integración con base real, convergencia de dos nodos | TODO | T-100 |
| T-108 | Empaquetado e instalación en Windows sin conocimientos técnicos | TODO | T-001 |
| T-109 | Identidad local: usuarios, roles, permisos, sesiones (P-40) | TODO | T-100 |

## 3. Contextos de negocio

| ID | Tarea | Estado | Depende de |
|---|---|---|---|
| T-120 | Ubicaciones (UC-UBI-01) | TODO | T-103 |
| T-121 | Variedades y material vegetal (UC-CAT-01, 02) | TODO | T-103 |
| T-122 | Lotes: planificar, sembrar, etapas, cancelar (UC-LOT-01 a 03, 07) | TODO | T-104, T-120, T-121 |
| T-123 | Charolas e identificadores (UC-IDE-01, 02) | TODO | T-122 |
| T-124 | Transferencias, pérdidas, división y resiembra con genealogía (UC-LOT-04 a 06, 09) | TODO | T-123 |
| T-125 | Catálogo de productos y labores con intervalo de seguridad (UC-CAT-03, UC-LAB-01, 02) | TODO | T-122 |
| T-126 | Inspección, cuarentena y calidad (UC-CAL-01 a 04) | TODO | T-122 |
| T-127 | Entregas de varios lotes por pedido y cierre (UC-ENT-01, 02) | TODO | T-125, T-126 |
| T-128 | Trazabilidad hacia atrás y hacia adelante (UC-TRZ-01, 02, UC-LOT-08) | TODO | T-124, T-127 |
| T-129 | Reportes, ficha de lote y exportación CSV (UC-REP-01 a 04) | TODO | T-128 |
| T-130 | Importación de Excel con vista previa (UC-INT-01) | TODO | T-122, P-30 |
| T-131 | Etiquetas imprimibles (UC-IDE-03) | TODO | T-123 |
| T-132 | Interfaz de captura para PC y teléfono | TODO | T-105, T-109 |
| T-133 | Conflictos y anulaciones (UC-SYN-04, UC-EVT-01) | TODO | T-105 |

## 4. Kit del consultor

| ID | Tarea | Estado | Depende de |
|---|---|---|---|
| T-300 | Aplicar al kit (Office) las mejoras aprobadas de T-007 | REVIEW (kit v0.2; M-32 se prueba con el primer cliente) | T-007 |
| T-301 | Plantilla de configuración del productor que sale del diagnóstico | REVIEW (Excel 15 y prompt de configuración) | T-007, ADR-0015 |

## 5. Calidad

| ID | Tarea | Estado | Depende de |
|---|---|---|---|
| T-400 | Escenario de aceptación Productor A automatizado (importación, ciclo, brote, recall, conflicto sin conexión) | TODO | T-128, T-130 |
| T-401 | Prueba de rendimiento en la PC mínima con el volumen de P-04 | TODO | T-008, P-04 |
| T-402 | Despliegue del servidor para el primer cliente | DEFERRED (ADR-0019) | P-07 |

## 6. Demo para futuros clientes

No es código de producto (ADR-0021).

| ID | Tarea | Estado | Depende de | Criterios de aceptación |
|---|---|---|---|---|
| T-012 | Demo de lotes, estados e inventario para futuros clientes (plan: `planes/PLAN-T-012-demo.md`) | REVIEW (falta la presentación de Fernando) | ADR-0021 | Arranca en local con NestJS y SQLite con un solo comando y sin Internet, y se abre en el navegador de la misma red; carga el caso Productor A (ficticio; sin aviso en pantalla desde ADR-0022) con sus 2 invernaderos, 4 sectores, 12 mesas, 3 variedades, 2 proveedores y los lotes del Excel 2026; registra un lote nuevo (planificado o sembrado) con folio corto, variedad, material, mesa, charolas, cavidades y fecha de la operación, y rechaza más plántulas que cavidades (BR-LOT-03); cambia etapa solo por transiciones configuradas (ADR-0009), registra pérdida con causa (BR-LOT-05), transferencia de mesa (BR-LOT-11), cuarentena y liberación (BR-CAL-01, 02) y entrega (BR-ENT-01); muestra el estado del lote en sus tres ejes, el inventario por variedad y etapa y por ubicación, y la historia de eventos del lote, sin editar ni borrar eventos; permite regresar a los datos iniciales; pruebas del dominio en verde, incluida la de reconstrucción; guía para el cliente en Word (ADR-0016) |
| T-013 | Demo con aspecto de producto, escáner de código de barras e impresión de etiquetas (plan: `planes/PLAN-T-013-demo-producto-etiquetas.md`) | REVIEW (falta probar con pistola e impresora reales; guía: `planes/PRUEBA-T-013-impresora-ribetec-rt425tt.md`) | T-012, ADR-0014, ADR-0022, ADR-0023 | La interfaz no muestra avisos de demo ni de datos ficticios; inicio de sesión por usuario sin contraseña y Restablecer datos solo en Administración; etiqueta de lote (folio, Code 128, variedad, siembra, tabla, cantidad) y de tabla en cuatro formatos (100 × 50 mm, rollo de 80 mm, rollo de 58 mm, carta); cada impresión es un evento `LabelPrinted` visible en la ficha; el código impreso se decodifica de vuelta al folio; una lectura de pistola en modo teclado abre la ficha del lote, llena el destino de un movimiento, agrega una línea de entrega y llena la tabla al registrar; un código desconocido no cambia nada; la cámara se ofrece solo donde el navegador la soporta; pruebas en verde y recorrido en navegador sin errores de consola ni CSP; guía en Word actualizada |
| T-014 | Demo con inventario y acciones por charola (plan: `planes/PLAN-T-014-demo-charolas.md`) | DONE (aprobada por Fernando el 2026-11-30, tras el ensayo completo) | T-013, ADR-0024 | Cada lote sembrado tiene sus charolas `FOLIO-Cnn` con mesa y cantidades; la ficha del lote muestra sus charolas y el mapa de cavidades; el inventario baja de mesa a lote a charola; se mueven, pierden y entregan charolas elegidas o escaneadas, y la etiqueta de charola se imprime y se lee; un lote puede quedar en varias mesas y una aplicación en una mesa lo alcanza; lo capturado sin charola queda como "sin charola asignada"; al capturar charolas y cavidades la cantidad viene prellenada con el máximo, el máximo queda marcado y la cantidad no lo pasa; los totales del caso no cambian (10,270 / 312 / 1,900 / 8,058); no hay identificador por plántula ni bloque; pruebas en verde, incluida la reconstrucción |
| T-015 | Demo con interruptor de tema claro/oscuro y revisión de ambos temas | DONE (aprobada por Fernando el 2026-11-24) | T-014 | Interruptor accesible (`role="switch"`) en el encabezado y en el inicio de sesión; la elección se guarda en el navegador y sin elección se sigue al sistema; sin parpadeo al cargar y sin romper la CSP; colores de contraste derivados del tema claro (`--border-strong`, `--on-green`, `--on-red`) con texto ≥ 4.5:1 y controles ≥ 3:1; corregidos: notificación de error ilegible en oscuro, botón primario atado al sistema, bordes de campos de bajo contraste, títulos de tarjetas pintados como etiqueta impresa y radios de Registrar lote deformados; la etiqueta impresa sigue en blanco y negro; pruebas en verde y recorrido en navegador en ambos temas sin errores de consola ni CSP |
| T-016 | Finales de línea uniformes en el repositorio | DONE (aprobada por Fernando al fusionar el PR #9, 2026-11-24) | — | `.gitattributes` fija LF en el repositorio y la copia de trabajo (CRLF solo en `.bat` y `.cmd`) y marca los binarios; `.prettierrc` declara `endOfLine: lf`; en Windows con `core.autocrlf=true`, `npm run check` del demo pasa completo, incluido `format:check`; solo cambian los finales de línea: `INICIAR_DEMO.bat` se guarda con LF en el repositorio y se descarga con CRLF; la guía de desarrollo explica cómo refrescar un clon anterior sin perder cambios |
| T-017 | Agente y skills de Claude Code para revisar y ensayar el demo | DONE (aprobada por Fernando al fusionar los PR #12 y #13, 2026-11-30) | T-014 | En `.claude/` quedan el agente `revisor-de-cambios` (solo lectura: Read, Glob, Grep) y las skills `verificar-cambio`, `verificar-trazabilidad` y `ensayar-demo`; las skills solo se ejecutan cuando se invocan (`disable-model-invocation: true`); el ensayo usa una base SQLite nueva en un directorio temporal y nunca la del demo; no se suben secretos ni configuración local (`settings.local.json`); no cambia código, pruebas ni eventos del demo |
| T-018 | Ubicación en la etiqueta de un lote repartido en varias tablas (plan: `planes/PLAN-T-018-etiqueta-lote-repartido.md`) | DONE (aprobada por Fernando al fusionar el PR #14, 2026-11-30) | T-014, ADR-0023, ADR-0024 | La etiqueta de lote no muestra una ubicación falsa cuando el lote está repartido o se movió después de sembrar, con la tabla de siembra ("Sembrado en", P-43, decidida por Fernando el 2026-11-30); el mismo texto sale en la ficha y en la pantalla Etiquetas, en los cuatro formatos y sin desbordar el de 58 mm; `LabelPrinted` y los eventos ya guardados no cambian; pruebas en verde con un lote movido por charola, con L-0818 del caso semilla y con un lote movido completo; ensayo en navegador de la vista previa de los cuatro formatos; `PLAN-T-013` y `demo/README.md` actualizados |
| T-019 | Registrar una aplicación sobre una sola tabla desde la ficha del lote (plan: `planes/PLAN-T-019-aplicacion-en-tabla.md`) | DONE (aprobada por Fernando el 2026-11-30, tras el ensayo en navegador; PR #18) | T-014, ADR-0012 | En la ficha de un lote sembrado, "Sobre" ofrece "Este lote", una opción por cada tabla donde el lote tiene charolas y "Todo su sector"; con el formulario abierto, escanear una de esas tablas la elige y escanear otra avisa sin elegirla; al elegir una tabla o el sector se ve a qué lotes alcanza y hasta cuándo no se entregan, calculado con la misma regla que el evento; la aplicación en una tabla se guarda como `ApplicationRecorded` sobre esa tabla y bloquea solo a los lotes con charolas ahí; no cambian los eventos guardados; pruebas en verde |
| T-020 | Publicar trazeed.com ("Próximamente") y el demo en el hosting estático (plan: `planes/PLAN-T-020-publicar-trazeed-y-demo.md`) | DONE (aprobada por Fernando el 2026-12-14, tras subirlo por FTP y verificarlo en el hosting; PR #21) | T-019, ADR-0025 | `npm run build:web` genera `trazeed/` con "Próximamente" en la raíz y el demo en `demo/`, sin servidor; servido como archivos estáticos en `/trazeed/demo/` el demo funciona completo y guarda los datos en el navegador sin compartirlos; las pruebas de API pasan iguales contra NestJS y contra el adaptador del navegador; la huella del navegador coincide con `node:crypto` y los totales del caso no cambian; la versión local funciona igual; sin errores de consola ni CSP y sin recursos externos; guía de publicación por FTP sin datos de acceso; el repositorio `shplastics` no cambia; `npm run check` en verde |
| T-021 | Aplicar la identidad visual de Trazeed a "Próximamente" y al demo (plan: `planes/PLAN-T-021-identidad-trazeed.md`) | REVIEW (plan aprobado por Fernando el 2026-12-17; implementado en el PR #23; falta su revisión y subirlo por FTP) | T-020, ADR-0026 | "Próximamente" y el demo usan el logo, el icono, los colores y la tipografía Quicksand del manual, en tema claro y oscuro; los SVG son los entregados; las fuentes se sirven del propio sitio, sin recursos externos ni errores de CSP o consola en las dos salidas; texto ≥ 4.5:1 y controles ≥ 3:1 en ambos temas; la etiqueta impresa, los eventos, la API y la semilla no cambian y los totales del caso siguen igual; "Próximamente" sin JavaScript ni enlace al demo; `npm run check` en verde; el repositorio `shplastics` no cambia |
