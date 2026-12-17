import { useEffect, useMemo } from "react"
import { matchPath, useLocation } from "react-router-dom"

export interface SeoMeta {
  title: string
  description?: string
  /** Oculta la ruta de los buscadores (`noindex, nofollow`). */
  noindex?: boolean
}

export interface SeoRouteNode {
  path?: string
  meta?: SeoMeta
  children?: readonly SeoRouteNode[]
}

const DEFAULT_META: SeoMeta = {
  title: "MerlinNet - Instalaciones",
  description: "Gestión y servicios de instalación profesional con MerlinNet.",
  noindex: false,
}

const DEFAULT_DESCRIPTION =
  DEFAULT_META.description ??
  "Gestión y servicios de instalación profesional con MerlinNet."

function flattenRoutes(routes: readonly SeoRouteNode[]): SeoRouteNode[] {
  return routes.flatMap((route) => [
    route,
    ...(route.children ? flattenRoutes(route.children) : []),
  ])
}

/** Igual que React Router al resolver rutas: decodifica segmento a segmento. */
function decodePathname(value: string): string {
  try {
    return value
      .split("/")
      .map((segment) => decodeURIComponent(segment).replace(/\//g, "%2F"))
      .join("/")
  } catch {
    return value
  }
}

/** Crea o actualiza una etiqueta `<meta>`; con `content: null` la elimina. */
function upsertMeta(
  attribute: "name" | "property",
  key: string,
  content: string | null,
) {
  const selector = `meta[${attribute}="${key}"]`
  const existing = document.head.querySelector<HTMLMetaElement>(selector)

  if (content === null) {
    existing?.remove()
    return
  }

  const tag = existing ?? document.createElement("meta")
  if (!existing) {
    tag.setAttribute(attribute, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute("content", content)
}

/** Crea, actualiza o elimina el enlace canonical. */
function upsertCanonical(href: string | null) {
  const existing = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  )

  if (href === null) {
    existing?.remove()
    return
  }

  const link = existing ?? document.createElement("link")
  if (!existing) {
    link.rel = "canonical"
    document.head.appendChild(link)
  }
  link.href = href
}

/**
 * Sincroniza título, descripción, robots, canonical y Open Graph con la ruta
 * activa. Se monta una sola vez bajo el `BrowserRouter`.
 */
export function RouteTitleManager({
  routes,
}: {
  routes: readonly SeoRouteNode[]
}) {
  const { pathname } = useLocation()
  const allRoutes = useMemo(() => flattenRoutes(routes), [routes])

  useEffect(() => {
    // Las rutas concretas se declaran antes que "*", así que la primera
    // coincidencia es la específica. Se compara sobre la ruta decodificada,
    // igual que hace `useRoutes` con los segmentos con tildes (`contraseña`).
    const decodedPathname = decodePathname(pathname)
    const matchedRoute = allRoutes.find(
      (route) =>
        route.path !== undefined &&
        matchPath({ path: route.path, end: true }, decodedPathname) !== null,
    )

    const meta = matchedRoute?.meta ?? DEFAULT_META
    const description = meta.description ?? DEFAULT_DESCRIPTION
    const isIndexable = !meta.noindex

    document.title = meta.title

    upsertMeta("name", "description", description)
    upsertMeta(
      "name",
      "robots",
      isIndexable ? "index, follow" : "noindex, nofollow",
    )
    upsertMeta("property", "og:title", meta.title)
    upsertMeta("property", "og:description", description)
    upsertMeta("name", "twitter:title", meta.title)
    upsertMeta("name", "twitter:description", description)

    const canonicalUrl = isIndexable
      ? `${window.location.origin}${pathname}`
      : null
    upsertCanonical(canonicalUrl)
    upsertMeta("property", "og:url", canonicalUrl)
  }, [allRoutes, pathname])

  return null
}
