import { useState } from "react"
import { FileImage, ExternalLink, ImageOff } from "lucide-react"
import { resolveAssetUrl } from "@/shared/lib/function"
import { cn } from "@/shared/lib/cn"

export type ImagePreviewProps = {
  /** Ruta o URL de la imagen. */
  src: string
  /** Texto alternativo de la imagen. */
  alt: string
  /** Etiqueta visible bajo la vista previa. */
  label?: string
  className?: string
}

/**
 * Vista previa de una imagen con degradado de carga y estado de error.
 * Permite abrir el archivo original en una pestaña nueva.
 */
export function ImagePreview({ src, alt, label, className }: ImagePreviewProps) {
  const [hasError, setHasError] = useState(false)
  const url = resolveAssetUrl(src)

  return (
    <figure className={cn("flex flex-col gap-2", className)}>
      <div className="relative overflow-hidden rounded-merlin border border-merlin-line bg-merlin-bg">
        {hasError ? (
          <div
            className="flex aspect-4/3 flex-col items-center justify-center gap-2
            text-merlin-faint"
          >
            <ImageOff aria-hidden="true" className="size-8" strokeWidth={1.5} />

            <span className="text-sm">No se pudo cargar la imagen</span>
          </div>
        ) : (
          <img
            src={url}
            alt={alt}
            loading="lazy"
            // Igual que el enlace "Abrir" (`rel="noreferrer"`): algunos servidores
            // de archivos bloquean las imágenes incrustadas por el `Referer` y solo
            // responden bien al abrirlas directamente.
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className="aspect-4/3 w-full object-cover transition-transform duration-300
            hover:scale-[1.03]"
          />
        )}
      </div>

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
    </figure>
  )
}
