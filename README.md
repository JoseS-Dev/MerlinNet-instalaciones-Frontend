# MerlinNet Instalaciones — Frontend

Aplicación web de **MerlinNet Instalaciones**. Incluye la landing pública, el flujo de autenticación, el panel de administración, el panel técnico y el asistente para registrar instalaciones.

Interfaz y contenido en español.

---

## 1. Qué hace la aplicación

| Módulo | Para quién | Contenido |
| --- | --- | --- |
| Landing | Público | Presentación del servicio, beneficios, equipos, contacto, páginas legales |
| Autenticación | Público | Login, registro por invitación, verificación de cuenta, recuperación y cambio de contraseña |
| Panel de administración | Rol `Administrador` | Métricas, instalaciones, materiales, invitaciones, suscripciones, equipos, usuarios, notificaciones, perfil |
| Panel técnico | Rol `Usuario` (Técnico) | Inicio con métricas propias, instalaciones, equipos, notificaciones, perfil |
| Asistente de instalaciones | Ambos roles | Wizard de 4 pasos para crear o editar una instalación |

Las notificaciones llegan en tiempo real por WebSocket (Socket.IO).

---

## 2. Tecnologías

- **React 19.3** + **TypeScript ~7**
- **Vite 8** (Rolldown) con **React Compiler**
- **React Router 7** — rutas declarativas y carga diferida (`lazy`)
- **Tailwind CSS v4** — configuración CSS-first, sin `tailwind.config.js`
- **Leaflet** — mapa y geocodificación de direcciones
- **Socket.IO Client** — notificaciones en vivo
- **Oxlint** — linter
- **pnpm** — gestor de paquetes

Otras librerías: `lucide-react` (iconos), `sweetalert2` (diálogos), `react-spinners` (loaders), `clsx` + `tailwind-merge` (clases), `react-router-hash-link` (anclas de la landing).

---

## 3. Requisitos

- Node.js 20 o superior (el workflow de CI/CD usa Node.js 24)
- pnpm 9 o superior

---

## 4. Instalación y ejecución

```bash
pnpm install
cp .env.example .env.local   # luego completa los valores
pnpm dev
```

Scripts disponibles:

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo con recarga en caliente |
| `pnpm build` | Verifica tipos (`tsc -b`) y genera el build en `dist/` |
| `pnpm lint` | Analiza el código con Oxlint |
| `pnpm preview` | Sirve localmente el build generado |

> No agregues `package-lock.json` ni `yarn.lock`. El proyecto usa pnpm.

---

## 5. Variables de entorno

La aplicación **no arranca** si falta alguna variable: `src/shared/config/validation/env.ts` las valida al iniciar y lanza un error con el nombre faltante.

| Variable | Uso |
| --- | --- |
| `VITE_BACKEND_URL` | URL base de la API REST |
| `VITE_WS_URL` | URL del servidor Socket.IO |
| `VITE_UPLOADS_URL` | URL base de archivos subidos (fotos, documentos) |
| `VITE_SITE_TICKETS_URL` | Mesa de ayuda / tickets |
| `VITE_SUPPORT_NUMBER` | Número de soporte (WhatsApp) |
| `VITE_SUPPORT_EMAIL` | Correo de soporte |
| `VITE_INSTAGRAM_URL` | Perfil de Instagram |
| `VITE_MAIN_SITE_URL` | Sitio principal de la empresa |
| `VITE_PAYMENT_URL` | Página de pagos |
| `VITE_ADDRESS_URL` | Ubicación de la empresa (mapa) |
| `VITE_WHATSAPP_URL` | Enlace directo de WhatsApp |

Los valores se leen solo desde `src/shared/config/constant.ts`. No uses `import.meta.env` directamente en componentes.

---

## 6. Estructura del proyecto

```
src/
├── main.tsx                     Punto de entrada: <BrowserRouter> + <App />
├── app/
│   ├── App.tsx                  Importa los estilos y monta los proveedores globales
│   ├── Router.tsx               Todas las rutas de la aplicación
│   ├── ProtectedRoute.tsx       Control de acceso por rol
│   ├── layouts/                 Layouts: público, admin, técnico y autenticación
│   └── providers/               AuthProvider y NotificationsProvider (contexto global)
├── components/
│   ├── ui/                      Primitivas: Button, Input, Modal, Select, SideBar, Tabs...
│   └── common/                  Piezas compartidas: Loader, 404, métricas, notificaciones
├── features/
│   ├── static/                  Landing y páginas legales
│   ├── auth/                    Login, registro, verificación, contraseñas
│   ├── admin/                   Panel del administrador
│   ├── technical/               Panel del técnico
│   └── installations/           Asistente de instalaciones (compartido)
├── shared/
│   ├── config/                  Enums, constantes, navegación, catálogos
│   ├── lib/                     Cliente HTTP, sesión, utilidades
│   ├── hooks/                   Hooks reutilizables (socket, modales, paginación)
│   ├── types/                   Tipos de API y de dominio
│   └── validate/                Reglas y expresiones de validación
└── assets/styles/App.css        Tokens de diseño y animaciones
```

Cada feature sigue la misma organización interna:

```
features/<dominio>/
├── api/<recurso>/<recurso>.api.ts   Servicio que consume el backend
├── hooks/<recurso>/useXxx.ts        Estado, efectos y llamadas
├── components/<área>/Xxx.tsx        Componentes del dominio
└── pages/Xxx.tsx                    Página; se re-exporta en pages/index.ts
```

### Flujo de datos

```
Componente  →  Hook del feature  →  Servicio (clase)  →  fetchWithToken  →  API
```

- Los componentes no llaman `fetch` directamente.
- Los servicios son clases con métodos por operación (p. ej. `SessionService.loginUser`).
- Los hooks manejan `loading`, errores y la actualización de la lista.
- Las respuestas siguen el formato `{ success, message, data, meta? }` (`src/shared/types/api/api.types.ts`).

---

## 7. Autenticación y sesión

1. El usuario inicia sesión en `/login` (`POST /sessions/login`).
2. El backend devuelve un **access token** y deja un **refresh token** en una cookie `httpOnly`.
3. El access token se guarda **solo en memoria** (`src/shared/lib/session-client.ts`), nunca en `localStorage`.
4. Cuando el token está por expirar (60 s antes, según su `exp`), se renueva automáticamente contra `POST /sessions/refresh`.
5. Al recargar la página, `AuthProvider` intenta refrescar la sesión (timeout de 8 s) y luego carga el usuario.
6. `fetchWithToken` añade la cabecera `Bearer`, envía cookies, aplica un timeout de 15 s y reintenta una vez las peticiones `GET`. Si recibe `401`, intenta refrescar y repetir una vez; si falla, cierra la sesión y redirige a `/login?next=<ruta>` para volver después.

### Roles

| Enum | Valor | Panel |
| --- | --- | --- |
| `UserRole.Administrador` | `"Administrador"` | `/admin/*` |
| `UserRole.Usuario` | `"Usuario"` | `/technical/*` |

`ProtectedRoute` valida el rol. Si el usuario no tiene permiso, se le redirige al inicio de su propio panel.

---

## 8. Rutas

| Ruta | Vista |
| --- | --- |
| `/` | Landing |
| `/terminos`, `/politicas` | Páginas legales |
| `/login` | Inicio de sesión |
| `/registro`, `/validar-invitacion` | Registro (el enlace de invitación trae el código en la URL) |
| `/verificar-cuenta` | Verificación de cuenta |
| `/cambiar-contraseña` | Definición de contraseña |
| `/recuperar-contraseña` | Recuperación de contraseña |
| `/admin/inicio` | Panel de administración |
| `/admin/instalaciones` | Listado de instalaciones |
| `/admin/instalaciones/nueva` | Nueva instalación (wizard) |
| `/admin/instalaciones/editar/:id` | Editar instalación (wizard) |
| `/admin/materiales` | Materiales |
| `/admin/invitaciones` | Invitaciones |
| `/admin/suscripciones` | Suscripciones |
| `/admin/equipos` | Equipos de trabajo |
| `/admin/usuarios` | Usuarios |
| `/admin/notificaciones` | Notificaciones |
| `/admin/perfil` | Perfil |
| `/technical/inicio` | Panel técnico |
| `/technical/instalaciones` | Instalaciones |
| `/technical/instalaciones/nueva` | Nueva instalación (wizard) |
| `/technical/instalaciones/editar/:id` | Editar instalación (wizard) |
| `/technical/equipos` | Equipos |
| `/technical/notificaciones` | Notificaciones |
| `/technical/perfil` | Perfil |
| `*` | Página 404 |

Todas las vistas se cargan con `lazy()` y muestran `<Loader />` mientras descargan.

Para añadir una página: créala en `features/<dominio>/pages/`, expórtala en `pages/index.ts` y regístrala en `routesConfig` (`src/app/Router.tsx`). Si debe aparecer en el menú, añádela a `MENU_ITEMS` en `src/shared/config/navigation.ts`.

---

## 9. Asistente de instalaciones

El wizard se comparte entre ambos paneles y se guarda en `src/features/installations/hooks/useInstallationWizard.ts`.

| Paso | `id` | Contenido |
| --- | --- | --- |
| 1 | `client` | Datos personales, plan y cuadrilla |
| 2 | `address` | Dirección con mapa Leaflet y geocodificación |
| 3 | `technical` | Datos de red y equipo |
| 4 | `archives` | Fotos de la NAP y materiales usados |

- Cada paso valida antes de permitir avanzar.
- Los límites de longitud, el tamaño máximo por foto (10 MB) y el máximo de fotos por NAP (6) están en `src/shared/config/constant.ts` y coinciden con las validaciones del backend.
- El wizard también se usa en modo edición con el `:id` de la ruta.

---

## 10. Notificaciones en tiempo real

- `NotificationsProvider` (`src/app/providers/NotificationProvider.tsx`) carga las notificaciones una vez por sesión.
- Abre **un solo socket** en el canal `/notifications` mediante `useSocket`.
- Cada evento `notification` se agrega al inicio de la lista.
- Expone `notifications`, `unreadCount`, `hasUnread`, `markAsRead`, `markAllAsRead` y `refresh` mediante `useNotificationsContext()`.
- Si la conexión falla por sesión expirada, renueva el token y reconecta una vez.

---

## 11. Estilos y diseño

Los estilos usan **Tailwind CSS v4** con configuración CSS-first en `src/assets/styles/App.css` (`@theme static`). No existe `tailwind.config.js`.

Usa los tokens del tema en lugar de valores arbitrarios:

- **Colores:** `merlin-bg`, `merlin-surface`, `merlin-ink`, `merlin-muted`, `merlin-accent`, `merlin-gold`, `merlin-success`, `merlin-danger`, `merlin-line`, `merlin-whatsapp`.
- **Tipografía:** `font-display`, `font-serif`, `font-mono`; escalas `text-hero`, `text-section`, `text-body`, `text-card-title`, `text-eyebrow`, `text-label`.
- **Radios:** `rounded-merlin`, `rounded-pill`.
- **Sombras:** `shadow-merlin-sm`, `shadow-merlin`, `shadow-merlin-lg`.
- **Contenedor:** `--container-merlin` (1140 px) genera `max-w-merlin`.
- **Animaciones:** `animate-network-flow`, `animate-node-pulse`, `animate-carousel-in`, `animate-signal-arc`, `animate-signal-ping`, `animate-signal-pulse`, `animate-loader-sweep`.

Reglas:

- `App.css` se importa una sola vez, en `src/app/App.tsx`.
- Las fuentes se cargan desde Google Fonts en `index.html`; no quites ese enlace.
- Para crear una animación nueva, agrega primero su `@keyframes` en `App.css`.
- Combina clases condicionales con `cn()` (`src/shared/lib/cn.ts`).

---

## 12. Convenciones de código

- Importa siempre con el alias `@/` → `src/`. Evita rutas relativas largas.
- Usa `import type` para los tipos (`verbatimModuleSyntax` está activo).
- Elimina variables sin usar: `noUnusedLocals` y `noUnusedParameters` rompen el build.
- Nombres de dominio, enums y textos de interfaz en español.
- Los enums de `src/shared/config/enum.ts` deben coincidir con los valores del backend.
- Ejecuta `pnpm build` después de cambios de TypeScript. Es el único typecheck del proyecto.

---

## 13. CI/CD y despliegue

El repositorio cuenta con un pipeline en GitHub Actions definido en `.github/workflows/actions.yml` y configuración de despliegue en `vercel.json`.

### Flujo de GitHub Actions (`MerlinNet Frontend Instalaciones CI/CD`)

- **Disparadores:** `push` y `pull_request` hacia `main`.
- **Concurrencia:** una ejecución por rama (`${{ github.workflow }}-${{ github.ref }}`). En `main` no se cancela una ejecución en curso; en ramas de PR sí se cancela al llegar un push nuevo.
- **Permisos:** mínimos (`contents: read`).
- **Entorno:** `ubuntu-latest`, Node.js 24, `pnpm/action-setup@v4` con caché sobre `pnpm-lock.yaml`, timeout de 15 min por job.

| Job | Cuándo corre | Pasos principales |
| --- | --- | --- |
| `ci` (`CI MerlinNet Frontend Instalaciones`) | `push` y `pull_request` a `main` | `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm exec vite build`, `pnpm audit --prod --audit-level high` (`continue-on-error: true`) |
| `deploy` (`CD MerlinNet Frontend Instalaciones (Vercel)`) | Solo `push` a `main` tras aprobar `ci` (`environment: production`) | `npx vercel pull --yes --environment=production`, `npx vercel build --prod`, `npx vercel deploy --prebuilt --prod` |

### Secrets requeridos en GitHub Actions

Definir en **Settings → Secrets and variables → Actions** (repositorio o entorno `production`):

- **Variables de build (`VITE_*`):** `VITE_BACKEND_URL`, `VITE_WS_URL`, `VITE_UPLOADS_URL`, `VITE_WHATSAPP_NUMBER`, `VITE_SUPPORT_NUMBER`, `VITE_SUPPORT_EMAIL`, `VITE_INSTAGRAM_URL`, `VITE_MAIN_SITE_URL`, `VITE_PAYMENT_URL`, `VITE_ADDRESS_URL`, `VITE_WHATSAPP_URL`.
- **Vercel (`deploy`):** `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

### Configuración de Vercel (`vercel.json`)

- **Framework y build:** `vite`, `installCommand: pnpm install --frozen-lockfile`, `buildCommand: pnpm build`, `outputDirectory: dist`, `trailingSlash: false`.
- **Routing SPA:** rewrite `/(.*)` → `/index.html`.
- **Caché:** `public, max-age=31536000, immutable` para `/assets/(.*)` y `no-cache, must-revalidate` para `/index.html`.
- **Cabeceras de seguridad:** `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`.

> **Desalineaciones pendientes en `.github/workflows/actions.yml`:**
> - El job `ci` ejecuta `pnpm typecheck` y `pnpm test`, pero esos scripts no existen aún en `package.json`.
> - El comentario del paso `Instalar pnpm` espera el campo `packageManager` en `package.json`, que actualmente no está declarado.
> - El workflow declara el secret `VITE_WHATSAPP_NUMBER`, mientras que `src/shared/config/validation/env.ts` y `.env.example` requieren `VITE_SITE_TICKETS_URL`.
> - El workflow escucha la rama `main` (en minúscula), mientras que la rama principal en git local figura como `Main`.

---

## 14. Documentación relacionada

- `AGENTS.md` — guía técnica y reglas para agentes y desarrolladores.
- `docs/analisis-y-recomendaciones.md` — análisis del proyecto y recomendaciones (no son reglas).
