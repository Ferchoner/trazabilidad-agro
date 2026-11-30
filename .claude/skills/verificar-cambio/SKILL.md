---
name: verificar-cambio
description: Revisa un diff del demo de trazabilidad y ejecuta las comprobaciones aplicables.
disable-model-invocation: true
---

Cambio o criterio de aceptación: $ARGUMENTS

1. Lee `CLAUDE.md`, `demo/README.md` y los planes, reglas o ADR pertinentes en `docs/`. Determina la base del diff e incluye los archivos nuevos pertinentes.
2. Usa Node.js 24. En `demo/`, instala con `npm ci` si faltan dependencias y ejecuta `npm run check`. Ejecuta `npm run build` si cambia la compilación, el arranque o la entrega. Si cambia `INICIAR_DEMO.bat`, comprueba el arranque en Windows cuando esté disponible.
3. Para movimientos, eventos o inventario, sigue también `../verificar-trazabilidad/SKILL.md`, relativo a esta skill. Para cambios de interfaz, etiquetas o escaneo, usa el procedimiento de `../ensayar-demo/SKILL.md` según el alcance.
4. Pide a `revisor-de-cambios` que revise el diff. Incluye base, fragmentos relevantes, criterios y referencias. Si el agente no está disponible, revisa directamente e indícalo.
5. Reporta hallazgos con archivo y línea, comandos y resultados, y comprobaciones pendientes con su motivo.
