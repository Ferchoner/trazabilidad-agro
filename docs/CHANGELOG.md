# CHANGELOG

Formato por versión, como en base-shop. No hay versiones publicadas.

## Sin publicar

- Esqueleto de gobierno del proyecto: `CLAUDE.md`, documentación en `docs/`, 18 ADR, decisiones pendientes y plan del Sprint 0 (ADR-0018).
- Stack decidido: TypeScript con NestJS; PostgreSQL en servidor externo con una base por productor y SQLite en el nodo local (ADR-0007, ADR-0008, ESTUDIO-01).
- El hosting y el servidor se deciden con el primer cliente; mientras tanto, solo entorno local (ADR-0019).
- Repositorio único `Ferchoner/trazabilidad-agro` con esta documentación (ADR-0020).
- Recorrido del kit con el caso Productor A (T-007): prompt de ficha AS-IS probado (v2) y prompt de informe propuesto en `AI_WORKFLOW.md`.
- Kit del consultor v0.2 con las 33 mejoras aprobadas (T-300) y plantilla de configuración del productor (T-301); prompts de ficha AS-IS v3 y de configuración v1 en `AI_WORKFLOW.md`.
- Hallazgos del caso Productor A llevados a la plataforma (T-011): resiembra entre lotes, folio corto con bloques por dispositivo (ADR-0010 aceptada), entregas con varios lotes, ficha de lote imprimible, catálogo de productos con intervalo de seguridad, fecha de la operación aparte de la de captura y PC mínima de referencia.
- Demo para futuros clientes con NestJS local, separado del producto (ADR-0021, T-012): registro de lotes, estado en tres ejes, inventario, entregas, mermas, eventos con anulación y revisión del Excel 2026, con los datos ficticios del Productor A.
- Demo con aspecto de producto y etiquetas (ADR-0022, ADR-0023, T-013): sin avisos de demo, inicio de sesión, etiquetas de lote y tabla con Code 128 en cuatro formatos (térmica 100 × 50, rollos de 80 y 58 mm, carta) e impresión registrada como evento, y lectura con pistola en modo teclado o cámara.
- Demo por charola (ADR-0024, T-014): cada lote tiene sus charolas `FOLIO-Cnn`, un lote puede quedar en varias tablas, se mueven, pierden, resiembran, entregan e imprimen charolas elegidas o escaneadas, el mapa de cavidades marca solo excepciones, el inventario baja hasta la charola y la cantidad sembrada viene prellenada con el máximo de charolas por cavidades. Sin identificador por plántula ni nivel de bloque.
- Demo: aplicación sobre una sola tabla desde la ficha del lote, eligiéndola o escaneando su etiqueta, con aviso de a qué lotes alcanza y hasta cuándo no se entregan; consulta `GET /api/locations/:id/reach` con la misma regla que el evento (T-019).
- trazeed: página "Próximamente" y demo publicado en el hosting estático de shplastics (`/trazeed/` y `/trazeed/demo/`). El demo corre en el navegador con los datos guardados en él, comparte la lógica de la API con la versión NestJS y se genera con `npm run build:web`; guía de publicación por FTP (ADR-0025, T-020).
- Identidad visual de Trazeed en "Próximamente" y en el demo: logotipo e icono del manual, paleta `#161915`, `#303A2D` y `#23E270`, tipografía Quicksand servida desde el propio sitio y favicon de Trazeed, en tema claro y oscuro; la etiqueta impresa no cambia (ADR-0026, T-021).
