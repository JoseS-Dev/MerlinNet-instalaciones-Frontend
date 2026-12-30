# AGENTS.md

Guía técnica del frontend de **MerlinNet Instalaciones**. Interfaz en español: landing pública, autenticación, panel de administración, panel técnico y asistente de instalaciones.

## Stack

- React 19.3 + TypeScript ~7 + Vite 8 (Rolldown).
- React Router 7 (`react-router-dom`) con rutas declarativas en `src/app/Router.tsx`.
- Tailwind CSS v4 vía `@tailwindcss/vite` (configuración CSS-first, sin `tailwind.config.js`).
- Librerías ya instaladas: `lucide-react`, `socket.io-client`, `leaflet` + `leaflet-control-geocoder`, `sweetalert2`, `react-spinners`, `clsx`, `tailwind-merge`, `react-router-hash-link`.
- React Compiler activo con `@rolldown/plugin-babel` + `babel-plugin-react-compiler`.
- Linter: Oxlint (no ESLint). No hay runner de tests configurado en `package.json`. CI/CD en GitHub Actions (`.github/workflows/actions.yml`) con despliegue a Vercel (`vercel.json`).

## Comandos

El gestor de paquetes es **pnpm** (`pnpm-lock.yaml`). No agregues lockfiles de npm o yarn.

- `pnpm install`
- `pnpm dev` — servidor de desarrollo con HMR.
- `pnpm build` — `tsc -b && vite build`. Es el único typecheck; ejecútalo después de cambios TS no triviales.
- `pnpm lint` — Oxlint. No hay script de autofix y las reglas con tipos no están activas.
- `pnpm preview` — sirve el build de `dist/`.

## CI/CD y despliegue

- **Workflow:** `.github/workflows/actions.yml` (`MerlinNet Frontend Instalaciones CI/CD`).
  - **Triggers:** `push` y `pull_request` a `main`.
  - **Concurrencia:** por rama; `cancel-in-progress` activo en PRs y desactivado en `main`.
  - **Permisos:** `contents: read`.
  - **Runtime:** `ubuntu-latest`, Node.js 24, `pnpm/action-setup@v4` con caché en `pnpm-lock.yaml`, `timeout-minutes: 15` por job.
- **Job `ci`:** `pnpm install --frozen-lockfile` → `pnpm lint` → `pnpm typecheck` → `pnpm test` → `pnpm exec vite build` → `pnpm audit --prod --audit-level high` (`continue-on-error: true`).
- **Job `deploy`:** `needs: ci`, solo `push` a `main`, `environment: production`, ejecuta `vercel pull --yes --environment=production`, `vercel build --prod` y `vercel deploy --prebuilt --prod` con `VERCEL_TOKEN`, `VERCEL_ORG_ID` y `VERCEL_PROJECT_ID`.
- **Secrets de build:** el workflow lee las `VITE_*` desde GitHub Secrets (`Settings > Secrets and variables > Actions`).
- **`vercel.json`:** `framework: vite`, `installCommand: pnpm install --frozen-lockfile`, `buildCommand: pnpm build`, `outputDirectory: dist`, `trailingSlash: false`, rewrite SPA `/(.*)` → `/index.html`, caché inmutable para `/assets/*`, `no-cache` para `/index.html` y cabeceras de seguridad (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, `Cross-Origin-Opener-Policy`).
- **Desalineaciones actuales entre `.github/workflows/actions.yml` y el repo:**
  - `pnpm typecheck` y `pnpm test` no existen aún en `package.json`.
  - `package.json` no tiene campo `packageManager` (requerido por `pnpm/action-setup@v4` si no se fija `version`).
  - `actions.yml` declara `VITE_WHATSAPP_NUMBER`, pero `src/shared/config/validation/env.ts` y `.env.example` exigen `VITE_SITE_TICKETS_URL`.
  - `actions.yml` apunta a `main` (minúscula), mientras que la rama local figura como `Main`.

## Variables de entorno

`src/shared/config/validation/env.ts` valida **todas** las variables al iniciar. Si falta una, la app lanza un error antes de renderizar. Copia `.env.example` a `.env.local`:

```
VITE_BACKEND_URL        API REST (fetch)
VITE_WS_URL             servidor Socket.IO
VITE_UPLOADS_URL        archivos subidos (fotos)
VITE_SITE_TICKETS_URL   mesa de ayuda
VITE_SUPPORT_NUMBER     WhatsApp de soporte
VITE_SUPPORT_EMAIL      correo de soporte
VITE_INSTAGRAM_URL      Instagram
VITE_MAIN_SITE_URL      sitio principal
VITE_PAYMENT_URL        página de pagos
VITE_ADDRESS_URL        mapa de la empresa
VITE_WHATSAPP_URL       enlace de WhatsApp
```

Los valores se consumen solo a través de `src/shared/config/constant.ts`. No uses `import.meta.env` dentro de componentes.

## Estructura del proyecto

```
src/
  main.tsx              monta <BrowserRouter> alrededor de <App />
  app/
    App.tsx             importa App.css; envuelve rutas en AuthProvider + NotificationsProvider
    Router.tsx          TODAS las rutas (lazy + Suspense). Agrega páginas aquí.
    ProtectedRoute.tsx  guarda por rol; guarda `next` para volver tras el login
    layouts/            LayoutStatic (público), AdminLayout/TechnicalLayout, AuthShell
    providers/          AuthProvider, NotificationsProvider (contextos globales)
  components/
    ui/                 primitivas reutilizables (Button, Input, Modal, Table-less cards, SideBar...)
    common/             piezas compartidas entre features (Loaders, 404, métricas, notificaciones)
  features/
    static/             landing y páginas legales
    auth/               login, registro, verificación, cambio y recuperación de contraseña
    admin/              panel del rol Administrador
    technical/          panel del rol Técnico (Usuario)
    installations/      asistente (wizard) de instalaciones, compartido por ambos paneles
  shared/
    config/             enum, constant, navigation, common (catálogos y etiquetas), styles
    lib/                fetchWithToken, session-client, cn, errores, helpers
    hooks/              useSocket, useModalClose, usePersistentState, paginación
    types/              tipos de API, auth, instalaciones, materiales, equipos...
    validate/           expresiones y reglas de validación de formularios
  assets/styles/App.css tokens de diseño Tailwind v4 y keyframes
```

Cada feature repite el mismo patrón en capas:

```
features/<dominio>/
  api/<recurso>/<recurso>.api.ts     clase de servicio (p. ej. UserService)
  hooks/<recurso>/useXxx.ts          estado + llamadas + efectos
  components/<área>/Xxx.tsx          UI del dominio
  pages/Xxx.tsx                      página; se re-exporta en pages/index.ts
```

**Flujo de datos:** componente → hook del feature → clase de servicio → `fetchWithToken` → backend. Los componentes no llaman `fetch` directamente y no guardan lógica de red.

## Autenticación y sesión

- `AuthProvider` expone `user`, `accessToken`, `isLoading`, `login`, `logout`, `exitToLanding`, `refreshUser`, `setUser` vía `useAuth()`.
- El **access token vive en memoria** (`src/shared/lib/session-client.ts`), no en localStorage. El refresh token va en cookie `httpOnly`.
- Al montar, `AuthProvider` llama a `POST /sessions/refresh` (timeout 8 s) y luego carga el usuario con `getUserById`.
- El token se renueva solo, según su `exp`, 60 s antes de expirar.
- `fetchWithToken` agrega el `Bearer`, usa `credentials: 'include'`, timeout de 15 s y reintenta GET una vez. Ante 401 intenta refrescar una vez y repite la petición; si falla, emite `auth:unauthorized`, que limpia la sesión y redirige a `/login?next=...`.
- `ProtectedRoute` recibe `allowedRoles: UserRole[]`. Rol sin permiso → redirige al inicio de su propio panel (`getHomePath`).

## Rutas principales

| Ruta | Vista |
| --- | --- |
| `/`, `/terminos`, `/politicas` | Landing y legales (público) |
| `/login`, `/registro`, `/validar-invitacion`, `/verificar-cuenta`, `/cambiar-contraseña`, `/recuperar-contraseña` | Autenticación |
| `/admin/*` | Panel Administrador: inicio, instalaciones, materiales, invitaciones, perfil, suscripciones, equipos, usuarios, notificaciones |
| `/admin/instalaciones/nueva`, `/admin/instalaciones/editar/:id` | Wizard de instalación |
| `/technical/*` | Panel Técnico: inicio, perfil, instalaciones, equipos, notificaciones, wizard de instalación |
| `*` | 404 |

Todas las vistas son `lazy` con fallback `<Loader />`. Añade nuevas páginas al arreglo `routesConfig` dentro del grupo de rol correcto.

## Asistente de instalaciones

`src/features/installations/hooks/useInstallationWizard.ts` contiene el estado y la validación del wizard. Pasos (`INSTALLATION_STEPS`):

1. `client` — datos personales, plan y cuadrilla.
2. `address` — dirección con mapa Leaflet y geocodificación.
3. `technical` — datos de red y equipo.
4. `archives` — fotos de la NAP y materiales usados.

Los límites de cada campo (longitudes, tamaño máximo de foto, máximo de fotos) están en `src/shared/config/constant.ts` y replican las validaciones del backend. La misma vista se usa en ambos paneles.

### Cliente, dirección y venta en el asistente

Con la normalización de las tablas (`Client`, `Address`, `Sale`), el backend ya no acepta campos planos del cliente en la instalación:

- El cliente viaja anidado en el campo `client` (JSON) y la dirección en `address` (JSON); la foto de la cédula sigue en el campo `identifications` y el backend la asocia al cliente.
- `POST /installation` y `PATCH /installation/:id` aceptan `saleId` para vincular la instalación a una venta: el backend reutiliza el cliente y la dirección de esa venta. `removeSale` (booleano) desvincula la venta en edición.
- `GET /sale/link` (Administrador y Técnico) lista las ventas no anuladas con su cliente y su dirección, para poder asociarlas en el asistente.

En el frontend:

- `buildInstallationFormData` arma el `FormData` con `client`, `address`, `technicalData`, `materials` y `saleId`.
- `SaleLinkPicker` (paso 1) es un bloque compacto con la pregunta "¿Quieres asociar una venta a esta instalación?" y el botón "Ver ventas": la lista se abre en `SaleLinkModal` (búsqueda + paginación) para no ocupar el paso. Al elegir la venta se rellenan el cliente, el plan y la dirección (paso 2), esos campos quedan bloqueados y el mapa pasa a modo lectura.
- `useSalesForInstallation` (`src/shared/hooks/`) consulta `GET /sale/link` y expone la paginación.

## Panel del vendedor (ventas)

`src/features/seller/` sigue el mismo patrón por capas que el resto de features:

- `api/sales/client/client.api.ts` y `api/sales/sale/sale.api.ts`: servicios de clientes y ventas.
- `hooks/client/useClient.ts`: `useClientsList`, `useClientDetail`, `useClientIdentificationUrl` (URL de la cédula, disk o S3) y `useClientMutations`.
- `hooks/sale/useSale.ts`: `useSalesList`, `useSalesBySellerList`, `useSaleDetail` y `useSaleMutations` (incluye `changeSaleStatus`, que usa `PATCH /sale/:id/status`).
- `hooks/sale/useSaleList.ts`: estado del listado (búsqueda, filtro de estado y paginación). Con `mode: "seller"` usa `/sale/seller/:sellerId`; con `mode: "admin"` usa `GET /sale` (todas las ventas). Incluye `handleAdvanceStatus` (avanza al siguiente estado desde el icono de la carta, con confirmación previa) y `handleDelete` (elimina la venta; solo se conecta en el panel del administrador).
- `components/sales/`: `SaleCard`, `SalesGrid`, `SalesSection` y `SaleDetailsModal`. `SaleCard` acepta `onEdit`, `onDelete`, `onAdvanceStatus` y `showSeller` (la vista del administrador muestra el vendedor y no pasa `onEdit`).
- `src/features/admin/pages/Sales.tsx`: vista general de ventas del administrador (`/admin/ventas`), sin botón de creación ni edición; permite ver detalles, avanzar estado y eliminar.

Filtros que acepta el backend en `/sale/seller/:sellerId` y `/sale`: `search` (plan, cliente o dirección) y `status` (`Oportunidad`, `Activo`, `Anulado`). Los estados y sus transiciones válidas están en `src/shared/config/common.ts` (`SALE_STATUS_*`, `SALE_STATUS_TRANSITIONS`).

El panel del vendedor (`pages/Home.tsx`) consume `GET /metrics/seller/:sellerId` con `month` y `year` mediante `useMetricsSeller` (`src/shared/hooks/useMetric.ts`). El backend responde `{ totalSales, newSales }`; el tipo vive en `MetricResponseSeller`. Los componentes del panel (`SalesStatusRing`, `RecentSales`) son propios del vendedor.

La creación de ventas (`pages/newSale.tsx`, ruta `/seller/ventas/nueva`) es un asistente de tres pasos (`useSaleWizard`): datos del cliente y cédula, dirección con mapa, y plan + fecha de la venta. Reutiliza `useClientStep` (con `requireTeam: false`, porque la venta no lleva cuadrilla) y `useAddressStep` del asistente de instalaciones. El envío es un `FormData` con `client` y `address` como texto JSON y la foto de la cédula en el campo `file` (`buildSaleFormData`).

### Actualización de ventas

`pages/EditSale.tsx` (ruta `/seller/ventas/editar/:id`) reutiliza el mismo asistente en modo edición: `useSaleWizard({ sale })` precarga los tres pasos y guarda con `PATCH /sale/:id`. `SaleCard` recibe `onEdit` para abrir la vista desde el listado.

- El paso de cliente se precarga con `useClientStep({ client, identificationUrl })`; la foto actual se resuelve con `useClientIdentificationUrl` (`GET /client/:id/identification/url`, disco o S3 firmado).
- El paso de dirección se precarga con `useAddressStep({ address, location })` y el de venta con `useSaleDataStep({ initial })`; los helpers viven en `src/shared/lib/sales.ts`.
- En actualización `buildSaleFormData` omite `sellerId` (la venta conserva su vendedor) y añade `removeIdentification` cuando se quita la foto. El estado **no** se cambia aquí: se modifica con `PATCH /sale/:id/status`.
- En el backend, `PATCH /sale/:id` actualiza el cliente de la venta en el sitio (no hace upsert por identificación), asocia la foto al cliente y solo crea una fila `Address` nueva cuando la dirección está compartida con otra venta o instalación.

## Notificaciones en tiempo real

`NotificationsProvider` carga las notificaciones una vez por sesión y abre un único socket en el canal `/notifications` (`useSocket`). Los eventos `notification` se insertan al inicio de la lista. El contador de no leídas se deriva en el proveedor (`unreadCount`, `hasUnread`). Si el socket falla por sesión expirada, renueva la sesión y reconecta una vez.

## Archivos de instalaciones (disco o S3)

El backend puede guardar los archivos (fotos de la NAP y cédula del cliente) en disco o en Neon Object Storage (S3), según `STORAGE_TYPE`. En la base de datos solo se guarda la **clave** del archivo (`naps/1700000000-foto.webp`), nunca una URL.

- Para mostrar las imágenes hay que pedir la URL al backend:
  - `GET /installation/:id/identification/url` → `{ url, expiresIn }` (Administrador y Técnico).
  - `GET /installation/:id/naps/:index/url` → `{ url, expiresIn }` (solo Administrador).
  - `GET /technical-data/:id/archives/:index/url` → `{ url, expiresIn }` (Administrador y Técnico; es la vía para los técnicos, cuyo endpoint de instalación está restringido).
- En S3 la URL es **firmada y caduca** (5 min por defecto): el hook `useInstallationAssets` la pide con margen (`staleTime` de 4 min).
- En disco la URL es pública y puede venir como ruta del servidor: `resolveApiAssetUrl` la apunta al origen de la API.
- `resolveAssetUrl` (prefijo `VITE_UPLOADS_URL`) queda solo como respaldo para datos antiguos; no sirve para claves guardadas en S3.
- El hook resuelve las URLs por posición: el índice de `technicalData.urlsArchives` es el mismo que usan la descarga individual y la descarga ZIP.
- Las descargas (individual y ZIP) no pasan por el navegador con URL firmada: el backend hace streaming con `GET /installation/:id/naps/:index` y `GET /installation/:id/naps/download`.

## Estilos

- No existe `tailwind.config.js`: la configuración vive en `src/assets/styles/App.css` dentro de `@theme static`.
- Usa los tokens en vez de valores arbitrarios:
  - Colores: `bg-merlin-bg`, `text-merlin-ink`, `text-merlin-muted`, `bg-merlin-accent`, `text-merlin-gold`, `bg-merlin-danger`, `border-merlin-line`, etc.
  - Tipografía: `font-display`, `font-serif`, `font-mono`; escalas `text-hero`, `text-section`, `text-body`, `text-card-title`, `text-eyebrow`, `text-label`.
  - Radios: `rounded-merlin`, `rounded-pill`. Sombras: `shadow-merlin-sm|merlin|merlin-lg`. Contenedor: `max-w-merlin` (1140 px).
- `App.css` se importa una sola vez en `src/app/App.tsx`; no lo reimportes.
- Fuentes (`Inter`, `Manrope`, `Fraunces`, `IBM Plex Mono`) se cargan desde Google Fonts en `index.html`. Mantén ese enlace.
- Las animaciones `--animate-*` solo funcionan si su `@keyframes` existe en `App.css`. Revísalo antes de usar una.
- Combina clases con `cn()` de `src/shared/lib/cn.ts`.

## Convenciones y trampas del toolchain

- Importa con el alias `@/*` → `src/*` (configurado en `tsconfig.app.json` y Vite). No uses rutas relativas largas.
- `verbatimModuleSyntax` está activo: usa `import type` para tipos.
- `noUnusedLocals`/`noUnusedParameters` están activos: variables sin usar rompen `pnpm build`.
- Textos de interfaz, nombres de dominio y enums están en español (`Administrador`, `Usuario`, `Pendiente`...). Mantén ese idioma.
- Los enums de `src/shared/config/enum.ts` deben coincidir con los valores que envía el backend (Prisma).
- Un elemento de menú nuevo necesita entrada en `MENU_ITEMS` (`src/shared/config/navigation.ts`) y su ruta en `Router.tsx`.
- No rompas la cadena de plugins de `vite.config.ts`: React Compiler depende de `@rolldown/plugin-babel`.
- La rama por defecto en git local es `Main` (con mayúscula); `.github/workflows/actions.yml` actualmente escucha `main` (minúscula).
- `README.md` describe el proyecto; el `docs/analisis-y-recomendaciones.md` contiene recomendaciones, no reglas.
