# Guía de prueba T-013: etiquetas del demo con la impresora Ribetec RT-425 TT

Estado: **lista para ejecutar**. Es el pendiente de T-013: "falta probar con pistola e impresora reales".
Impresora: Ribetec RT-425 TT. Es de escritorio, de 4 pulgadas y 203 dpi, de transferencia térmica (lleva ribbon), con USB, Ethernet y Wi-Fi. Según el fabricante entiende ZPL, EPL y TSPL.
Decisiones relacionadas:

- ADR-0014: identificación con etiqueta impresa y pistola en modo teclado.
- ADR-0023: etiquetas impresas desde el navegador con el diálogo del sistema, sin agente local.
- ADR-0024: etiquetas de charola.
- P-43: la etiqueta de lote lleva la tabla de siembra.
- `PLAN-T-013` §3.2 y §8.

## 1. Qué se comprueba

1. La impresora, con solo su controlador de Windows, imprime las etiquetas del demo al tamaño correcto, sin cortes ni etiquetas en blanco.
2. La pistola lee cada código impreso al primer intento y el demo abre lo que corresponde.
3. La etiqueta aguanta las condiciones del invernadero. Esta prueba es opcional, con el material que se elija.

Fuera de esta prueba:

- imprimir sin diálogo, o mandar ZPL o TSPL directo a la impresora: eso necesitaría un servicio local y queda para el producto (T-131);
- imprimir desde el teléfono.

## 2. Qué se necesita

| Qué            | Detalle                                                                                                                                              |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| PC con Windows | La que se usa para presentar el demo, con Chrome o Edge                                                                                              |
| Demo           | `main` al día. Se arranca con una base nueva, por ejemplo con `/ensayar-demo`, para no tocar la base del demo                                        |
| Impresora      | Ribetec RT-425 TT con su cable USB, y Ethernet si se probará por red                                                                                 |
| Controlador    | El instalador de Ribetec para Windows (detecta la impresora por USB). Si no la detecta, la ayuda de Ribetec indica el controlador 4BARCODE 4B-2054TG |
| Etiquetas      | Rollo de 100 × 50 mm con separación (gap). Para la prueba en invernadero: etiqueta sintética (polipropileno o poliéster)                             |
| Ribbon         | Del ancho del rollo o más ancho. Cera para papel; cera-resina o resina para sintética                                                                |
| Pistola        | Pistola lectora 1D o 2D en modo teclado, con Enter al final                                                                                          |
| Para medir     | Regla o vernier                                                                                                                                      |

Antes de comprar consumibles, confirma con la impresora o con Ribetec el ancho máximo de etiqueta y de ribbon y el tipo de sensor. **PENDIENTE**, responsable: Fernando. No se encontraron en la ficha pública.

## 3. Instalación y calibración

1. Instalar el controlador de Ribetec por USB. Anotar el nombre y la versión del controlador que quedó instalado.
2. Cargar el ribbon con la cara de tinta hacia la etiqueta, y luego el rollo.
3. Calibrar el sensor de separación como indica el manual de la impresora (botón de alimentación o utilidad del controlador). Tras calibrar, cada pulsación de alimentación debe avanzar exactamente una etiqueta.
4. Imprimir la página de autoprueba de la impresora y la página de prueba de Windows.
5. En las preferencias del controlador:
   - tamaño de etiqueta de 100 × 50 mm (crearlo como tamaño personalizado si no existe);
   - modo transferencia térmica;
   - tipo de etiqueta con separación;
   - oscuridad y velocidad en sus valores de fábrica para la primera ronda.
6. En Chrome o Edge, en el diálogo de impresión:
   - impresora RT-425 TT;
   - tamaño de papel 100 × 50 mm;
   - márgenes "Ninguno";
   - escala 100 %;
   - sin encabezados ni pies de página.

## 4. Lo que el demo manda a imprimir

El demo dibuja cada barra del Code 128 en múltiplos de 0.125 mm, que es un punto de la impresora a 203 dpi (`demo/public/app.js`, `barcodeSvg`). Así no salen barras de grosor desigual. Medidas esperadas, contando las zonas en blanco a los lados del código:

| Código de ejemplo      | Formato  | Barra más angosta | Puntos por barra | Ancho del código | Alto  |
| ---------------------- | -------- | ----------------- | ---------------- | ---------------- | ----- |
| `L-0818` (lote)        | 100 × 50 | 0.5 mm            | 4                | 60.5 mm          | 13 mm |
| `L-0818-C05` (charola) | 100 × 50 | 0.5 mm            | 4                | 82.5 mm          | 13 mm |
| `INV2-B-M3` (tabla)    | 100 × 50 | 0.5 mm            | 4                | 77.0 mm          | 13 mm |
| `L-0818`               | 80 × 50  | 0.5 mm            | 4                | 60.5 mm          | 12 mm |
| `L-0818-C05`           | 80 × 50  | 0.375 mm          | 3                | 61.9 mm          | 12 mm |
| `INV2-B-M3`            | 80 × 50  | 0.375 mm          | 3                | 57.8 mm          | 12 mm |
| `L-0818`               | 58 × 40  | 0.375 mm          | 3                | 45.4 mm          | 10 mm |
| `L-0818-C05`           | 58 × 40  | 0.25 mm           | 2                | 41.3 mm          | 10 mm |
| `INV2-B-M3`            | 58 × 40  | 0.25 mm           | 2                | 38.5 mm          | 10 mm |

El formato 58 × 40 deja la barra en 2 puntos para charolas y tablas: es el caso más exigente para la pistola. La hoja carta no aplica a esta impresora.

## 5. Pruebas

Cada prueba se anota en la tabla del §6. El evento `LabelPrinted`, la etiqueta física y la lectura se registran por separado: que el evento exista no prueba que la etiqueta salió ni que se lee.

| #   | Prueba                      | Cómo                                                                                                                                                  | Se aprueba si                                                                                                                                      |
| --- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | Etiqueta de lote            | Ficha de L-0818 → Imprimir etiqueta, formato 100 × 50, 1 copia                                                                                        | Sale una sola etiqueta, sin cortes, centrada. El ancho del código coincide con el §4 (±0.5 mm). En la ficha aparece el evento `LabelPrinted`       |
| P2  | Etiqueta de charola         | Ficha de L-0818 → marcar C05 → Imprimir 1 etiqueta                                                                                                    | Lo mismo que P1, con el código `L-0818-C05` y el texto "Charola 5 de 16"                                                                           |
| P3  | Etiqueta de tabla           | Pantalla Etiquetas → tabla INV2-B-M3                                                                                                                  | Lo mismo que P1, con el código `INV2-B-M3`                                                                                                         |
| P4  | Varias en un trabajo        | Pantalla Etiquetas → 10 charolas de un lote, y luego 1 lote con 5 copias                                                                              | Salen 10 y 5 etiquetas, una por etiqueta física. No hay etiquetas en blanco y la última está tan centrada como la primera                          |
| P5  | Lectura                     | Con la pistola, en el demo: escanear la etiqueta de lote, la de charola y la de tabla                                                                 | Lote: abre su ficha. Charola: abre su mapa. Tabla, desde la ficha de un lote: llena el destino de "Mover a otra tabla". Cada una al primer intento |
| P6  | Lectura en el Bloc de notas | Escanear las tres etiquetas en el Bloc de notas                                                                                                       | El texto es exactamente el código (`L-0818`, `L-0818-C05`, `INV2-B-M3`), sin caracteres cambiados por la distribución del teclado                  |
| P7  | Formatos chicos             | Repetir P1, P2, P5 y P6 con 80 × 50 y 58 × 40, cargando etiquetas de ese tamaño si las hay                                                            | Igual que P1 y P5. Si 58 × 40 no lee al primer intento, se anota y se recomienda 100 × 50                                                          |
| P8  | Oscuridad                   | Repetir P2 y P5 con la oscuridad un nivel arriba y un nivel abajo                                                                                     | Se anota el nivel con el que lee mejor sin que las barras se engrosen                                                                              |
| P9  | Por red (opcional)          | Instalar la impresora por Ethernet o Wi-Fi en la misma PC y repetir P1                                                                                | Igual que P1                                                                                                                                       |
| P10 | Resistencia (opcional)      | Etiqueta sintética con ribbon de resina o cera-resina en una estaca y en una charola, 5 a 7 días con riego y sol. Al final, frotar con el dedo mojado | Sigue legible y la pistola la lee al primer intento                                                                                                |

Si algo falla:

- **Sale una etiqueta en blanco entre cada una:** el tamaño de papel del diálogo no coincide con el del controlador, o falta calibrar (§3.3 y §3.5).
- **Sale cortada o corrida:** revisar márgenes "Ninguno" y escala 100 % (§3.6).
- **Barras borrosas o corridas:** revisar oscuridad, velocidad y que el ribbon sea del tipo adecuado para la etiqueta.
- **La pistola escribe otros caracteres:** es su distribución de teclado (`PLAN-T-013` §8). Se configura en la pistola, no en el demo.

## 6. Registro de resultados

Completar una fila por prueba y formato:

| #   | Formato  | Fecha | Evento `LabelPrinted` en la ficha | Salida física (medidas, centrado, cortes) | Lectura (intentos, qué abrió) | Oscuridad / velocidad | Resultado | Nota |
| --- | -------- | ----- | --------------------------------- | ----------------------------------------- | ----------------------------- | --------------------- | --------- | ---- |
| P1  | 100 × 50 |       |                                   |                                           |                               |                       |           |      |
| P2  | 100 × 50 |       |                                   |                                           |                               |                       |           |      |
| P3  | 100 × 50 |       |                                   |                                           |                               |                       |           |      |
| P4  | 100 × 50 |       |                                   |                                           |                               |                       |           |      |
| P5  | 100 × 50 |       |                                   |                                           |                               |                       |           |      |
| P6  | 100 × 50 |       |                                   |                                           |                               |                       |           |      |
| P7  | 80 × 50  |       |                                   |                                           |                               |                       |           |      |
| P7  | 58 × 40  |       |                                   |                                           |                               |                       |           |      |
| P8  | 100 × 50 |       |                                   |                                           |                               |                       |           |      |
| P9  | 100 × 50 |       |                                   |                                           |                               |                       |           |      |
| P10 | 100 × 50 |       |                                   |                                           |                               |                       |           |      |

Datos del equipo:

- controlador y versión;
- conexión (USB o red);
- etiqueta (material y medida);
- ribbon (tipo y ancho);
- modelo de la pistola.

## 7. Cierre

- Con P1 a P6 aprobadas en 100 × 50 se cumple lo que falta de T-013. Fernando decide si la pasa a DONE.
- Los resultados se anotan en `PLAN-T-013` §9 y en la guía en Word de la carpeta compartida: impresora, controlador, configuración del diálogo y formato recomendado. Responsable de la guía en Word: Fernando.
- Si 58 × 40 no se lee bien, el demo no cambia: se recomienda 100 × 50 para charolas y tablas.
- Si después se quiere imprimir sin diálogo o desde el teléfono, se plantea en T-131 (producto). El demo no lo necesita.
