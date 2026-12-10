import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { TextArea } from "@/components/ui/TextArea"
import { TechnicianPicker } from "./TechnicianPicker"
import type { TeamFormState } from "@/features/admin/hooks/teams/equipments/useTeamForm"

// Límites que valida el backend
const NAME_MIN_LENGTH = 3
const NAME_LIMIT = 80
const DESCRIPTION_LIMIT = 300

interface TeamFormProps {
  form: TeamFormState
  disabled?: boolean
}

// Formulario de creación de una cuadrilla
export function TeamForm({ form, disabled = false }: TeamFormProps) {
  const nameError =
    form.nameTeam.length > 0 && form.nameTeam.trim().length < NAME_MIN_LENGTH
      ? `Escribe al menos ${NAME_MIN_LENGTH} caracteres`
      : undefined

  return (
    <form
      id="team-form"
      onSubmit={form.handleSubmit}
      className="flex flex-col gap-6 px-5 py-6 sm:px-7"
    >
      <Field
        label="Nombre de la cuadrilla"
        htmlFor="team-name"
        required
        error={nameError}
        hint="Es el nombre con el que se identificará el equipo en las instalaciones."
      >
        <Input
          id="team-name"
          value={form.nameTeam}
          onChange={(event) => form.setNameTeam(event.target.value)}
          maxLength={NAME_LIMIT}
          placeholder="Por ejemplo: Cuadrilla norte"
          invalid={Boolean(nameError)}
          disabled={disabled}
          autoComplete="off"
        />
      </Field>

      <Field
        label="Descripción"
        htmlFor="team-description"
        hint={`${form.descriptionTeam.length}/${DESCRIPTION_LIMIT}`}
      >
        <TextArea
          id="team-description"
          value={form.descriptionTeam}
          onChange={(event) => form.setDescriptionTeam(event.target.value)}
          maxLength={DESCRIPTION_LIMIT}
          rows={3}
          placeholder="Explica brevemente a qué se dedica esta cuadrilla."
          disabled={disabled}
        />
      </Field>

      <TechnicianPicker form={form} disabled={disabled} />
    </form>
  )
}
