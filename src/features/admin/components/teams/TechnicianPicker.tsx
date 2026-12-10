import { X } from "lucide-react"
import { Field } from "@/components/ui/Field"
import { IconButton } from "@/components/ui/IconButton"
import { Select } from "@/components/ui/Select"
import type { TeamFormState } from "@/features/admin/hooks/teams/equipments/useTeamForm"
import { getInitials } from "@/shared/lib/function"

interface TechnicianPickerProps {
  form: TeamFormState
  disabled?: boolean
}

// Selector de técnicos: cada selección se suma a la lista de integrantes
export function TechnicianPicker({
  form,
  disabled = false,
}: TechnicianPickerProps) {
  const {
    availableTechnicians,
    selectedTechnicians,
    isLoadingTechnicians,
    techniciansError,
  } = form

  const isPickerDisabled = disabled || isLoadingTechnicians
  const hasTechnicians = availableTechnicians.length > 0

  const placeholder = isLoadingTechnicians
    ? "Cargando técnicos…"
    : hasTechnicians
      ? "Selecciona un técnico…"
      : selectedTechnicians.length > 0
        ? "Todos los técnicos ya están en la lista"
        : "No hay técnicos registrados"

  return (
    <Field
      label={
        <span className="flex items-center gap-2">
          Técnicos del equipo
          {selectedTechnicians.length > 0 && (
            <span
              className="rounded-pill bg-merlin-accent-soft px-2 py-0.5 text-xs
              font-semibold text-merlin-accent"
            >
              {selectedTechnicians.length}
            </span>
          )}
        </span>
      }
      htmlFor="team-technician"
      hint="Puedes crear la cuadrilla sin integrantes y agregarlos después."
    >
      <div className="flex flex-col gap-3">
        <Select
          id="team-technician"
          // El valor siempre vuelve al placeholder: cada cambio agrega a la lista
          value=""
          onChange={(event) => {
            const id = Number(event.target.value)
            if (Number.isFinite(id) && id > 0) form.addTechnician(id)
          }}
          options={availableTechnicians.map((technician) => ({
            value: String(technician.id),
            label: `${technician.firstName} ${technician.lastName}`,
          }))}
          placeholder={placeholder}
          disabled={isPickerDisabled || !hasTechnicians}
        />

        {techniciansError && !isLoadingTechnicians && (
          <p role="alert" className="text-xs text-merlin-danger">
            No se pudieron cargar los técnicos. Vuelve a abrir la modal.
          </p>
        )}

        {selectedTechnicians.length > 0 ? (
          <ul className="flex flex-col gap-2">
            {selectedTechnicians.map((technician) => {
              const fullName =
                `${technician.firstName} ${technician.lastName}`.trim()

              return (
                <li
                  key={technician.id}
                  className="flex items-center gap-3 rounded-merlin border border-merlin-line
                  bg-merlin-bg p-3"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-12 shrink-0 place-items-center rounded-full
                    bg-merlin-accent-soft font-display text-sm font-semibold text-merlin-accent"
                  >
                    {getInitials(technician)}
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="truncate text-md font-medium text-merlin-ink">
                      {fullName}
                    </p>
                    <p
                      className="truncate text-sm text-merlin-faint"
                      title={technician.email}
                    >
                      {technician.email}
                    </p>
                  </div>

                  <IconButton
                    label={`Quitar a ${fullName} del equipo`}
                    size="sm"
                    variant="danger"
                    onClick={() => form.removeTechnician(technician.id)}
                    disabled={disabled}
                  >
                    <X aria-hidden="true" className="size-4" strokeWidth={2} />
                  </IconButton>
                </li>
              )
            })}
          </ul>
        ) : (
          <p
            className="rounded-merlin border border-dashed border-merlin-line
            bg-merlin-surface px-4 py-3 text-sm text-merlin-faint"
          >
            {isLoadingTechnicians
              ? "Cargando los técnicos registrados…"
              : "Todavía no has agregado técnicos a esta cuadrilla."}
          </p>
        )}
      </div>
    </Field>
  )
}
