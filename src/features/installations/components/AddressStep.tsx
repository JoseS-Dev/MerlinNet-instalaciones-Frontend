import { MapPin, MapPinned, X } from "lucide-react"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { TextArea } from "@/components/ui/TextArea"
import { AddressMap } from "@/features/installations/components/AddressMap"
import { FORM_LABEL_CLASS, FormSection } from "@/features/installations/components/FormSection"
import type { InstallationWizardState } from "@/features/installations/hooks/useInstallationWizard"

interface AddressStepProps {
  wizard: InstallationWizardState
}

/**
 * Segundo paso del asistente: ubicación de la instalación.
 *
 * El mapa ocupa el 60% del espacio y los campos el 40%. Al buscar o marcar
 * un punto, la geocodificación inversa completa la dirección.
 */
export function AddressStep({ wizard }: AddressStepProps) {
  const {
    address,
    updateAddressField,
    addressFieldError,
    location,
    applyLocation,
    clearLocation,
    limits,
    isLinkedToSale,
    linkedSale,
  } = wizard

  return (
    <div className="grid min-h-0 gap-4 lg:h-full lg:grid-cols-5 lg:grid-rows-1">
      {/* Mapa (60%) */}
      <div className="min-h-80 lg:col-span-3 lg:min-h-0">
        <AddressMap
          location={location}
          onSelect={applyLocation}
          readOnly={isLinkedToSale}
        />
      </div>

      {/* Campos de la dirección (40%) */}
      <div className="flex min-h-0 flex-col justify-between gap-4 lg:col-span-2">
        {/* Presentación del paso: contexto de por qué importa la ubicación */}
        <div className="flex items-center justify-between gap-2.5 text-center">
          <span
            aria-hidden="true"
            className="grid size-20 place-items-center rounded-full bg-merlin-accent-soft
            text-merlin-accent ring-1 ring-merlin-accent/20"
          >
            <MapPinned className="size-8" strokeWidth={1.75} />
          </span>

          <p className="max-w-xl text-sm text-justify leading-relaxed text-merlin-muted">
            El técnico debe llegar sin vueltas. Busca la dirección o marca el
            punto exacto en el mapa: la dirección se completa sola.
          </p>
        </div>

        <FormSection
          title="Dirección"
          description={
            isLinkedToSale
              ? `Dirección de la venta #${linkedSale?.id ?? ""}: no se puede editar.`
              : "Revisa los datos detectados y ajusta lo que haga falta."
          }
          className="lg:flex-1"
        >
          <div className="grid gap-4">
            <Field
              label="Urbanización / sector (opcional)"
              htmlFor="address-urbanization"
              error={addressFieldError("urbanization")}
              labelClassName={FORM_LABEL_CLASS}
            >
              <Input
                id="address-urbanization"
                value={address.urbanization}
                onChange={(event) => updateAddressField("urbanization", event.target.value)}
                maxLength={limits.addressPartLimit}
                placeholder="Urb. Los Robles"
                autoComplete="off"
                readOnly={isLinkedToSale}
                invalid={Boolean(addressFieldError("urbanization"))}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Calle / avenida (opcional)"
                htmlFor="address-street"
                error={addressFieldError("street")}
                labelClassName={FORM_LABEL_CLASS}
              >
                <Input
                  id="address-street"
                  value={address.street}
                  onChange={(event) => updateAddressField("street", event.target.value)}
                  maxLength={limits.addressPartLimit}
                  placeholder="Av. Principal"
                  autoComplete="off"
                  readOnly={isLinkedToSale}
                  invalid={Boolean(addressFieldError("street"))}
                />
              </Field>

              <Field
                label="Número / referencia (opcional)"
                htmlFor="address-house-number"
                error={addressFieldError("houseNumber")}
                labelClassName={FORM_LABEL_CLASS}
              >
                <Input
                  id="address-house-number"
                  value={address.houseNumber}
                  onChange={(event) => updateAddressField("houseNumber", event.target.value)}
                  maxLength={limits.houseNumberLimit}
                  placeholder="Casa 12"
                  autoComplete="off"
                  readOnly={isLinkedToSale}
                  invalid={Boolean(addressFieldError("houseNumber"))}
                />
              </Field>
            </div>

            <Field
              label="Dirección completa"
              htmlFor="address-complete"
              required
              error={addressFieldError("addressComplete")}
              labelClassName={FORM_LABEL_CLASS}
            >
              <TextArea
                id="address-complete"
                rows={18}
                value={address.addressComplete}
                onChange={(event) => updateAddressField("addressComplete", event.target.value)}
                maxLength={limits.addressCompleteLimit}
                placeholder="Urb. Los Robles, Av. Principal, Casa 12"
                readOnly={isLinkedToSale}
                invalid={Boolean(addressFieldError("addressComplete"))}
              />
            </Field>
          </div>

          {/* Coordenadas del punto elegido */}
          <div
            className="mt-auto flex items-center justify-between gap-3 rounded-merlin
            border border-merlin-line bg-merlin-bg px-3 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-merlin
                bg-merlin-accent-soft text-merlin-accent"
              >
                <MapPin className="size-4" strokeWidth={1.75} />
              </span>

              <div className="flex min-w-0 flex-col">
                <span className="text-[11px] uppercase tracking-eyebrow text-merlin-faint">
                  Coordenadas
                </span>
                <span className="truncate text-sm font-medium text-merlin-ink">
                  {location
                    ? `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`
                    : "Sin punto marcado"}
                </span>
              </div>
            </div>

            {location && !isLinkedToSale && (
              <button
                type="button"
                onClick={clearLocation}
                className="inline-flex shrink-0 items-center gap-1 rounded-pill px-2 py-1
                text-xs font-semibold text-merlin-muted transition-colors duration-200
                hover:bg-merlin-danger-soft hover:text-merlin-danger
                focus-visible:outline-2 focus-visible:outline-offset-2
                focus-visible:outline-merlin-accent"
              >
                <X aria-hidden="true" className="size-3.5" strokeWidth={2} />
                Quitar
              </button>
            )}
          </div>
        </FormSection>
      </div>
    </div>
  )
}
