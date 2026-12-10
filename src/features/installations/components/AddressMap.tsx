import { useEffect, useRef, useState } from "react"
import * as L from "leaflet"
import { geocoder, geocoders } from "leaflet-control-geocoder"
import { Crosshair, Loader2 } from "lucide-react"
import "leaflet/dist/leaflet.css"
import "leaflet-control-geocoder/dist/Control.Geocoder.css"
import type {
  AddressStepForm,
  GeoPoint,
  ResolvedAddress,
} from "@/features/installations/hooks/useInstallationWizard"
import { cn } from "@/shared/lib/cn"

interface AddressMapProps {
  /** Punto ya elegido (se restaura al volver al paso). */
  location: GeoPoint | null
  /** Notifica el punto elegido y la dirección detectada. */
  onSelect: (resolved: ResolvedAddress) => void
  className?: string
}

// Centro inicial: Caracas (el mapa se ajusta al buscar o al marcar un punto)
const DEFAULT_CENTER: L.LatLngExpression = [10.4806, -66.9036]
const DEFAULT_ZOOM = 12
const FOCUS_ZOOM = 17

// Pin del punto elegido, dibujado como SVG para no depender de las imágenes
// por defecto de Leaflet (que se rompen con los empaquetadores).
const MARKER_ICON = L.divIcon({
  className: "installation-marker",
  html: `<svg width="36" height="46" viewBox="0 0 36 46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M18 44.5C18 44.5 34 27.5 34 17C34 8.16 26.84 1 18 1C9.16 1 2 8.16 2 17C2 27.5 18 44.5 18 44.5Z" fill="#1E7F8C" stroke="white" stroke-width="2"/>
    <circle cx="18" cy="17" r="5.5" fill="white"/>
  </svg>`,
  iconSize: [36, 46],
  iconAnchor: [18, 44],
})

// Toma el primer valor de texto disponible entre varias claves de Nominatim
function pickPart(parts: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = parts[key]
    if (typeof value === "string" && value.trim()) return value.trim()
  }

  return ""
}

/**
 * Convierte la respuesta de Nominatim en los campos del formulario.
 * Devuelve `null` si no hay suficiente información para armar la dirección.
 */
function addressFromProperties(properties: unknown): AddressStepForm | null {
  if (!properties || typeof properties !== "object") return null

  const record = properties as Record<string, unknown>
  const parts =
    record.address && typeof record.address === "object"
      ? (record.address as Record<string, unknown>)
      : {}

  const urbanization = pickPart(parts, [
    "suburb",
    "neighbourhood",
    "city_district",
    "quarter",
    "village",
    "hamlet",
  ])
  const street = pickPart(parts, [
    "road",
    "pedestrian",
    "footway",
    "path",
    "residential",
  ])
  const houseNumber = pickPart(parts, ["house_number", "building"])

  const composed = [urbanization, street, houseNumber].filter(Boolean).join(", ")
  const displayName =
    typeof record.display_name === "string" ? record.display_name.trim() : ""
  const addressComplete = composed || displayName

  if (!addressComplete) return null

  return { urbanization, street, houseNumber, addressComplete }
}

/**
 * Mapa de Leaflet para elegir la ubicación de la instalación.
 *
 * Permite buscar una dirección, hacer clic o arrastrar el pin y usar la
 * ubicación actual. El geocodificador inverso completa los campos.
 */
export function AddressMap({ location, onSelect, className }: AddressMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)
  const onSelectRef = useRef(onSelect)
  const initialLocationRef = useRef(location)
  const requestIdRef = useRef(0)
  const isMountedRef = useRef(true)

  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle")
  const [message, setMessage] = useState<string | null>(null)

  // Mantiene actualizado el callback sin reiniciar el mapa
  useEffect(() => {
    onSelectRef.current = onSelect
  }, [onSelect])

  useEffect(() => {
    isMountedRef.current = true

    return () => {
      isMountedRef.current = false
    }
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const map = L.map(container, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
      attributionControl: true,
    })
    mapRef.current = map

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
    }).addTo(map)

    L.control.zoom({ position: "bottomright" }).addTo(map)

    const reverseGeocoder = geocoders.nominatim({
      geocodingQueryParams: { "accept-language": "es" },
    })

    // Coloca (o mueve) el pin del punto elegido
    const setMarker = (latlng: L.LatLng) => {
      if (markerRef.current) {
        markerRef.current.setLatLng(latlng)
        return
      }

      markerRef.current = L.marker(latlng, {
        icon: MARKER_ICON,
        draggable: true,
        title: "Ubicación de la instalación",
      })
        .addTo(map)
        .on("dragend", () => {
          const marker = markerRef.current
          if (!marker) return
          void resolveAddress(marker.getLatLng())
        })
    }

    // Geocodificación inversa: rellena los campos de la dirección
    async function resolveAddress(latlng: L.LatLng, properties?: unknown) {
      const requestId = ++requestIdRef.current
      setStatus("loading")
      setMessage(null)

      let address = properties ? addressFromProperties(properties) : null

      if (!address) {
        try {
          const [result] = await reverseGeocoder.reverse(
            { lat: latlng.lat, lng: latlng.lng },
            map.getZoom(),
          )

          if (requestId !== requestIdRef.current || !isMountedRef.current) return

          address = result ? addressFromProperties(result.properties) : null
        } catch {
          if (requestId !== requestIdRef.current || !isMountedRef.current) return

          setStatus("error")
          setMessage("No pudimos buscar la dirección. Complétala manualmente.")
          onSelectRef.current({ latitude: latlng.lat, longitude: latlng.lng })
          return
        }
      }

      if (requestId !== requestIdRef.current || !isMountedRef.current) return

      setStatus("idle")

      if (!address) {
        setMessage("No encontramos la dirección exacta. Complétala manualmente.")
      }

      onSelectRef.current({
        latitude: latlng.lat,
        longitude: latlng.lng,
        address: address ?? undefined,
      })
    }

    // Buscador de direcciones sobre el mapa
    const searchControl = geocoder({
      placeholder: "Buscar dirección…",
      defaultMarkGeocode: false,
      collapsed: false,
      position: "topleft",
      iconLabel: "Buscar una dirección",
      inputLabel: "Escribe la dirección a buscar",
      geocoder: reverseGeocoder,
    })

    searchControl.on("markgeocode", (event) => {
      const { center } = event.geocode
      map.flyTo(center, Math.max(map.getZoom(), FOCUS_ZOOM), { duration: 0.6 })
      setMarker(center)
      void resolveAddress(center, event.geocode.properties)
    })

    searchControl.addTo(map)

    // Clic en el mapa: mueve el pin y busca la dirección
    map.on("click", (event: L.LeafletMouseEvent) => {
      setMarker(event.latlng)

      // Un poco de zoom ayuda a que la dirección inversa sea más precisa
      if (map.getZoom() < 15) {
        map.flyTo(event.latlng, 16, { duration: 0.4 })
      }

      void resolveAddress(event.latlng)
    })

    // Ubicación actual del navegador
    map.on("locationfound", (event: L.LocationEvent) => {
      map.flyTo(event.latlng, FOCUS_ZOOM, { duration: 0.6 })
      setMarker(event.latlng)
      void resolveAddress(event.latlng)
    })

    map.on("locationerror", () => {
      if (!isMountedRef.current) return
      setStatus("error")
      setMessage("No pudimos obtener tu ubicación actual.")
    })

    // Restaura el punto si el usuario vuelve al paso
    const initial = initialLocationRef.current
    if (initial) {
      const latlng = L.latLng(initial.latitude, initial.longitude)
      map.setView(latlng, FOCUS_ZOOM)
      setMarker(latlng)
    }

    // El contenedor cambia de tamaño con el layout: recalcula el mapa
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(container)

    return () => {
      observer.disconnect()
      map.remove()
      mapRef.current = null
      markerRef.current = null
    }
  }, [])

  const locateMe = () => {
    const map = mapRef.current
    if (!map) return

    setStatus("loading")
    setMessage(null)
    map.locate({ enableHighAccuracy: true, timeout: 8000 })
  }

  return (
    <div
      className={cn(
        "installation-map relative isolate h-full min-h-80 overflow-hidden",
        "rounded-merlin border border-merlin-line bg-merlin-bg shadow-merlin-sm",
        className,
      )}
    >
      <div ref={containerRef} className="size-full" />

      {/* Botón para centrar en la ubicación del dispositivo */}
      <button
        type="button"
        onClick={locateMe}
        title="Usar mi ubicación actual"
        className="absolute right-3 top-3 z-[950] inline-flex size-10 items-center justify-center
        rounded-merlin border border-merlin-line bg-merlin-surface text-merlin-ink
        shadow-merlin transition-colors duration-200 hover:bg-merlin-accent-soft
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-merlin-accent"
      >
        <Crosshair aria-hidden="true" className="size-5" strokeWidth={1.75} />
      </button>

      {/* Estado del geocodificador */}
      {status === "loading" && (
        <span
          className="absolute bottom-4 left-3 z-[950] inline-flex items-center gap-2
          rounded-pill border border-merlin-line bg-merlin-surface/95 px-3 py-1.5
          text-xs font-medium text-merlin-ink shadow-merlin"
        >
          <Loader2 aria-hidden="true" className="size-3.5 animate-spin text-merlin-accent" />
          Buscando dirección…
        </span>
      )}

      {message && status !== "loading" && (
        <p
          role="status"
          className="absolute bottom-4 left-3 z-[950] max-w-[calc(100%-1.5rem)]
          rounded-merlin border border-merlin-line bg-merlin-surface/95 px-3 py-2
          text-xs text-merlin-muted shadow-merlin"
        >
          {message}
        </p>
      )}
    </div>
  )
}
