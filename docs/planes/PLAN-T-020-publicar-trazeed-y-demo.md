# PLAN T-020: Publicar trazeed.com ("Próximamente") y el demo en el hosting estático

Estado: **aprobado por Fernando el 2026-12-14** con las decisiones por omisión del §7; **implementado** (§9, PR #21) y **T-020 aprobada el 2026-12-14** tras publicarlo (§10).
Origen: pedido de Fernando del 2026-12-14: el proyecto pasa a llamarse **trazeed** (`trazeed.com`), que hoy solo redirige a `https://shplastics.com.mx/trazeed`. En el mismo hosting de shplastics se quiere alojar una página raíz de "Próximamente" y el demo, en un apartado como `/trazeed/demo`.
Decisiones relacionadas: ADR-0019 (hosting con el primer cliente), ADR-0020 (un solo repositorio), ADR-0021 (demo separado del producto, punto 3: sin hosting hasta presentarlo), ADR-0022 (sin avisos de demo en pantalla), ADR-0025 (Propuesta, este plan), P-40 (sin PIN), P-44 y P-45 (nuevas).

## 1. Lo que se encontró

### 1.1 El hosting y el dominio (revisado el 2026-12-15 desde el navegador)

| Prueba | Resultado |
| --- | --- |
| `http://trazeed.com/` | Redirige a `https://shplastics.com.mx/trazeed`, que hoy responde **404** (la carpeta no existe). |
| `http://trazeed.com/demo` | Pasa a `https://trazeed.com/demo` y responde **404** del propio redireccionador: la redirección **no conserva la ruta**, solo funciona la raíz. |
| `https://shplastics.com.mx/` | Apache detrás de StackCDN (cabeceras `server: Apache`, `x-provided-by: StackCDN`). Por esas cabeceras parece hosting compartido de **20i** (StackCP); falta que Fernando lo confirme. |
| Node.js en ese hosting | El hosting compartido de 20i **no ejecuta Node.js** ([docs.20i.com](https://docs.20i.com/programming-languages/nodejs-supported)); solo un servidor administrado o VPS. |

### 1.2 El repositorio del sitio (`Ferchoner/shplastics`)

- Sitio de SHPlastics en **Nuxt 3** que se genera estático (`nuxt generate`) y se sube por FTP. El código del sitio está en las ramas `master` y `develop`; la rama por omisión, `main`, solo tiene la plantilla inicial de Nuxt (y su `nuxt.config.ts` no compila: falta una coma). No afecta este plan, pero conviene saberlo antes de recompilar el sitio.
- Apache sirve una carpeta real (`/trazeed/`) antes que cualquier ruta de Nuxt, y el sitio generado no tiene una ruta `/trazeed`, así que **no hay conflicto**: no hace falta tocar ni recompilar el sitio de SHPlastics.
- Por ADR-0020 (un solo repositorio para la plataforma), lo de trazeed vive en `trazabilidad-agro`, no en `shplastics`. **Este plan no cambia el repositorio `shplastics`.**

### 1.3 El demo

- Es NestJS + `node:sqlite` (ADR-0021): necesita un proceso de Node.js corriendo. **Tal cual, no funciona en un hosting estático.**
- Lo bueno: lo que depende de Node está aislado. `src/domain/`, `src/application/` y `src/seed/` no importan NestJS; solo `src/platform/` usa `node:sqlite`, `node:crypto` y `node:fs`, y `src/presentation/` es la capa HTTP. La interfaz (`public/`) usa rutas relativas y habla con el servidor por una sola función, `api()` en `app.js`.

## 2. Opciones para el demo

| Opción | Cómo | A favor | En contra |
| --- | --- | --- | --- |
| **A. Demo en el navegador (recomendada)** | Una segunda "salida" del mismo demo: el mismo dominio, casos de uso y datos semilla compilados a un archivo JavaScript que corre en el navegador del visitante; los eventos se guardan en ese navegador (`localStorage`). La versión local con NestJS sigue igual. | Funciona en el hosting que ya se paga, sin costo extra. Cada visitante tiene sus propios datos: nadie ve ni borra lo que hizo otro y "Restablecer datos" solo afecta su navegador. Nada viaja a un servidor, así que el "sin contraseña" (P-40) deja de ser un riesgo. Funciona sin Internet una vez cargado. | Hay que mantener un adaptador más (unas 300 líneas) y correr las mismas pruebas de la API contra él. El visitante no comparte datos con otro equipo (no se puede demostrar "capturo en el teléfono y lo veo en la PC"; eso se sigue mostrando con la versión local). |
| B. Servidor Node aparte | Llevar el demo NestJS a un servicio en la nube (Render, Railway, Fly) y que `/trazeed/demo` enlace o redirija a él. | Es exactamente el demo de hoy. | Costo mensual y elegir proveedor antes del primer cliente (ADR-0019). Una sola base compartida por todos los visitantes, sin contraseña: cualquiera puede capturar o restablecer los datos que otro está viendo. Los servicios gratuitos se duermen y tardan en abrir. |
| C. Cambiar el plan de 20i | Servidor administrado o VPS de 20i con Node. | Todo en un proveedor. | Costo y administración de un servidor para un demo; mismos problemas de datos compartidos que B. |

Recomendación: **A**. ADR-0021 ya la había considerado como alternativa ("página que corre entera en el navegador"); se descartó entonces porque no había hosting que decidir. Ahora Fernando decidió publicar, y A es la forma de hacerlo sin servidor y sin exponer un demo sin contraseña.

## 3. Opciones para el dominio

| Fase | Qué se configura | Resultado |
| --- | --- | --- |
| **1. Con la redirección de hoy (recomendada para empezar)** | Nada en DNS. Solo cambiar el destino de la redirección a `https://shplastics.com.mx/trazeed/` (con barra al final) y, si el proveedor del dominio lo permite, activar "reenviar la ruta" (path forwarding). | `trazeed.com` → "Próximamente" en `shplastics.com.mx/trazeed/`. El demo queda en `https://shplastics.com.mx/trazeed/demo/`. `trazeed.com/demo` solo funciona si el reenvío de ruta se activa. En la barra del navegador se ve `shplastics.com.mx`. |
| 2. trazeed.com con dominio propio (P-45) | Agregar `trazeed.com` al hosting de 20i (como dominio adicional del paquete o como paquete aparte con su propia carpeta), apuntar el DNS de `trazeed.com` al hosting y emitir el certificado SSL. | `https://trazeed.com/` y `https://trazeed.com/demo/` sin pasar por shplastics, con `trazeed.com` en la barra. Los mismos archivos de la fase 1 sirven: solo cambia la carpeta a la que apunta el dominio. |

Ni la fase 1 ni la 2 las puedo hacer yo: son cambios en el panel del dominio y del hosting. El plan deja una guía paso a paso (§5.5).

## 4. Qué se publica

```text
trazeed/                      → https://shplastics.com.mx/trazeed/
├── index.html                "Próximamente" de trazeed
├── estilos.css
├── .htaccess                 cabeceras de seguridad y sin listado de carpetas
└── demo/                     → https://shplastics.com.mx/trazeed/demo/
    ├── index.html            la misma interfaz del demo
    ├── app.js, estilos.css, tema.js, codigo128.js, escaner.js
    └── motor.js              dominio + casos de uso + semilla, para el navegador
```

Fernando sube la carpeta `trazeed/` completa por FTP a la raíz pública del sitio (normalmente `public_html/`), junto a lo que ya está. No se borra ni se reemplaza nada del sitio de SHPlastics.

## 5. Implementación (después de "se aprueba")

### 5.1 Página "Próximamente" (`sitio/` en este repositorio)

- HTML y CSS propios, sin dependencias externas (sin CDN ni fuentes de Google), en español, adaptable a teléfono.
- Contenido: el nombre **trazeed**, una línea "Trazabilidad de plántula de fresa" y "Próximamente". Sin enlace al demo (decisión por omisión §7).
- Sin logotipo hasta que exista uno: texto con estilo. Si Fernando tiene logotipo o colores de la marca, se usan.

### 5.2 Demo en el navegador (`demo/src/web/`)

1. **Almacén de eventos del navegador** con la misma interfaz pública que `EventStore` (`get`, `all`, `count`, `nextDeviceSeq`, agregar y `reset`), guardado en `localStorage` bajo una llave versionada. Solo agrega; la inmutabilidad que hoy garantiza el disparador de SQLite se garantiza en el código y en una prueba.
2. **Huella SHA-256 síncrona** en TypeScript puro para el navegador (Web Crypto es asíncrona). Una prueba compara su resultado con `node:crypto` sobre todos los eventos semilla: los eventos y sus huellas no cambian (regla 12).
3. **Adaptador de la API** (`api-local.ts`): las mismas rutas y respuestas que `api.controller.ts` (incluidos los errores con `detail` y `code` de `problem.filter.ts`), llamando al mismo `TraceService` y a las mismas consultas.
4. **Interfaz:** `api()` de `app.js` usa el adaptador cuando existe (`window.trazeedLocal`) y `fetch` en la versión local. Es el único cambio a `app.js`; la versión NestJS se comporta igual.
5. **Compilación:** `npm run build:web` con **esbuild** (nueva dependencia de desarrollo, ADR-0025) arma `motor.js` reemplazando `node:crypto` por la huella del punto 2 y leyendo `config/productor-a.json` al compilar. Copia `public/` y `sitio/` a `demo/dist-web/trazeed/`. `dist-web/` queda fuera de Git.
6. **Seguridad del sitio estático:** `.htaccess` con la misma CSP de `bootstrap.ts`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` y `Options -Indexes`; además la CSP en `<meta>` por si el hosting ignora el `.htaccess`. El demo lleva `noindex` para que no aparezca en buscadores.

### 5.3 Pruebas

- Las pruebas de API de hoy (`test/api.spec.ts`) se corren **contra NestJS y contra el adaptador del navegador** con los mismos casos. No se debilita ninguna.
- Huella del navegador = huella de `node:crypto` en todos los eventos semilla y en eventos capturados.
- Almacén del navegador: no edita ni borra, sobrevive a recargar la página, "Restablecer datos" vuelve a la semilla y una llave de una versión anterior se descarta y vuelve a cargar la semilla.
- La reconstrucción da los mismos totales del caso en ambas versiones (10,270 / 312 / 1,900 / 8,058).
- `npm run check` en verde.

### 5.4 Ensayo

Con `/ensayar-demo` sobre `dist-web/` servido como archivos estáticos (sin Node), en una subcarpeta `/trazeed/demo/` igual que en el hosting: inicio de sesión, registrar lote, mover charola, entrega, etiquetas, Restablecer datos, recargar la página; sin errores de consola ni de CSP. Lo invoca Fernando.

### 5.5 Guía de publicación (`docs/planes/PUBLICAR-T-020-trazeed.md`)

- Cómo generar la carpeta (`npm run build:web`) y qué subir por FTP, a qué carpeta, y cómo verificar las dos direcciones.
- Cómo cambiar la redirección de `trazeed.com` (fase 1) y qué pedir en 20i para la fase 2.
- Cómo actualizar el demo publicado: volver a generar y reemplazar solo `trazeed/demo/`.
- **La subida por FTP la hace Fernando** desde su equipo: no se guardan usuarios, contraseñas ni datos del FTP en el repositorio ni en el proyecto.

### 5.6 Documentación

`ADR-0025` (aceptada al aprobar), `ADR-0021` punto 3 marcado como reemplazado, `TASKS.md`, `PROGRESS.md` (P-44, P-45), `SECURITY.md` (demo publicado), `ARCHITECTURE.md` (la segunda salida del demo), `demo/README.md` y `CHANGELOG.md`.

## 6. Criterios de aceptación

- `npm run build:web` genera `demo/dist-web/trazeed/` con la página "Próximamente" en la raíz y el demo en `demo/`, sin servidor.
- Servido como archivos estáticos en `/trazeed/` y `/trazeed/demo/`, la raíz muestra "Próximamente" y el demo funciona completo: inicio de sesión, registro, movimientos, entregas, etiquetas, escaneo por teclado y Restablecer datos.
- Los datos capturados se conservan al recargar en el mismo navegador y no se comparten entre navegadores.
- Las pruebas de API pasan iguales contra NestJS y contra el adaptador; las huellas coinciden con `node:crypto`; los totales del caso no cambian.
- La versión local (`npm start`, `INICIAR_DEMO.bat`) funciona igual que hoy.
- Sin errores de consola ni de CSP en el ensayo; sin recursos externos.
- Guía de publicación escrita; el repositorio `shplastics` no cambia.
- `npm run check` en verde, sin debilitar pruebas.

## 7. Decisiones que tomo por omisión (cámbialas si no te sirven)

1. Demo en el navegador (opción A).
2. Dominio en fase 1 (redirección); la fase 2 queda como P-45.
3. Rutas con barra final: `/trazeed/` y `/trazeed/demo/`.
4. La raíz no enlaza al demo; el enlace se comparte directo con cada prospecto. El demo lleva `noindex`.
5. El demo publicado no pide contraseña (cada visitante solo ve sus datos). Si se quiere cerrar, 20i permite proteger una carpeta con usuario y contraseña desde su panel, sin cambiar el código.
6. **Sin aviso de datos ficticios en pantalla** (se respeta ADR-0022). Pero un prospecto que lo abre solo no tiene a nadie que le aclare que son datos de ejemplo: queda como **P-44** para que Fernando decida si la versión publicada lleva una línea discreta en el inicio de sesión.
7. Lo de trazeed vive en `trazabilidad-agro` (ADR-0020); no se toca `shplastics`.
8. Nombre "trazeed" en minúsculas en la página; sin logotipo hasta que exista.

## 8. Riesgos

- **El visitante borra los datos del navegador** o usa modo incógnito: el demo vuelve a la semilla. Es aceptable para un demo.
- **Dos pestañas abiertas** del demo en el mismo navegador: la última que guarda gana. Se documenta; no se resuelve en el demo.
- **El hosting ignora el `.htaccess`:** la CSP sigue en `<meta>`; `nosniff` y `noindex` se pierden en ese caso. Se verifica al publicar.
- **Mantener dos salidas:** cada cambio del demo debe pasar las pruebas en ambas. Las pruebas compartidas lo cubren.
- **Recompilar el sitio de SHPlastics** y subirlo con "borrar lo que sobra" en el cliente FTP borraría `trazeed/`. La guía lo advierte.

## 9. Implementación (2026-12-15)

- **Página "Próximamente":** `sitio/` en la raíz del repositorio (`index.html`, `estilos.css`, `.htaccess`). Una charola de siembra dibujada en SVG con sus plántulas y una fresa; las plántulas brotan una sola vez al cargar (sin movimiento con "reducir movimiento"). Tema claro y oscuro según el sistema; sin JavaScript ni recursos externos.
- **Demo en el navegador:** `demo/src/web/` (almacén en `localStorage`, adaptador de la API, SHA-256 síncrono y sustituto de `node:crypto`). La lógica de la API pasó a `presentation/demo-api.ts` y la usan NestJS y el navegador; `app.js` solo cambia en `api()`.
- **Compilación:** `npm run build:web` (`demo/scripts/build-web.mjs`) arma `demo/dist-web/trazeed/`.
- **Pruebas:** las 12 de la API corren contra NestJS y contra el navegador; nuevas pruebas de huella (igual a `node:crypto` en todos los eventos del caso), del almacén (recarga, todo o nada, versión anterior, datos dañados, navegador sin espacio), del mismo estado en ambas salidas y de la carpeta generada (sin recursos externos y el motor atendiendo la API sin servidor). 104 pruebas en verde con `npm run check`.
- **Ensayo** con Playwright sobre la carpeta servida como archivos estáticos en `/trazeed/`: "Próximamente" en escritorio y en teléfono con tema oscuro; en el demo, inicio de sesión, las nueve pantallas, registrar lote (L-0822), escanear `L-0818-C05` y recargar con el lote todavía ahí. Sin errores de consola ni de CSP y sin peticiones fuera del sitio. Queda el ensayo con `/ensayar-demo` y la verificación en el hosting real.
- **No cambió:** el repositorio `shplastics`, los eventos ni su significado, y la versión local con NestJS. `ARCHITECTURE.md` no describe el demo, así que no se tocó.

## 10. Cierre (2026-12-14)

Fernando subió la carpeta `trazeed/` por FTP. Verificación en el hosting real:

- `https://shplastics.com.mx/trazeed/` muestra "Próximamente"; `/trazeed/demo/` abre el demo con el caso Productor A (8 lotes, 8,058 plántulas en invernadero), sin errores de consola.
- El `.htaccess` se aplica: todas las respuestas de `/trazeed/` llevan la CSP y `nosniff`, y el propio `.htaccess` no se puede descargar (404).
- El sitio de SHPlastics no cambió.

Fernando lo dio por bueno ("funciona como se espera"). Queda abierta P-44 (aviso de datos de ejemplo en el demo publicado) y cambiar el destino de la redirección de `trazeed.com` (guía §4). P-45 se cerró: sin dominio propio en el hosting por el costo adicional; se trabaja con la redirección.

