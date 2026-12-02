# Jarvis · Panel de operaciones

App de demostración para **Orión Partners**, con dos roles: **Jefe** y **Empleado**. Está hecha en React + Vite + Tailwind y lista para conectar a Supabase más adelante. Los datos de ahora son de prueba (nombres inventados).

## Cómo correrla en local

```bash
npm install
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173). También puedes construir y previsualizar:

```bash
npm run build
npm run preview
```

Usa `HashRouter` y `base: './'`, así después se puede publicar en GitHub Pages bajo `/jarvis-panel/` sin romper las rutas.

## Cuentas de prueba

Cualquier contraseña sirve en el demo. También hay botones en el login para entrar directo con cada rol.

| Rol      | Correo              | Persona            |
| -------- | ------------------- | ------------------ |
| Jefe     | `jefe@demo.com`     | Camila Restrepo    |
| Empleado | `empleado@demo.com` | Andrés Molina      |

## Qué incluye

- Vista de jefe: resumen del día, estado del equipo, reuniones, PCs, memorias/reglas (CRUD), reportes y chat con Jarvis.
- Vista de empleado: resumen más simple, alertas, WhatsApp pendiente y chat con Jarvis.
- Sidebar que en el celular se abre como cajón. El chat de Jarvis va en un panel a la derecha (pantallas grandes, vista de jefe) o en su propia página.
- Sesión guardada en `localStorage`, rutas protegidas por rol y cierre de sesión.
- Jarvis responde con contexto de los datos de prueba (tardanzas, reuniones, chats, reglas). La IA real se conecta después: no hay claves de API en este repo.

## Cómo se conecta Supabase

Toda la UI habla con `src/services/*`. Esos servicios hoy leen `src/mocks/*` (y `localStorage` para reglas, alertas leídas y el chat). **La interfaz no importa los mocks directo.**

1. Copia `.env.example` a `.env.local` y llena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
2. En el SQL Editor de Supabase ejecuta `supabase/schema.sql`.
3. Activa Auth y las políticas RLS (el SQL trae un borrador).
4. Cambia cada función de `src/services` para usar el cliente de `src/lib/supabase.ts` cuando `isSupabaseConfigured` sea verdadero.

Hasta que existan esas variables, `supabase` se queda en `null` y la app sigue en modo demo.

## Scripts

- `npm run dev` — desarrollo
- `npm run build` — TypeScript + Vite
- `npm run preview` — sirve la carpeta `dist`
- `npm run lint` — oxlint

Hora mostrada: **America/Bogota**. Textos de la interfaz en español (tuteo).
