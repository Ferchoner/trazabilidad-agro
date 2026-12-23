# Marca Trazeed

Archivos de la identidad visual de Trazeed que usan la página "Próximamente" (`sitio/`) y el demo (`demo/`), según el manual de identidad entregado el 2026-12-17 (ADR-0026, T-021). El manual en PDF y las versiones de una tinta (`logo3`, `logo4`, `logo5`) están en la carpeta compartida del proyecto (`marca/`), no en este repositorio.

## Licencia

- **El nombre Trazeed, el logotipo y el icono son marca** y no quedan bajo la licencia Apache 2.0 de este repositorio (la sección 6 de esa licencia no concede derechos sobre marcas). No se usan fuera de Trazeed sin permiso.
- **Quicksand** (`fuentes/`) es de The Quicksand Project Authors y se distribuye con la SIL Open Font License 1.1 (`fuentes/OFL.txt`). Los `.woff2` son conversiones sin cambios de los `.ttf` entregados (versión 3.006).

## Archivos

| Archivo | Origen | Uso |
| --- | --- | --- |
| `logo-color.svg` | `logo1_TRAZEED.svg` | Logotipo vertical sobre fondo claro |
| `logo-color-oscuro.svg` | `logo2_TRAZEED.svg` | Logotipo vertical sobre fondo oscuro (`#161915`) |
| `icono.svg` | `icono1_TRAZEED.svg` | Icono sobre fondo claro |
| `icono-oscuro.svg` | `icono2_TRAZEED.svg` | Icono sobre fondo oscuro |
| `logo-horizontal.svg`, `logo-horizontal-oscuro.svg` | Armados con los trazos de `logo1` y `logo2` | Encabezados. El manual no trae versión horizontal (P-46): se reemplazan cuando el diseñador entregue la oficial |
| `favicon.svg` | `icono2` sobre un cuadro `#161915` | Pestaña del navegador; se ve en pestañas claras y oscuras |
| `fuentes/quicksand-{300..700}.woff2` | `Quicksand-{Light,Regular,Medium,SemiBold,Bold}.ttf` | Texto de la interfaz |

Los SVG conservan los trazos y colores entregados; solo se quitaron los comentarios de Illustrator y la hoja de estilo interna (los colores pasaron a atributos `fill`), porque la CSP del sitio (`style-src 'self'`) bloquea los estilos dentro del SVG.

## Colores

| Color | Uso |
| --- | --- |
| `#161915` | Texto y fondo oscuro |
| `#303A2D` | Superficies oscuras, charola |
| `#23E270` | Acento: botones (con letra `#161915`), iconos, bordes; texto solo sobre fondo oscuro |
| `#0B7A3A` | Derivado: texto verde sobre fondo claro (`#23E270` sobre blanco da 1.7:1) |

Las páginas cargan estos archivos con rutas relativas: `npm run build:web` copia esta carpeta a `trazeed/marca/` y a `trazeed/demo/marca/`, y el demo local la sirve en `/marca/`.
