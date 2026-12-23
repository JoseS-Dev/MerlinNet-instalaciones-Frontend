import { useState } from "react"
import { Download, FileImage, ExternalLink, ImageOff } from "lucide-react"
import { resolveAssetUrl } from "@/shared/lib/function"
import { cn } from "@/shared/lib/cn"
import { Spinner } from "@/shared/ui/Spinner"

export type ImagePreviewProps = {
  /** Ruta o URL de la imagen. */
  src: string
  /** Texto alternativo de la imagen. */
  alt: string
  /** Etiqueta visible bajo la vista previa. */
  label?: string
  className?: string
  /** Muestra el botón de descarga sobre la imagen. */
  onDownload?: () => void
  /** Etiqueta accesible del botón de descarga. */
  downloadLabel?: string
  /** Indica que la descarga de esta imagen está en curso. */
  isDownloading?: boolean
  /** La URL de la imagen todavía se está resolviendo. */
  isLoading?: boolean
  /** Mensaje de error al no poder obtener la imagen. */
  error?: string | null
}

/**
 * Vista previa de una imagen con degradado de carga y estado de error.
 * Permite abrir el archivo original en una pestaña nueva y, opcionalmente,
 * descargarlo.
 */
export function ImagePreview({
  src,
  alt,
  label,
  className,
  onDownload,
  downloadLabel,
  isDownloading = false,
  isLoading = false,
  error = null,
}: ImagePreviewProps) {
  const [hasError, setHasError] = useState(false)
  const url = resolveAssetUrl(src)
  const failed = Boolean(error) || hasError

  return (
    <figure className={cn("flex flex-col gap-2", className)}>
      <div className="group relative overflow-hidden rounded-merlin border border-merlin-line bg-merlin-bg">
        {isLoading ? (
          <div className="flex aspect-4/3 items-center justify-center bg-merlin-bg">
            <Spinner size="md" />
          </div>
        ) : failed ? (
          <div
            className="flex aspect-4/3 flex-col items-center justify-center gap-2
            text-merlin-faint"
          >
            <ImageOff aria-hidden="true" className="size-8" strokeWidth={1.5} />

            <span className="px-4 text-center text-sm">
              {error ?? "No se pudo cargar la imagen"}
            </span>
          </div>
        ) : (
          <img
            src={url}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="aspect-4/3 w-full object-cover transition-transform duration-300
            group-hover:scale-[1.03]"
          />
        )}

        {onDownload && !isLoading && !failed && (
          <button
            type="button"
            onClick={onDownload}
            disabled={isDownloading}
            aria-label={`Descargar ${downloadLabel ?? label ?? alt}`}
            title="Descargar"
            className="absolute right-2 top-2 z-10 inline-flex size-9 cursor-pointer
            items-center justify-center rounded-full border border-white/25
            bg-merlin-ink/75 text-merlin-surface shadow-merlin-sm backdrop-blur-sm
            transition-opacity duration-200 hover:bg-merlin-ink focus-visible:opacity-100
            focus-visible:outline-2 focus-visible:outline-offset-2
            focus-visible:outline-merlin-gold-bright disabled:cursor-wait
            disabled:opacity-100 sm:opacity-0 sm:group-hover:opacity-100
            sm:group-focus-within:opacity-100"
          >
            {isDownloading ? (
              <Spinner size="sm" className="text-merlin-surface" />
            ) : (
              <Download aria-hidden="true" className="size-4" strokeWidth={1.75} />
            )}
          </button>
        )}
      </div>

      {!isLoading && !failed && (
        <figcaption className="flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-2 text-sm text-merlin-muted">
            <FileImage
              aria-hidden="true"
              className="size-4 shrink-0 text-merlin-accent"
              strokeWidth={1.75}
            />
            <span className="truncate">{label ?? alt}</span>
          </span>

          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            aria-label={`Abrir ${label ?? alt} en una pestaña nueva`}
            className="inline-flex shrink-0 items-center gap-1 rounded-pill px-2 py-1
            text-sm font-medium text-merlin-accent transition-colors duration-200
            hover:bg-merlin-accent-soft focus-visible:outline-2
            focus-visible:outline-offset-2 focus-visible:outline-merlin-accent"
          >
            Abrir
            <ExternalLink aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
          </a>
        </figcaption>
      )}
    </figure>
  )
}
