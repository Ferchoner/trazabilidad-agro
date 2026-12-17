# PLAN T-021: Aplicar la identidad visual de Trazeed a la página "Próximamente" y al demo

Estado: **aprobado por Fernando el 2026-12-17** con las decisiones por omisión del §4; **implementado** (§8, PR #23), en revisión.
Origen: pedido de Fernando del 2026-12-17: se compartieron el manual de identidad de Trazeed (PDF), la tipografía Quicksand (Light, Regular, Medium, SemiBold y Bold, `.ttf`), dos iconos y cinco logos en SVG, con la paleta `#161915`, `#303A2D` y `#23E270`. Pide actualizar lo ya creado para trazeed.com (página "Próximamente") y el demo.
Decisiones relacionadas: ADR-0022 (el demo se ve como producto terminado), ADR-0023 (etiquetas impresas en blanco y negro), ADR-0025 (publicación estática, sin recursos externos), T-015 (temas claro y oscuro con contraste ≥ 4.5:1), ADR-0026 (Propuesta, este plan), P-46 (nueva).

## 1. Lo que dice el manual (4 páginas)

| Elemento | Contenido |
| --- | --- |
| Logotipo | Versión **vertical**: el icono (una "Z" con una hoja) arriba y la palabra **Trazeed** (con mayúscula inicial) abajo. No define una versión horizontal. |
| Versiones | A color sobre blanco (`logo1`), a color sobre `#161915` (`logo2`), a una tinta oscura (`logo3`), a una tinta verde (`logo4`) y en blanco sobre verde (`logo5`). Iconos: `icono1` (oscuro y verde, para fondo claro) e `icono2` (blanco y verde, para fondo oscuro). |
| Colores | `#161915` (negro verdoso, P 179-16 U), `#303A2D` (verde gris oscuro, P 177-16 U), `#23E270` (verde, P 145-7 U). |
| Tipografía | Quicksand Medium, Regular y Light (se entregaron además SemiBold y Bold). Licencia SIL Open Font License 1.1, revisada en los archivos: se puede incluir en el sitio y en el demo. |

Contraste medido (WCAG): verde `#23E270` sobre blanco **1.7:1** (no sirve para texto ni para botones con letra blanca); verde sobre `#161915` **10.3:1**; `#161915` sobre blanco **17.7:1**; blanco sobre `#303A2D` **11.9:1**.

## 2. Lo que hay hoy

- **"Próximamente"** (`sitio/`): la palabra "trazeed" en minúsculas con la fuente del sistema, fondo verde claro, una charola dibujada en SVG con plántulas verdes y una fresa roja, y un ícono de fresa en la pestaña.
- **Demo** (`demo/public/`): se llama "Trazabilidad de plántula", su logo es un círculo rojo con hojas hecho con CSS, la fuente es la del sistema y la paleta es verde `#2E7D32` sobre crema, con tema claro y oscuro (T-015).

## 3. Qué cambia

### 3.1 Archivos de marca, una sola copia en el repositorio

```text
marca/
├── LEEME.md                 qué es cada archivo, cuándo se usa y su licencia
├── logo-color.svg           logo1, sobre fondo claro
├── logo-color-oscuro.svg    logo2, sobre fondo oscuro
├── icono.svg                icono1, sobre fondo claro
├── icono-oscuro.svg         icono2, sobre fondo oscuro
├── favicon.svg              icono que cambia a su versión para fondo oscuro en pestañas oscuras
└── fuentes/
    ├── quicksand-{300,400,500,600,700}.woff2
    └── OFL.txt              licencia de Quicksand
```

- Los SVG se copian tal cual se entregaron (solo cambia el nombre del archivo y se quitan los comentarios de Illustrator); no se redibujan.
- Las fuentes se convierten de `.ttf` a `.woff2` (la misma letra, unas 3 veces más ligera). Se sirven desde el propio sitio: sin Google Fonts ni otro recurso externo (ADR-0025, CSP `default-src 'self'`), y el demo local sigue funcionando sin Internet.
- `logo3`, `logo4` y `logo5` y el manual en PDF quedan en la carpeta del proyecto (`marca/`), no en el repositorio, porque hoy no se usan.
- `npm run build:web` copia `marca/` a `trazeed/marca/` y a `trazeed/demo/marca/`; NestJS la sirve en `/marca/` para el demo local.

### 3.2 Página "Próximamente"

- Logo vertical del manual, centrado arriba del texto: `logo-color` en tema claro y `logo-color-oscuro` en tema oscuro (sigue al sistema, como hoy).
- Fondo blanco en claro y `#161915` en oscuro, como las páginas del manual; texto en Quicksand.
- La charola dibujada se conserva, con los colores de la marca: charola `#303A2D` y plántulas `#23E270`.
- Pestaña del navegador con el icono de Trazeed (`favicon.svg`).
- Textos iguales ("Trazabilidad de plántula de fresa, de la siembra en charola a la entrega." y "Próximamente"), con "Trazeed" en lugar de "trazeed" en título y pie. El dominio sigue en minúsculas.

### 3.3 Demo

- **Encabezado:** icono de Trazeed + "Trazeed" + nombre del productor debajo (como hoy). Título de la pestaña: "Trazeed · Productor A".
- **Inicio de sesión:** logo vertical del manual arriba de "Iniciar sesión".
- **Tipografía:** Quicksand en toda la interfaz (400 para texto, 500 para botones y etiquetas de campo, 600 y 700 para títulos).
- **Colores** (variables de `estilos.css`, mismos nombres que hoy, así que `app.js` no cambia):

| Uso | Tema claro | Tema oscuro |
| --- | --- | --- |
| Fondo | `#F4F5F3` (gris derivado de `#161915`) | `#161915` |
| Tarjetas | `#FFFFFF` | `#1E231D` |
| Superficie secundaria | `#ECEEEA` | `#303A2D` |
| Texto | `#161915` | `#EEF1EC` |
| Botón principal | fondo `#23E270`, letra `#161915` (10.3:1) | igual |
| Verde como texto (enlaces, "Liberado", totales) | `#0B7A3A` (5.4:1), derivado de `#23E270` | `#23E270` |

- Los colores de estado que no son de marca (rojo de pérdida, ámbar de cuarentena, azul de información) se quedan: comunican estados del negocio y ya cumplen contraste (T-015).
- **No cambia** la etiqueta impresa: sigue en blanco y negro con Arial (ADR-0023), porque se imprime en térmica.
- No cambian eventos, dominio, API ni semilla; no hace falta subir `STORAGE_KEY` y los datos que un visitante ya tenga en su navegador siguen sirviendo.

## 4. Decisiones que tomo por omisión (dime si alguna no te convence)

1. **Nombre visible "Trazeed"** con mayúscula inicial, como en el manual. El dominio sigue `trazeed.com`.
2. **Encabezado del demo con icono + palabra en horizontal** (P-46): el manual solo trae el logo vertical, que en un encabezado de 60 px queda ilegible. Por omisión pongo el icono y a su lado la palabra "Trazeed" **tomada del propio SVG del logo** (los mismos trazos, sin rehacerla). Si el diseñador entrega una versión horizontal, se cambia el archivo y nada más.
3. **Verde oscuro derivado `#0B7A3A`** solo para texto verde en tema claro, porque `#23E270` sobre blanco no se lee (1.7:1). El verde de la marca se sigue usando en botones, iconos, bordes y en todo el tema oscuro.
4. **Fondos claros neutros** (`#F4F5F3`, `#ECEEEA`) y superficies oscuras (`#1E231D`) derivados de la paleta, porque el manual no define grises.
5. **Se quita la fresa roja** de la charola de "Próximamente" y el ícono de fresa del demo: el rojo no está en la paleta de la marca.
6. **Números en tablas:** Quicksand no trae cifras de ancho fijo, así que en columnas como el inventario las cifras no quedan perfectamente alineadas. Las dejo alineadas a la derecha con Quicksand; si en el ensayo se ven desordenadas, uso la fuente del sistema solo en esas celdas.
7. **Licencias:** `marca/LEEME.md` aclara que el logotipo y el nombre Trazeed son marca y **no** quedan bajo la licencia Apache 2.0 del repositorio (el repositorio es público), y que Quicksand va con su licencia OFL.
8. **`.htaccess`:** se agrega el tipo `font/woff2` por si el hosting no lo trae configurado.
9. **Guía del demo en Word** (`Guía del demo - Productor A.docx`): sus capturas quedan con el aspecto anterior. No la actualizo en esta tarea; si quieres, va en una tarea aparte.

## 5. Pasos

1. Registrar T-021, ADR-0026 (Propuesta) y P-46 (este plan).
2. Crear `marca/` con los SVG, las fuentes `.woff2`, `OFL.txt` y `LEEME.md`.
3. `build-web.mjs` copia `marca/`; `bootstrap.ts` la sirve en `/marca/`; `.htaccess` con `font/woff2`.
4. "Próximamente": logo, colores, fuente, favicon y charola con la paleta.
5. Demo: encabezado, inicio de sesión, favicon, título de la pestaña, Quicksand y nuevas variables de color en claro y oscuro.
6. Pruebas (§6), ensayo en navegador en claro y oscuro, en computadora y teléfono.
7. Documentación: `demo/README.md`, `PROGRESS.md`, `CHANGELOG.md`, `SECURITY.md` (recursos propios) y este plan.
8. PR y zip listo para subir en `/mnt/project-files/trazeed/`. **No publico por FTP**: lo subes tú cuando lo apruebes, como en T-020.

## 6. Criterios de aceptación de T-021

- "Próximamente" y el demo usan el logo, el icono, los colores y la tipografía del manual, en tema claro y oscuro.
- Los SVG de la marca son los entregados (mismos trazos y colores).
- Las fuentes se cargan del propio sitio; no hay recursos externos ni errores de CSP o de consola, tanto en el demo local (NestJS) como en la carpeta estática.
- Texto ≥ 4.5:1 y controles ≥ 3:1 en ambos temas (una prueba revisa los pares de colores de las variables).
- La etiqueta impresa no cambia; eventos, API y semilla no cambian; los totales del caso siguen igual.
- La página "Próximamente" sigue sin JavaScript y sin enlace al demo.
- `npm run check` en verde y las pruebas de la carpeta estática verifican que `marca/` se copia.
- El repositorio `shplastics` no cambia.

## 7. Riesgos

- **Peso de la página:** 5 fuentes ≈ 100–125 KB la primera vez; después quedan en caché. Si pesa, se quitan 300 y 700.
- **El hosting no conoce `.woff2`:** se cubre con el `.htaccess`; se verifica al publicar.
- **Diseñador:** si el manual se actualiza (versión horizontal, grises, colores de estado), solo cambian los archivos de `marca/` y las variables de color.

## 8. Implementación (2026-12-17)

- `marca/` con los SVG entregados, la versión horizontal armada (P-46), el favicon, Quicksand en `.woff2` (5 pesos, unos 30 KB cada uno) y `OFL.txt`. Los colores de los SVG pasaron de su hoja de estilo interna a atributos `fill`: la CSP del sitio (`style-src 'self'`) también se aplica al SVG y habría bloqueado esos estilos. Los trazos y colores no cambian.
- El favicon es el icono para fondo oscuro sobre un cuadro `#161915`, para que se vea igual en pestañas claras y oscuras (un SVG que cambie solo necesitaría una hoja de estilo interna).
- Cambio respecto del §3.3: el texto del demo va en Quicksand **Medium (500)** y no Regular, porque Regular a 15 px se ve delgada en pantalla; el manual también la pone primero.
- Las cifras de las tablas se ven bien alineadas a la derecha con Quicksand (decisión 6): no fue necesaria la fuente del sistema.
- Pruebas: `test/marca.spec.ts` (archivos, colores de los SVG, fuentes que piden las hojas de estilo y contraste de las variables de ambos temas), `api.spec.ts` (NestJS sirve `/marca/` con su tipo y la CSP) y `web.spec.ts` (`build:web` copia `marca/` a las dos páginas sin el `LEEME.md`). `npm run check`: 113 pruebas en verde.
- Ensayo en navegador (Chromium, con la CSP del `.htaccess`): "Próximamente" en claro, oscuro y teléfono; demo publicado en inicio de sesión, Resumen y Lotes en claro y oscuro, y en teléfono; demo local con NestJS en oscuro. Sin errores de consola, de CSP ni archivos faltantes; las fuentes cargan desde `marca/`.
- Sin cambios en eventos, API, semilla ni etiqueta impresa; `STORAGE_KEY` no cambia.
