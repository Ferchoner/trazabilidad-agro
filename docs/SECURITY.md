# SECURITY

Estado: borrador del Sprint 0.

## Principios

Seguridad por diseño, mínimo privilegio, validación de toda entrada, errores sin detalles internos, logs sin datos sensibles. El escenario principal es una red local de un productor, no Internet: el riesgo es más de acceso indebido entre empleados, pérdida de datos y manipulación de registros que de ataques externos.

## Autenticación

Usuarios locales con PIN o contraseña guardados con hash lento con sal (PENDIENTE: algoritmo según stack; base-shop usa Argon2id). Sesión con token aleatorio y expiración. P-40 decide PIN o contraseña y su longitud mínima.

Teléfonos personales (caso Productor A, H-13): la captura se hace en teléfonos de los trabajadores. Cada persona inicia sesión con su usuario aunque el teléfono sea de otro; la sesión expira sola; el teléfono no guarda PIN ni contraseña; la cola de eventos se borra al sincronizarse; un administrador puede revocar un dispositivo. Qué datos quedan en el teléfono y por cuánto tiempo se cierra con P-40 y P-41.

## Autorización

Permisos por rol con la matriz de `REQUIREMENTS.md` §4, verificados en el servidor para cada evento. Un evento lleva siempre el usuario autenticado, no el que diga el cliente.

## Integridad de registros

- Eventos inmutables; anulación con motivo y usuario (ADR-0011).
- Huella de contenido por evento para detectar alteraciones en la sincronización.
- PENDIENTE: encadenar huellas para detectar alteraciones directas al archivo de base de datos, si alguna normativa lo exige (P-19).

## Red local

- La aplicación escucha en la red local para teléfonos y tablets. Por defecto HTTP; HTTPS local (P-06) habilita PWA y cámara.
- La sincronización entre nodos exige clave compartida; la clave no se versiona.
- Con servidor externo (ADR-0008; proveedor con el cliente, ADR-0019): TLS obligatorio, autenticación de cada nodo local y de cada usuario remoto (P-08); la base de cada productor aislada en su propia base de datos.

## Respaldos

Respaldo automático diario y manual; prueba de restauración como criterio de aceptación (P-05). Un respaldo contiene datos personales de clientes del productor y se trata igual que la base.

Cortes de luz (caso Productor A, H-12: sin no-break): la base local se configura para que un apagón no la corrompa ni pierda eventos confirmados, y T-106 lo prueba cortando el proceso durante una escritura.

## Datos personales

El MVP guarda nombres de usuarios del productor y nombre de sus clientes en las entregas. Aviso y conservación conforme a la ley mexicana de protección de datos: PENDIENTE (P-41).

## Gestión de secretos

Configuración sensible (clave de sincronización, PIN iniciales) fuera del repositorio, con un archivo de ejemplo sin valores reales, como `.env.example` en base-shop.

## Demo para futuros clientes (ADR-0021)

El demo de `demo/` no tiene PIN ni contraseña (P-40): el usuario se elige en una pantalla de inicio de sesión (ADR-0022), se recuerda en el navegador y viaja en un encabezado, así que no cumple "Autorización" de arriba y no se usa con datos reales. Mitigaciones: solo datos ficticios, escucha en `127.0.0.1` salvo que se pida `HOST=0.0.0.0`, permisos por rol verificados en el servidor, cabeceras CSP y `nosniff`, todo texto escapado en la interfaz y errores sin detalles internos. Sin avisos de demo en pantalla (ADR-0022), los datos ficticios no se distinguen a la vista: quien presenta lo aclara. El código leído por la pistola o la cámara se valida (ASCII imprimible, hasta 40 caracteres) y solo se consulta; la cámara se pide solo al pulsar su botón y se apaga al leer o cerrar.

El demo publicado en `shplastics.com.mx/trazeed/demo/` (ADR-0025) no tiene servidor: la API corre en el navegador del visitante y los eventos se guardan en su `localStorage`, así que cada visitante solo ve y cambia sus propios datos y nada se envía a un servidor; la falta de PIN no expone datos de otros. La CSP va en `<meta>` de cada página y en `trazeed/.htaccess` junto con `nosniff` y `Referrer-Policy`; el demo lleva `noindex`. No hay recursos externos: los logos y la tipografía Quicksand se sirven desde el propio sitio (ADR-0026), sin Google Fonts. Los datos de acceso al FTP del hosting no se guardan en el repositorio ni en el proyecto: la subida la hace Fernando.

## Auditoría

El almacén de eventos es la auditoría de negocio. Además: inicios de sesión, fallos de autenticación, importaciones, sincronizaciones y respaldos se registran.
