import {
  Cable,
  CalendarDays,
  Clock3,
  EthernetPort,
  Gauge,
  Layers,
  Network,
  Router,
  Ruler,
  Signal,
} from "lucide-react"
import { Field } from "@/components/ui/Field"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import {
  FORM_LABEL_CLASS,
  FormSection,
} from "@/features/installations/components/FormSection"
import type { InstallationWizardState } from "@/features/installations/hooks/useInstallationWizard"
import { INSTALLATION_TYPE_LABELS } from "@/shared/config/common"
import { InstallationType } from "@/shared/config/enum"

interface TechnicalDataStepProps {
  wizard: InstallationWizardState
}

// Opciones del tipo de instalación, con las etiquetas que usa el resto de la app
const installationTypeOptions = Object.values(InstallationType).map((value) => ({
  value,
  label: INSTALLATION_TYPE_LABELS[value],
}))

/**
 * Tercer paso del asistente: datos técnicos de la instalación.
 *
 * Arriba se programa la instalación (tipo, fecha y hora) y debajo se agrupan
 * la red/NAP y el equipo con las lecturas del enlace.
 */
export function TechnicalDataStep({ wizard }: TechnicalDataStepProps) {
  const { technical, updateTechnicalField, technicalFieldError, limits } = wizard

  return (
    <div className="flex h-full min-h-0 flex-col gap-4">
      {/* Programación de la instalación */}
      <div
        className="grid gap-4 rounded-merlin border border-merlin-line
        bg-merlin-surface p-4 shadow-merlin-sm sm:grid-cols-3 sm:p-5"
      >
        <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-merlin-faint sm:col-span-3">
          Programación de la instalación
        </p>

        <Field
          label="Tipo de instalación"
          htmlFor="technical-type"
          required
          error={technicalFieldError("typeOfInstallation")}
          labelClassName={FORM_LABEL_CLASS}
        >
          <Select
            id="technical-type"
            value={technical.typeOfInstallation}
            onChange={(event) =>
              updateTechnicalField("typeOfInstallation", event.target.value)
            }
            options={installationTypeOptions}
            placeholder="Selecciona el tipo"
            invalid={Boolean(technicalFieldError("typeOfInstallation"))}
          />
        </Field>

        <Field
          label="Fecha de instalación"
          htmlFor="technical-date"
          required
          error={technicalFieldError("dateOfInstallation")}
          labelClassName={FORM_LABEL_CLASS}
        >
          <Input
            id="technical-date"
            type="date"
            value={technical.dateOfInstallation}
            onChange={(event) =>
              updateTechnicalField("dateOfInstallation", event.target.value)
            }
            invalid={Boolean(technicalFieldError("dateOfInstallation"))}
            startIcon={<CalendarDays className="size-4" strokeWidth={1.75} />}
          />
        </Field>

        <Field
          label="Hora de instalación (opcional)"
          htmlFor="technical-hour"
          labelClassName={FORM_LABEL_CLASS}
        >
          <Input
            id="technical-hour"
            type="time"
            value={technical.hourOfInstallation}
            onChange={(event) =>
              updateTechnicalField("hourOfInstallation", event.target.value)
            }
            startIcon={<Clock3 className="size-4" strokeWidth={1.75} />}
          />
        </Field>
      </div>

      {/* Red y equipo */}
      <div className="grid min-h-0 gap-4 lg:flex-1 lg:grid-cols-12">
        {/* Red y NAP (7/12) */}
        <FormSection
          title="Red y NAP"
          description="Tramo de red y puerto asignado al cliente."
          className="lg:col-span-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Tipo de feeder (opcional)"
              htmlFor="technical-feeder"
              labelClassName={FORM_LABEL_CLASS}
            >
              <Input
                id="technical-feeder"
                value={technical.feederType}
                onChange={(event) =>
                  updateTechnicalField("feederType", event.target.value)
                }
                maxLength={limits.feederLimit}
                placeholder="ADSS 24 hilos"
                autoComplete="off"
                startIcon={<Cable className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Tipo de buffer (opcional)"
              htmlFor="technical-buffer"
              labelClassName={FORM_LABEL_CLASS}
            >
              <Input
                id="technical-buffer"
                value={technical.bufferType}
                onChange={(event) =>
                  updateTechnicalField("bufferType", event.target.value)
                }
                maxLength={limits.bufferLimit}
                placeholder="NAP de 8 puertos"
                autoComplete="off"
                startIcon={<Layers className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Código de la NAP (opcional)"
              htmlFor="technical-nap-code"
              labelClassName={FORM_LABEL_CLASS}
            >
              <Input
                id="technical-nap-code"
                value={technical.napCode}
                onChange={(event) =>
                  updateTechnicalField("napCode", event.target.value.toUpperCase())
                }
                maxLength={limits.napCodeLimit}
                placeholder="NAP-001"
                autoComplete="off"
                startIcon={<Network className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Puerto de la NAP (opcional)"
              htmlFor="technical-nap-port"
              labelClassName={FORM_LABEL_CLASS}
            >
              <Input
                id="technical-nap-port"
                inputMode="numeric"
                value={technical.napPort}
                onChange={(event) =>
                  updateTechnicalField("napPort", event.target.value.toUpperCase())
                }
                maxLength={limits.napPortLimit}
                placeholder="4"
                autoComplete="off"
                startIcon={<EthernetPort className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Valor de la NAP (opcional)"
              htmlFor="technical-nap-value"
              labelClassName={FORM_LABEL_CLASS}
            >
              <Input
                id="technical-nap-value"
                inputMode="decimal"
                value={technical.napValue}
                onChange={(event) =>
                  updateTechnicalField("napValue", event.target.value)
                }
                maxLength={limits.napValueLimit}
                placeholder="-18.5"
                autoComplete="off"
                startIcon={<Signal className="size-4" strokeWidth={1.75} />}
                endIcon={<span className="text-xs font-medium">dBm</span>}
              />
            </Field>
          </div>
        </FormSection>

        {/* Equipo y señal (5/12) */}
        <FormSection
          title="Equipo y señal"
          description="Serial del equipo y medidas del enlace."
          className="lg:col-span-5"
        >
          <div className="flex min-h-0 flex-1 flex-col gap-4">
            <Field
              label="Serial de la ONU (opcional)"
              htmlFor="technical-onu-serial"
              labelClassName={FORM_LABEL_CLASS}
            >
              <Input
                id="technical-onu-serial"
                value={technical.onuSerial}
                onChange={(event) =>
                  updateTechnicalField("onuSerial", event.target.value.toUpperCase())
                }
                maxLength={limits.onuSerialLimit}
                placeholder="ZTEG-C0A1B2C3"
                autoComplete="off"
                startIcon={<Router className="size-4" strokeWidth={1.75} />}
              />
            </Field>

            <Field
              label="Valor del receptor (opcional)"
              htmlFor="technical-receiver"
              labelClassName={FORM_LABEL_CLASS}
            >
              <Input
                id="technical-receiver"
                inputMode="decimal"
                value={technical.receiverValue}
                onChange={(event) =>
                  updateTechnicalField("receiverValue", event.target.value)
                }
                maxLength={limits.receiverValueLimit}
                placeholder="-17.2"
                autoComplete="off"
                startIcon={<Gauge className="size-4" strokeWidth={1.75} />}
                endIcon={<span className="text-xs font-medium">dBm</span>}
              />
            </Field>

            {/* Tramo del drop, agrupado para no confundirlo con las lecturas */}
            <div className="mt-auto rounded-merlin border border-merlin-line bg-merlin-bg p-3">
              <div className="flex items-center gap-2">
                <Ruler
                  aria-hidden="true"
                  className="size-4 text-merlin-accent"
                  strokeWidth={1.75}
                />
                <span className="text-[11px] font-semibold uppercase tracking-eyebrow text-merlin-faint">
                  Tramo del drop
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <Field
                  label="Inicio"
                  htmlFor="technical-drop-start"
                  error={technicalFieldError("dropStart")}
                  labelClassName={FORM_LABEL_CLASS}
                >
                  <Input
                    id="technical-drop-start"
                    inputMode="decimal"
                    value={technical.dropStart}
                    onChange={(event) =>
                      updateTechnicalField("dropStart", event.target.value)
                    }
                    placeholder="120"
                    className="px-4"
                    autoComplete="off"
                    invalid={Boolean(technicalFieldError("dropStart"))}
                    endIcon={<span className="text-xs font-medium">m</span>}
                  />
                </Field>

                <Field
                  label="Fin"
                  htmlFor="technical-drop-end"
                  error={technicalFieldError("dropEnd")}
                  labelClassName={FORM_LABEL_CLASS}
                >
                  <Input
                    id="technical-drop-end"
                    inputMode="decimal"
                    value={technical.dropEnd}
                    onChange={(event) =>
                      updateTechnicalField("dropEnd", event.target.value)
                    }
                    placeholder="145.5"
                    className="px-4"
                    autoComplete="off"
                    invalid={Boolean(technicalFieldError("dropEnd"))}
                    endIcon={<span className="text-xs font-medium">m</span>}
                  />
                </Field>
              </div>
            </div>
          </div>
        </FormSection>
      </div>
    </div>
  )
}
