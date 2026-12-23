# Demo para futuros clientes (T-012, T-013, ADR-0021, ADR-0022, ADR-0023)

Demo de lotes, estados e inventario con los **datos ficticios del caso Productor A** (ADR-0017). Es material de ventas, **no es código de producto**: su código no se copia a `apps/` ni a `packages/` sin pasar por T-101. Tiene dos salidas del mismo código: la local con NestJS y SQLite (ADR-0021) y la publicada en `shplastics.com.mx/trazeed/demo/`, que corre en el navegador (ADR-0025, más abajo).

Planes aprobados: `docs/planes/PLAN-T-012-demo.md` y `docs/planes/PLAN-T-013-demo-producto-etiquetas.md`.

En pantalla no se ve ningún aviso de demo ni de datos ficticios (ADR-0022): quien lo presenta aclara que los datos son del caso ficticio Productor A. Guía para presentarlo (Word): carpeta compartida del proyecto, `demo/Guía del demo - Productor A.docx`.

## Arrancar

Requisito: Node.js 24 (ADR-0007). No se compila nada: SQLite viene con Node.js (`node:sqlite`).

```bash
cd demo
npm install          # solo la primera vez, con Internet
npm start            # compila y abre http://127.0.0.1:3000
```

En Windows: doble clic en `INICIAR_DEMO.bat`.

- Sin Internet una vez instalado.
- Para abrirlo desde un teléfono o tablet de la misma red: `HOST=0.0.0.0 npm start` y abrir `http://<IP de la laptop>:3000`. No hay PIN (P-40): solo en una red de confianza.
- La base queda en `demo/data/demo.sqlite` (fuera de Git). Otra ruta: `DEMO_DB=...`. Otro puerto: `PORT=...`.
- Al abrir se elige el usuario (inicio de sesión sin contraseña, P-40).
- Tema claro u oscuro: el interruptor del encabezado (y del inicio de sesión) lo cambia y se recuerda en ese navegador; sin elegir, sigue al sistema. Es una preferencia de vista, no un evento (T-015).
- "Restablecer datos" (pantalla Administración, solo Administrador) recarga el caso Productor A. Una base creada con una versión anterior conserva sus datos hasta restablecerla.

## Etiquetas y lector de códigos (ADR-0014, ADR-0023)

- Etiquetas de lote (código = folio), de charola (código = `L-0818-C05`, ADR-0024) y de tabla (código = `INV1-A-M1`) con Code 128, generadas en el navegador sin Internet.
- La etiqueta de lote lleva la tabla de siembra ("Sembrado en …"; si el lote está planificado, "Planificado en …"), no la ubicación actual: el papel se queda donde se pegó y el lote se mueve o se reparte por charolas. La ubicación actual se consulta escaneando el folio (P-43, T-018).
- Formatos: térmica 100 × 50 mm, rollo térmico de 80 mm (80 × 50), rollo térmico de 58 mm (58 × 40) y hoja carta con 10 etiquetas de 4 × 2 pulgadas. Se imprime con el diálogo del sistema: elegir la impresora, márgenes "Ninguno" y escala 100 %. En una térmica, el tamaño de papel del controlador debe coincidir con el formato.
- Cada impresión queda como evento `LabelPrinted` en la historia del lote; las de varias charolas de un lote van en un solo evento.
- Pistola USB o Bluetooth en modo teclado (con Enter al final): funciona en cualquier pantalla sin instalar nada. Lote → abre su ficha; charola → abre su mapa de cavidades; en la ficha, charola del lote → la marca para mover o imprimir y tabla → destino del movimiento (con "Registrar aplicación" abierto, la tabla sobre la que se aplica); en Registrar lote, tabla → ubicación; en Entregas, charola → se suma con sus plántulas a la línea de su lote, y lote → nueva línea; en Etiquetas, lo agrega a la impresión. Sin pistola, el código se escribe en "Escanear o escribir código" y Enter.
- Cámara: solo en navegadores con lector de códigos (Chrome o Edge en Android y macOS) y en contexto seguro (`127.0.0.1` o HTTPS, P-06).

- Aplicación sobre una sola tabla: en la ficha, "Registrar aplicación" ofrece el lote, cada tabla donde el lote tiene charolas y todo su sector. Con el formulario abierto, escanear la etiqueta de la tabla la elige, y antes de guardar se ve a qué lotes alcanza y hasta cuándo no se entregan (ADR-0012, T-019).

## Publicado en el hosting estático (T-020, ADR-0025)

```bash
npm run build:web    # genera dist-web/trazeed/: "Próximamente" (../sitio) y el demo en demo/
```

- El hosting de shplastics solo sirve archivos, así que el demo publicado no usa NestJS: `motor.js` lleva el mismo dominio, casos de uso y semilla, y atiende la API dentro del navegador (`src/web/local-api.ts`). `app.js` usa `window.trazeedLocal.fetch` cuando existe y la red en la versión local.
- Los eventos se guardan en el `localStorage` del navegador del visitante: cada visitante tiene sus propios datos, se conservan al recargar y "Restablecer datos" solo afecta a ese navegador. No hay datos compartidos entre equipos: para mostrar captura desde el teléfono y consulta en la PC, usar la versión local.
- La API es la misma en ambas salidas: `src/presentation/demo-api.ts` la usan el controlador de NestJS y el adaptador del navegador, y `test/api.spec.ts` corre los mismos casos contra los dos.
- Los logos y las fuentes de Trazeed viven una sola vez en `../marca/` (ADR-0026): NestJS los sirve en `/marca/` y `build:web` los copia a `trazeed/marca/` y `trazeed/demo/marca/`. Ver `../marca/LEEME.md`.
- Cómo subirlo por FTP, verificarlo, la redirección de `trazeed.com` y cómo actualizarlo: `docs/planes/PUBLICAR-T-020-trazeed.md`.

## Qué muestra

| Pantalla       | Qué enseña                                                                                                              | Reglas                              |
| -------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| Resumen        | Indicadores y lotes que piden atención hoy                                                                              | —                                   |
| Lotes          | Estado en tres ejes: etapa, retención y situación comercial calculada                                                   | ADR-0009                            |
| Ficha del lote | Origen, ubicaciones en el tiempo, aplicaciones, entregas, historia de eventos y operaciones según el rol                | UC-LOT-08, UC-REP-04, ADR-0012      |
| Charolas       | En la ficha: charolas por tabla, mover o imprimir las marcadas y mapa de cavidades con pérdida, observación y resiembra | ADR-0024, BR-CHA-01 a 04            |
| Registrar lote | Folio corto, cavidades, fecha de la operación; la cantidad viene con el máximo (charolas × cavidades)                   | ADR-0010, BR-LOT-03, BR-EVT-06      |
| Inventario     | Por variedad y etapa, separando cuarentena e intervalo; por invernadero, sector, tabla, lote y charolas                 | UC-REP-01, BR-LOT-11                |
| Entregas       | Varios lotes por pedido, por charolas escaneadas o por cantidad; se rechaza todo si una línea no cumple                 | BR-ENT-01, 02, BR-CAL-01, BR-LAB-03 |
| Mermas         | Por causa y por lote                                                                                                    | UC-REP-02                           |
| Eventos        | Bitácora inmutable con anulaciones y conflictos                                                                         | ADR-0005, ADR-0011, ADR-0013        |
| Etiquetas      | Etiquetas de lote, charola y tabla en cuatro formatos, con su historial de impresión                                    | ADR-0023, UC-IDE-03                 |
| Administración | Usuarios, prueba del lector y restablecer datos                                                                         | ADR-0022                            |
| Excel 2026     | Vista previa de las 11 filas del Excel del productor: 7 entran (4 con aviso) y 4 no                                     | BR-INT-01 a 05                      |

## Simplificaciones del demo (no del producto)

Un solo nodo y un solo bloque de folios (P-11); inicio de sesión sin PIN (P-40); proyecciones en memoria reconstruidas desde los eventos al arrancar; trazabilidad por charola siempre activa, aunque el Productor A traza hoy por lote (en el producto lo elige cada productor, P-14); sin identificador por plántula; resiembra solo dentro del mismo lote (entre lotes, P-13); cuarentena y aplicaciones por lote (P-42); impresión por el diálogo del sistema, sin lenguaje de impresora (T-131); sin división, sincronización, captura sin señal ni respaldos. Lo que no demuestra sigue en T-008.

## Estructura

```text
config/productor-a.json   configuración del productor (ADR-0015)
src/domain/               reglas, máquina de estados y consultas, sin NestJS
src/platform/             almacén de eventos SQLite, reloj, configuración, huellas
src/application/          casos de uso: permisos, idempotencia, reconstrucción
src/presentation/         API JSON (DemoApi), su controlador NestJS y errores como Problem Details
src/web/                  demo publicado: almacén en localStorage, API local, SHA-256 y motor.js
src/seed/                 caso Productor A como eventos y Excel 2026 transcrito
public/                   interfaz web (HTML, CSS y JavaScript sin framework); logos y fuentes en ../marca
scripts/build-web.mjs     arma la carpeta para el hosting estático (npm run build:web)
test/                     reglas, reconstrucción, almacén, API (en las dos salidas) y marca
```

## Verificar

```bash
npm run check   # typecheck + oxlint + prettier + jest
```
