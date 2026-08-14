# MiFacu — frontend + backend

Primera base full-stack de la aplicación académica.

## Ejecutar

Requiere Node.js 20 o superior. Desde esta carpeta:

```bash
npm run dev
```

Luego abrir `http://localhost:3030`.

La dirección local es solamente para desarrollar en tu computadora. Cuando se publique, la aplicación se abrirá con una dirección pública del hosting, por ejemplo `https://mifacu.onrender.com/#dashboard`.

## Publicación online

El backend puede guardar los datos en Supabase cuando recibe las variables `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY`. Si esas variables no existen, continúa usando los archivos JSON de `backend/data/` para desarrollo local. Las claves secretas deben configurarse únicamente como variables privadas del hosting y nunca subirse al repositorio. En Render también configurá `SESSION_SECRET` con una cadena larga y privada para conservar las sesiones después de reiniciar el servicio.

## Estructura

- `frontend/`: interfaz responsive en HTML, CSS y JavaScript modular.
- `backend/server.mjs`: API HTTP y servidor de archivos estáticos.
- `backend/data/users.json`: cuentas, contraseñas protegidas y perfiles.
- `backend/data/states.json`: estado privado por usuario.
- `backend/data/state.json`: datos iniciales heredados de la maqueta anterior.

## API disponible

- `GET /api/health`
- `GET /api/auth/status`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/me`
- `PUT /api/profile`
- `GET /api/state`
- `PUT /api/state`
- `POST /api/reset`
- `GET /api/share/:token`
- `GET /api/share/:token/file`
- `POST /api/share`
- `DELETE /api/share/:token`
- `POST /api/assistant` (opcional, requiere `OPENAI_API_KEY`)
- `GET /api/push/config`
- `POST /api/push/subscriptions`
- `DELETE /api/push/subscriptions`
- `POST /api/push/test`

### Contenido compartido

Desde MiFacu se puede compartir un plan de estudios, un horario o un material mediante un enlace de solo lectura. Los materiales compartidos conservan la materia, la unidad, las etiquetas, el contenido editable y el archivo adjunto, si existe. Quien recibe el enlace puede guardarlo como una copia independiente dentro de su estudio activo; los cambios posteriores de una cuenta no modifican la copia de la otra.

Los enlaces nuevos tienen vencimiento autom&aacute;tico de 7, 30 o 90 d&iacute;as. La persona que los crea puede copiarlos y revocarlos desde la secci&oacute;n **Compartidos**; una vez vencidos o revocados, tanto la vista como la descarga dejan de estar disponibles. Los enlaces creados antes de esta mejora se conservan sin vencimiento para no romperlos, pero tambi&eacute;n pueden revocarse.

La respuesta p&uacute;blica se construye con una lista expl&iacute;cita de campos permitidos: nunca incluye datos de acceso, perfil, calificaciones, estados, parciales, otros apuntes ni proyectos.

### Asistente de apuntes

La sección opcional de Asistente de apuntes permite resumir, explicar, crear preguntas, crear tarjetas y preparar una guía de estudio. Para activarla, configurá `OPENAI_API_KEY` como variable privada en Render. La clave nunca se envía al navegador. Si no se configura, el resto de la aplicación continúa funcionando y solo el asistente queda deshabilitado.

La API protege el estado, el perfil y las suscripciones por dispositivo con la sesión de cada cuenta. La interfaz usa una estética blanco/gris, menú superior con submenús, perfil con foto, calendario mensual con navegación entre meses y avisos desde 14 días antes hasta el día del evento.

### Notificaciones Web Push

Cuando Web Push está configurado, MiFacu revisa los eventos cada minuto y, desde las 9:00 en la zona horaria elegida, envía como máximo un aviso genérico por dispositivo y por día, incluso si la aplicación está cerrada. Los títulos, materias, fechas y horarios no se incluyen en el mensaje externo: se consultan únicamente al abrir el calendario de MiFacu. Sin configuración VAPID, continúan funcionando los avisos locales mientras la aplicación está abierta.

Para activarlo en producción:

1. Ejecutá `npm run generate:vapid` una sola vez y guardá ambas claves en un lugar seguro.
2. Ejecutá `backend/supabase-push-subscriptions.sql` en el SQL Editor de Supabase.
3. En Render configurá `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `PUSH_TIME_ZONE` y, si querés cambiar las 9:00 predeterminadas, `PUSH_DELIVERY_HOUR`.

`VAPID_SUBJECT` debe ser un contacto válido, por ejemplo `mailto:tu-email@example.com`, y las claves VAPID deben mantenerse estables: cambiarlas invalida las suscripciones existentes.

### Recuperación de contraseña

Ejecutá `backend/supabase-password-resets.sql` en el SQL Editor de Supabase. En Render configurá `APP_URL`, `BREVO_API_KEY`, `BREVO_FROM_EMAIL` y `BREVO_FROM_NAME` como variables privadas. Sin Brevo, el entorno local muestra el enlace de recuperación para probarlo; en producción nunca se muestra ese enlace.
