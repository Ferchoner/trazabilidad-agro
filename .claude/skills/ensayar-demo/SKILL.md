---
name: ensayar-demo
description: Ensaya en navegador la presentación de Productor A con una base SQLite independiente.
disable-model-invocation: true
---

Recorrido o foco del ensayo: $ARGUMENTS

1. Lee `demo/README.md` y el plan pertinente en `docs/planes/`. Desde la raíz, entra a `demo/`. Usa Node.js 24 e instala con `npm ci` si faltan dependencias.
2. Crea un directorio temporal nuevo y apunta `DEMO_DB` a un archivo SQLite nuevo dentro de él. Usa `HOST=127.0.0.1` y un puerto libre. Ejemplo en Bash desde `demo/`:

   ```bash
   ensayo_dir="$(mktemp -d)"
   DEMO_DB="$ensayo_dir/productor-a.sqlite" HOST=127.0.0.1 PORT=3100 npm start
   ```

   Abre la URL local correspondiente. Si el navegador no está disponible, comprueba el arranque y registra el recorrido visual como pendiente.
3. Presenta los datos como el caso ficticio Productor A. Con los roles habilitados, abre un lote, localiza una charola mediante el campo de escaneo, abre su mapa de cavidades y mueve una charola a otra ubicación. Comprueba el cambio en la ficha, las cantidades en inventario y el evento correspondiente. Completa con una etiqueta o una entrega según el objetivo. Elige códigos y destinos válidos a partir del estado visible.
4. Para etiquetas, abre la vista previa del formato elegido y comprueba el tamaño previsto, el código y el texto. Si hay hardware, prueba la pistola en modo teclado con Enter y lee la etiqueta impresa a escala 100 % con el papel configurado. Registra por separado el evento `LabelPrinted`, la salida física y la lectura. La entrada manual es una comprobación de interfaz.
5. Cierra el servidor de ensayo al terminar. Registra qué pasos se completaron en navegador, qué verificaste con equipo físico y qué queda pendiente.
