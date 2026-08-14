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
- `POST /api/assistant` (opcional, requiere `OPENAI_API_KEY`)

### Asistente de apuntes

La sección opcional de Asistente de apuntes permite resumir, explicar, crear preguntas, crear tarjetas y preparar una guía de estudio. Para activarla, configurá `OPENAI_API_KEY` como variable privada en Render. La clave nunca se envía al navegador. Si no se configura, el resto de la aplicación continúa funcionando y solo el asistente queda deshabilitado.

La API ya protege el estado y el perfil con sesión. La interfaz usa una estética blanco/gris, menú superior con submenús, perfil con foto, calendario mensual con navegación entre meses y avisos desde 14 días antes hasta el día del evento. Los avisos del navegador se revisan al abrir MiFacu y cada minuto mientras la aplicación está abierta; las notificaciones con la aplicación cerrada requieren integrar Web Push y un servicio de entrega en la siguiente etapa.

### Recuperación de contraseña

Ejecutá `backend/supabase-password-resets.sql` en el SQL Editor de Supabase. En Render configurá `APP_URL`, `BREVO_API_KEY`, `BREVO_FROM_EMAIL` y `BREVO_FROM_NAME` como variables privadas. Sin Brevo, el entorno local muestra el enlace de recuperación para probarlo; en producción nunca se muestra ese enlace.
