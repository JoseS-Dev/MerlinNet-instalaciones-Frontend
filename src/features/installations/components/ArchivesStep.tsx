import { useEffect, useRef, useState } from "react"
import type { DragEvent } from "react"
import { ImagePlus, Package, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { useMaterial } from "@/features/admin/hooks/materials/material/useMaterial"
import {
  FORM_LABEL_CLASS,
  FormSection,
} from "@/features/installations/components/FormSection"
import type { InstallationWizardState } from "@/features/installations/hooks/useInstallationWizard"
import { UNIT_OPTIONS } from "@/shared/config/common"
import { cn } from "@/shared/lib/cn"

interface ArchivesStepProps {
  wizard: InstallationWizardState
}

// Límites del backend para la cantidad de un material
const QUANTITY_REGEX = /^\d+(\.\d{1,2})?$/
const MAX_QUANTITY = 100_000

const quantityFormatter = new Intl.NumberFormat("es-VE", {
  maximumFractionDigits: 2,
})

// Traduce el valor guardado en el material ("metros") a su etiqueta legible
function unitLabel(unit?: string | null) {
  if (!unit) return ""

  return UNIT_OPTIONS.find((option) => option.value === unit)?.label ?? unit
}

/**
 * Cuarto paso del asistente: fotos de la NAP y materiales utilizados.
 *
 * Las fotos se acumulan en una cuadrícula con vista previa y el usuario puede
 * quitar cualquiera. Los materiales se agregan uno a uno con su cantidad y se
 * listan debajo para revisarlos.
 */
export function ArchivesStep({ wizard }: ArchivesStepProps) {
  const {
    napPhotos,
    napPhotoError,
    addNapPhotos,
    removeNapPhoto,
    materialsUsed,
    addMaterial,
    removeMaterial,
    limits,
  } = wizard

  const photosInputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [draftMaterialId, setDraftMaterialId] = useState("")
  const [draftQuantity, setDraftQuantity] = useState("")
  const [draftError, setDraftError] = useState<string | null>(null)

  const { materials, getAllMaterials, loading: loadingMaterials } = useMaterial()

  useEffect(() => {
    void getAllMaterials({ page: 1, limit: 100 })
  }, [getAllMaterials])

  const photosLeft = limits.napPhotoLimit - napPhotos.length
  const materialOptions = materials.map((material) => ({
    value: String(material.id),
    label: material.name,
  }))
  const draftMaterial = materials.find(
    (material) => String(material.id) === draftMaterialId,
  )
  const draftUnit = unitLabel(draftMaterial?.unit)

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
    addNapPhotos(Array.from(event.dataTransfer.files ?? []))
  }

  const addDraftMaterial = () => {
    if (!draftMaterial) {
      setDraftError("Selecciona un material")
      return
    }

    const raw = draftQuantity.trim().replace(",", ".")

    if (!QUANTITY_REGEX.test(raw) || Number(raw) <= 0) {
      setDraftError("Escribe una cantidad mayor a 0 (máximo 2 decimales)")
      return
    }

    if (Number(raw) > MAX_QUANTITY) {
      setDraftError("La cantidad no puede superar las 100.000 unidades")
      return
    }

    addMaterial({
      materialId: draftMaterial.id,
      name: draftMaterial.name,
      unit: draftMaterial.unit ?? "",
      quantity: Number(raw),
    })

    setDraftMaterialId("")
    setDraftQuantity("")
    setDraftError(null)
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* Fotos de la NAP */}
      <FormSection
        title="Fotos de la NAP"
        description={`Sube hasta ${limits.napPhotoLimit} fotos de la NAP instalada (JPG, PNG o WEBP de máximo 10 MB).`}
      >
        <input
          ref={photosInputRef}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          onChange={(event) => {
            addNapPhotos(Array.from(event.target.files ?? []))
            event.target.value = ""
          }}
        />

        <div
          onDragOver={(event) => {
            if (photosLeft <= 0) return
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 xl:grid-cols-6">
            {napPhotos.map((photo, index) => (
              <li
                key={photo.existingUrl ?? photo.previewUrl}
                className="group relative aspect-square overflow-hidden rounded-merlin
                border border-merlin-line bg-merlin-bg"
              >
                <img
                  src={photo.previewUrl}
                  alt={`Foto ${index + 1} de la NAP`}
                  className="size-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => removeNapPhoto(index)}
                  aria-label={`Quitar la foto ${photo.name}`}
                  className="absolute right-1.5 top-1.5 inline-flex size-7 items-center
                  justify-center rounded-full bg-merlin-ink/70 text-merlin-surface
                  backdrop-blur transition-colors duration-200 hover:bg-merlin-danger
                  focus-visible:outline-2 focus-visible:outline-offset-2
                  focus-visible:outline-merlin-surface"
                >
                  <X aria-hidden="true" className="size-3.5" strokeWidth={2.25} />
                </button>

                <span
                  title={photo.name}
                  className="absolute inset-x-0 bottom-0 truncate bg-linear-to-t
                  from-merlin-ink/85 to-transparent px-2 pb-1.5 pt-5 text-[11px]
                  font-medium text-merlin-surface"
                >
                  {photo.name}
                </span>
              </li>
            ))}

            {photosLeft > 0 && (
              <li>
                <button
                  type="button"
                  onClick={() => photosInputRef.current?.click()}
                  className={cn(
                    "flex aspect-square w-full cursor-pointer flex-col items-center",
                    "justify-center gap-1.5 rounded-merlin border-2 border-dashed",
                    "px-2 text-center transition-colors duration-200",
                    "focus-visible:outline-2 focus-visible:outline-offset-2",
                    "focus-visible:outline-merlin-accent",
                    isDragging
                      ? "border-merlin-accent bg-merlin-accent-soft/60"
                      : "border-merlin-line-2 bg-merlin-bg hover:border-merlin-accent hover:bg-merlin-accent-soft/40",
                  )}
                >
                  <ImagePlus
                    aria-hidden="true"
                    className="size-5 text-merlin-accent"
                    strokeWidth={1.75}
                  />
                  <span className="text-xs font-medium text-merlin-muted">
                    Añadir foto
                  </span>
                  <span className="text-[11px] text-merlin-faint">
                    {photosLeft} {photosLeft === 1 ? "espacio" : "espacios"}
                  </span>
                </button>
              </li>
            )}
          </ul>
        </div>

        {napPhotoError && (
          <p role="alert" className="text-xs text-merlin-danger">
            {napPhotoError}
          </p>
        )}
      </FormSection>

      {/* Materiales utilizados */}
      <FormSection
        title="Materiales utilizados"
        description="Selecciona cada material y la cantidad usada en la instalación."
      >
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-12 sm:items-end">
            <Field
              label="Material"
              htmlFor="material-select"
              labelClassName={FORM_LABEL_CLASS}
              className="sm:col-span-6"
            >
              <Select
                id="material-select"
                value={draftMaterialId}
                onChange={(event) => {
                  setDraftMaterialId(event.target.value)
                  setDraftError(null)
                }}
                options={materialOptions}
                placeholder={
                  loadingMaterials
                    ? "Cargando materiales…"
                    : materials.length === 0
                      ? "No hay materiales registrados"
                      : "Selecciona un material"
                }
                disabled={loadingMaterials}
              />
            </Field>

            <Field
              label={draftUnit ? `Cantidad (${draftUnit.toLowerCase()})` : "Cantidad"}
              htmlFor="material-quantity"
              labelClassName={FORM_LABEL_CLASS}
              className="sm:col-span-4"
            >
              <Input
                id="material-quantity"
                inputMode="decimal"
                value={draftQuantity}
                onChange={(event) => {
                  setDraftQuantity(event.target.value)
                  setDraftError(null)
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault()
                    addDraftMaterial()
                  }
                }}
                placeholder="1"
                autoComplete="off"
              />
            </Field>

            <Button
              type="button"
              size="lg"
              onClick={addDraftMaterial}
              className="sm:col-span-2"
              startIcon={<Plus aria-hidden="true" className="size-4" strokeWidth={2} />}
            >
              Agregar
            </Button>
          </div>

          {draftError && (
            <p role="alert" className="text-xs text-merlin-danger">
              {draftError}
            </p>
          )}

          {materialsUsed.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {materialsUsed.map((item) => (
                <li
                  key={item.materialId}
                  className="flex items-center justify-between gap-3 rounded-merlin
                  border border-merlin-line bg-merlin-bg px-3 py-2.5"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-merlin
                      bg-merlin-accent-soft text-merlin-accent"
                    >
                      <Package className="size-4" strokeWidth={1.75} />
                    </span>

                    <span className="truncate text-sm font-medium text-merlin-ink">
                      {item.name}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className="rounded-pill border border-merlin-line bg-merlin-surface
                      px-3 py-1 text-xs font-semibold text-merlin-ink"
                    >
                      {quantityFormatter.format(item.quantity)}
                      {item.unit ? ` ${unitLabel(item.unit).toLowerCase()}` : ""}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeMaterial(item.materialId)}
                      aria-label={`Quitar ${item.name}`}
                      className="inline-flex size-7 items-center justify-center rounded-full
                      text-merlin-muted transition-colors duration-200
                      hover:bg-merlin-danger-soft hover:text-merlin-danger
                      focus-visible:outline-2 focus-visible:outline-offset-2
                      focus-visible:outline-merlin-accent"
                    >
                      <X aria-hidden="true" className="size-4" strokeWidth={2} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p
              className="rounded-merlin border border-dashed border-merlin-line-2
              bg-merlin-bg px-4 py-3 text-sm text-merlin-faint"
            >
              Aún no has agregado materiales a la instalación.
            </p>
          )}
        </div>
      </FormSection>
    </div>
  )
}
