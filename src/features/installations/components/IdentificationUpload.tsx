import { useId, useRef, useState } from "react"
import type { DragEvent } from "react"
import { ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { cn } from "@/shared/lib/cn"

interface IdentificationUploadProps {
  file: File | null
  previewUrl: string | null
  error?: string
  onSelect: (file: File | null) => void
}

// Tamaño legible del archivo (KB / MB)
function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Zona de carga de la foto de la cédula con arrastrar y soltar y
 * vista previa de la imagen antes de enviarla.
 *
 * Ocupa todo el alto disponible de su contenedor (en escritorio), para que
 * la vista previa se adapte al espacio que deja el resto del formulario.
 */
export function IdentificationUpload({
  file,
  previewUrl,
  error,
  onSelect,
}: IdentificationUploadProps) {
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const openFileDialog = () => inputRef.current?.click()

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)

    const dropped = event.dataTransfer.files?.[0]
    if (dropped) onSelect(dropped)
  }

  return (
    <div className="flex min-h-0 flex-col gap-2 lg:flex-1">
      {/* El input real queda oculto; se abre desde la zona o los botones */}
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(event) => {
          const selected = event.target.files?.[0] ?? null
          onSelect(selected)
          event.target.value = ""
        }}
      />

      {previewUrl ? (
        <div
          className="relative w-full overflow-hidden rounded-merlin border border-merlin-line
          bg-merlin-bg aspect-4/3 lg:aspect-auto lg:min-h-28 lg:flex-1"
        >
          <img
            loading="lazy"
            src={previewUrl}
            alt={
              file
                ? `Vista previa de la cédula de ${file.name}`
                : "Foto actual de la cédula del cliente"
            }
            className="absolute inset-0 size-full object-cover"
          />

          {/* Acciones sobre la vista previa */}
          <div
            className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2
            bg-linear-to-t from-merlin-ink/85 to-transparent p-2.5"
          >
            <span className="min-w-0 text-xs font-medium text-merlin-surface">
              <span className="block truncate" title={file?.name}>
                {file ? file.name : "Foto actual"}
              </span>
              <span className="text-merlin-surface/70">
                {file ? formatFileSize(file.size) : "Imagen guardada"}
              </span>
            </span>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={openFileDialog}
                className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-merlin-surface/95
                px-2.5 text-xs font-semibold text-merlin-ink transition-colors duration-200
                hover:bg-merlin-surface focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-merlin-surface"
              >
                <RefreshCw aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
                Cambiar
              </button>

              <button
                type="button"
                onClick={() => onSelect(null)}
                aria-label="Quitar la foto de la cédula"
                className="inline-flex size-8 items-center justify-center rounded-full
                bg-merlin-danger/90 text-merlin-surface transition-colors duration-200
                hover:bg-merlin-danger focus-visible:outline-2
                focus-visible:outline-offset-2 focus-visible:outline-merlin-surface"
              >
                <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex min-h-40 flex-col items-center justify-center gap-3",
            "rounded-merlin border-2 border-dashed px-4 py-5 text-center",
            "transition-colors duration-200 sm:gap-4 sm:text-left",
            "lg:min-h-24 lg:flex-1 lg:py-3",
            isDragging
              ? "border-merlin-accent bg-merlin-accent-soft/60"
              : "border-merlin-line-2 bg-merlin-bg",
            error && "border-merlin-danger/60 bg-merlin-danger-soft/30",
          )}
        >
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center rounded-full
            bg-merlin-accent-soft text-merlin-accent"
          >
            <UploadCloud className="size-5" strokeWidth={1.75} />
          </span>

          <div className="flex flex-col gap-0.5">
            <p className="text-base font-medium text-merlin-ink">
              Arrastra la foto aquí o{" "}
              <label
                htmlFor={inputId}
                className="cursor-pointer text-merlin-accent underline
                underline-offset-2 hover:text-merlin-ink"
              >
                búscala en tu equipo
              </label>
            </p>

            <p className="text-sm text-merlin-faint">JPG, PNG o WEBP · máximo 10 MB</p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            type="button"
            onClick={openFileDialog}
            className="shrink-0"
            startIcon={<ImagePlus aria-hidden="true" className="size-4" strokeWidth={1.75} />}
          >
            Seleccionar imagen
          </Button>
        </div>
      )}

      {error && (
        <p role="alert" className="text-xs text-merlin-danger">
          {error}
        </p>
      )}
    </div>
  )
}
