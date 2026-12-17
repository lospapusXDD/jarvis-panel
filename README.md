# Jarvis - Sistema de Asistente para Empresa

> **Nota:** Esto es un testeo. Aún no está confirmado ni es la versión final.

Aplicación web con dos roles: **Jefe** y **Empleado**.

## Stack
- React + Tailwind CSS
- Datos mock por ahora (pendiente conectar a Supabase)

## Roles en Supabase
- `owner` y `admin` → Interfaz de Jefe
- `member` → Interfaz de Empleado

**Importante:** El usuario que actualmente aparece como `owner` no es necesariamente el jefe real del sistema. Usar los roles anteriores para mostrar la vista correspondiente.

## Estructura
- Vistas separadas para Jefe y Empleado
- Datos de ejemplo (mock) listos para ser reemplazados

## Pendiente
- Conectar a Supabase (Auth + Database)
- Reemplazar datos mock por datos reales
- Integrar agente de IA (Anthropic Claude)
- WhatsApp, calendarios y monitoreo de PCs

## Cómo continuar
Este frontend está en fase de testeo. 
Conectar a Supabase y usar los roles `owneradmin` para la vista de Jefe y `member` para Empleado.


## ⚠️ Login de demostración
El login actual (`src/services/auth.ts`) **acepta cualquier contraseña** para `jefe@demo.com` y `empleado@demo.com` y no protege nada: es solo para ver la interfaz con datos de prueba. No pongas datos reales hasta conectar Supabase Auth.

## Base de datos (supabase/schema.sql)
Incluye RLS en todas las tablas con funciones `SECURITY DEFINER` (`is_jefe()`, `current_employee_id()`, `current_profile_id()`): el jefe ve y edita todo; el empleado solo ve lo suyo (su ficha, sus alertas, sus chats, sus reuniones y su PC) y no puede cambiarse el rol.
