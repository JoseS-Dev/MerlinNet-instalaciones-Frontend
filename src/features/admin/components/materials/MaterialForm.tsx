import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { TextArea } from "@/components/ui/TextArea"
import { UNIT_OPTIONS } from "@/shared/config/common"
import type { MaterialFormState } from "@/features/admin/hooks/materials/material/useMaterialForm"

// Límites que valida el backend
const NAME_MIN_LENGTH = 2
const NAME_LIMIT = 100
const DESCRIPTION_LIMIT = 300

interface MaterialFormProps {
  form: MaterialFormState
  disabled?: boolean
}

// Formulario del material (sirve para crearlo y para actualizarlo)
export function MaterialForm({ form, disabled = false }: MaterialFormProps) {
  // Si el material guarda una unidad que no está en la lista, se muestra igual
  const unitOptions =
    form.unit && !UNIT_OPTIONS.some((option) => option.value === form.unit)
      ? [...UNIT_OPTIONS, { value: form.unit, label: form.unit }]
      : UNIT_OPTIONS

  const nameError =
    form.name.length > 0 && form.name.trim().length < NAME_MIN_LENGTH
      ? `Escribe al menos ${NAME_MIN_LENGTH} caracteres`
      : undefined

  return (
    <form
      id="material-form"
      onSubmit={form.handleSubmit}
      className="flex flex-col gap-6 px-5 py-6 sm:px-7"
    >
      <Field
        label="Nombre del material"
        htmlFor="material-name"
        required
        error={nameError}
        hint="Es el nombre que verá el técnico al registrar los materiales de una instalación."
      >
        <Input
          id="material-name"
          value={form.name}
          onChange={(event) => form.setName(event.target.value)}
          maxLength={NAME_LIMIT}
          placeholder="Por ejemplo: ONU de fibra óptica"
          invalid={Boolean(nameError)}
          disabled={disabled}
          autoComplete="off"
        />
      </Field>

      <Field
        label="Descripción"
        htmlFor="material-description"
        hint={`${form.description.length}/${DESCRIPTION_LIMIT}`}
      >
        <TextArea
          id="material-description"
          value={form.description}
          onChange={(event) => form.setDescription(event.target.value)}
          maxLength={DESCRIPTION_LIMIT}
          rows={4}
          placeholder="Explica brevemente qué incluye este material y para qué se usa."
          disabled={disabled}
        />
      </Field>

      <Field
        label="Unidad de medida"
        htmlFor="material-unit"
        hint="Unidad con la que se registra la cantidad del material en las instalaciones."
      >
        <Select
          id="material-unit"
          value={form.unit}
          onChange={(event) => form.setUnit(event.target.value)}
          options={unitOptions}
          placeholder="Sin unidad"
          disabled={disabled}
        />
      </Field>
    </form>
  )
}
