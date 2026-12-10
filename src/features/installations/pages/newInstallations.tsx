import { useNavigate } from "react-router-dom"
import {
  ArrowLeft,
  ArrowRight,
  Construction,
} from "lucide-react"
import { Button } from "@/components/ui/Button"
import { NetworkLines } from "@/components/ui/NetworkLines"
import { AddressStep } from "@/features/installations/components/AddressStep"
import { ClientDataStep } from "@/features/installations/components/ClientDataStep"
import { InstallationStepper } from "@/features/installations/components/InstallationStepper"
import {
  INSTALLATION_STEPS,
  useInstallationWizard,
} from "@/features/installations/hooks/useInstallationWizard"
import { LogoCenter } from "../components/ContainerLeft/LogoCenter"
import { NetworkDegraded } from "../components/ContainerLeft/NetworkDegraded"
import { NewInstallationsHeader } from "../components/ContainerLeft/newInstallationHeader"
import { NewInstallationsFooter } from "../components/ContainerLeft/NewInstallationFooter"


// Placeholder de los pasos que todavía no se han construido
function StepPlaceholder() {
  return (
    <div
      className="flex h-full min-h-48 flex-col items-center justify-center gap-4
      rounded-merlin border border-dashed border-merlin-line-2 bg-merlin-surface/60
      px-6 py-10 text-center"
    >
      <span
        aria-hidden="true"
        className="grid size-14 place-items-center rounded-merlin
        bg-merlin-accent-soft text-merlin-accent"
      >
        <Construction className="size-7" strokeWidth={1.5} />
      </span>

      <h3 className="font-display text-lg font-semibold text-merlin-ink">
        Paso en construcción
      </h3>

      <p className="max-w-sm text-sm leading-relaxed text-merlin-muted">
        Este paso se habilitará en la siguiente parte del formulario.
      </p>
    </div>
  )
}

/**
 * Vista de creación de instalaciones.
 *
 * Panel izquierdo (branding): título y descripción, logo de la empresa
 * centrado y botones para volver o ir a la landing. Panel derecho:
 * asistente por pasos para cargar los datos de la instalación.
 */
export function NewInstallations() {
  const navigate = useNavigate()
  const wizard = useInstallationWizard()
  const totalSteps = INSTALLATION_STEPS.length

  const { step, currentStep, isLastStep, goNext, goBack, goToStep, isCurrentStepValid } =
    wizard

  // Solo se avanza si el paso actual es válido, y nunca más allá del último
  const nextDisabled = isLastStep || !isCurrentStepValid

  return (
    <main
      className="flex min-h-screen w-full flex-col bg-merlin-bg
      lg:h-screen lg:flex-row lg:overflow-hidden"
    >
      {/* ---------------------------------------------------------------- */}
      {/* Panel izquierdo: marca                                             */}
      {/* ---------------------------------------------------------------- */}
      <aside
        className="relative flex flex-col overflow-hidden bg-merlin-ink px-7 py-10
        text-merlin-surface sm:px-12 lg:h-full lg:w-[38%] lg:px-14 lg:py-14"
      >
        {/* Líneas de red decorativas (fondo animado) */}
        <NetworkLines />

        {/* Degradados y halos para dar profundidad */}
        <NetworkDegraded />

        {/* 1. Título y descripción */}
        <NewInstallationsHeader />

        {/* 2. Logo centrado, con halos y anillos */}
        <LogoCenter/>

        {/* 3. Botones de navegación */}
        <NewInstallationsFooter navigate={navigate} />
      </aside>

      {/* ---------------------------------------------------------------- */}
      {/* Panel derecho: asistente de carga                                  */}
      {/* ---------------------------------------------------------------- */}
      <section
        aria-label="Formulario de instalación"
        className="flex min-h-0 flex-1 flex-col bg-merlin-bg"
      >
        <div className="flex-1 lg:min-h-0 lg:overflow-y-auto">
          <div className="flex w-full flex-col px-5 py-5 sm:px-8 sm:py-6 lg:h-full">
            {/* Encabezado del paso */}
            <header className="flex flex-col gap-0.5">
              <span className="text-[11px] font-semibold uppercase tracking-eyebrow text-merlin-accent">
                Paso {step + 1} de {totalSteps}
              </span>

              <h2 className="font-display text-2xl font-semibold text-merlin-ink sm:text-2xl">
                {currentStep.label}
              </h2>

              <p className="text-xs leading-relaxed text-merlin-muted sm:text-sm">
                {currentStep.description}
              </p>
            </header>

            {/* Indicador de pasos */}
            <div className="mt-4">
              <InstallationStepper current={step} onSelect={goToStep} />
            </div>

            {/* Contenido del paso (ocupa el alto restante en escritorio) */}
            <div className="mt-4 flex min-h-0 flex-col lg:flex-1">
              {step === 1 && <ClientDataStep wizard={wizard} />}
              {step === 0 && <AddressStep wizard={wizard} />}
              {step >= 2 && <StepPlaceholder />}
            </div>
          </div>
        </div>

        {/* Acciones del asistente */}
        <footer className="border-t h-32 flex items-center justify-center border-merlin-line bg-merlin-surface px-5 py-3 sm:px-8">
          <div className="flex w-full items-center justify-between gap-3">
            <Button
              variant="secondary"
              onClick={goBack}
              disabled={step === 0}
              className="w-42 sm:w-64"
              startIcon={<ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />}
            >
              Anterior
            </Button>

            <div className="flex items-center gap-3">
              {!isCurrentStepValid && (
                <span className="hidden text-sm text-merlin-faint sm:block">
                  Completa los campos obligatorios
                </span>
              )}

              <Button
                onClick={goNext}
                disabled={nextDisabled}
                className="w-42 sm:w-64"
                endIcon={<ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.75} />}
              >
                {isLastStep ? "Finalizar" : "Siguiente"}
              </Button>
            </div>
          </div>
        </footer>
      </section>
    </main>
  )
}
