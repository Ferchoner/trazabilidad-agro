# Publicar trazeed y el demo en el hosting de shplastics (T-020, ADR-0025)

Guía para Fernando. La subida la haces tú desde tu equipo con tu cliente FTP: los datos de acceso al FTP no se guardan en el repositorio ni en el proyecto.

## 1. Generar la carpeta

Requisitos: Node.js 24 y el repositorio actualizado.

```bash
cd demo
npm install            # solo la primera vez o si cambió package.json
npm run build:web
```

Queda en `demo/dist-web/trazeed/`:

```text
trazeed/
├── .htaccess          cabeceras de seguridad (archivo oculto: que tu cliente FTP lo suba)
├── index.html         "Próximamente"
├── estilos.css
└── demo/
    ├── index.html
    ├── motor.js       el demo completo, corre en el navegador
    └── app.js, estilos.css, tema.js, codigo128.js, escaner.js
```

## 2. Subir por FTP

1. Conéctate al FTP de shplastics.com.mx y entra a la carpeta raíz pública del sitio: donde ves el `index.html` de SHPlastics y la carpeta `_nuxt` (normalmente `public_html/`).
2. Sube la carpeta `trazeed` completa ahí, junto a lo que ya está. No borres ni reemplaces nada de SHPlastics.
3. Revisa que se haya subido `trazeed/.htaccess`. Algunos clientes FTP ocultan los archivos que empiezan con punto; en FileZilla: menú Servidor › Forzar mostrar archivos ocultos.

## 3. Verificar

| Abre | Debe verse |
| --- | --- |
| `https://shplastics.com.mx/trazeed/` | La página de trazeed con la charola y "Próximamente". |
| `https://shplastics.com.mx/trazeed/demo/` | El inicio de sesión del demo (Productor A). |
| `https://shplastics.com.mx/` | El sitio de SHPlastics, igual que antes. |

En el demo: entra con un usuario, registra un lote y recarga la página. El lote sigue ahí. En otro navegador o en modo incógnito no aparece, porque cada navegador tiene sus propios datos.

Si al abrir cualquiera de las dos sale "Error 500", el hosting no acepta algo del `.htaccess`: borra `trazeed/.htaccess` del servidor y vuelve a probar. La página sigue protegida por la CSP que va dentro de cada `index.html`. Avísame para ajustarlo.

## 4. Redirección de trazeed.com (fase 1)

Hoy `trazeed.com` redirige a `https://shplastics.com.mx/trazeed`, sin barra al final, y la redirección no pasa la ruta (`trazeed.com/demo` da 404).

En el panel de tu proveedor del dominio `trazeed.com`, en la redirección o el reenvío del dominio:

1. Cambia el destino a `https://shplastics.com.mx/trazeed/`, con la barra final.
2. Si existe la opción "reenviar la ruta" (path forwarding o "forward path"), actívala: así `trazeed.com/demo/` llegará a `shplastics.com.mx/trazeed/demo/`. Si no existe, comparte el enlace del demo completo: `https://shplastics.com.mx/trazeed/demo/`.
3. Usa una redirección permanente (301) cuando estés seguro del destino; mientras pruebas, una temporal (302) evita que los navegadores la recuerden.

## 5. trazeed.com con dominio propio (fase 2, P-45)

Descartado por ahora (Fernando, 2026-12-14): agregar el dominio al hosting tiene costo adicional, así que se sigue con la redirección de la fase 1. Los pasos quedan por si se retoma.

Para que en la barra se vea `trazeed.com` y no `shplastics.com.mx`:

1. En el panel del hosting (parece 20i, StackCP), agrega `trazeed.com` al paquete de shplastics como dominio adicional o crea un paquete aparte para trazeed.
2. Haz que la carpeta de `trazeed.com` sea la misma `trazeed/` que subiste (o sube ahí su contenido).
3. Apunta el DNS de `trazeed.com` al hosting, quita la redirección del proveedor del dominio y emite el certificado SSL (Let's Encrypt) para `trazeed.com` y `www.trazeed.com`.

Los mismos archivos sirven sin cambios: todas las rutas son relativas.

## 6. Actualizar el demo publicado

Después de un cambio al demo integrado en `main`:

1. `git pull` y `npm run build:web`.
2. Por FTP, reemplaza solo el contenido de `trazeed/demo/`.
3. Si el cambio altera los datos del caso o el significado de lo guardado, sube la versión de `STORAGE_KEY` en `src/web/web-event-store.ts` antes de compilar: así los navegadores descartan lo anterior y cargan el caso de nuevo.

## 7. Cuidados

- **Al volver a subir el sitio de SHPlastics**, no uses la opción del cliente FTP que borra en el servidor lo que no está en tu carpeta local: se llevaría `trazeed/`.
- **El demo publicado no pide contraseña.** Cada visitante solo ve y cambia sus propios datos, guardados en su navegador; nada se envía a un servidor. Si quieres cerrarlo, el panel del hosting permite proteger la carpeta `trazeed/demo/` con usuario y contraseña, sin cambiar el código.
- **No aparece en buscadores**: el demo lleva `noindex`. La página "Próximamente" sí puede aparecer.
- **Dos pestañas del demo** en el mismo navegador: la última que guarda gana. Para presentar, usa una sola pestaña.
