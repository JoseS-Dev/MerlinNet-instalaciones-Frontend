import { useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowRight, Save } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { NetworkLines } from "@/components/ui/NetworkLines"
import { AddressStep } from "@/features/installations/components/AddressStep"
import { ArchivesStep } from "@/features/installations/components/ArchivesStep"
import { ClientDataStep } from "@/features/installations/components/ClientDataStep"
import { InstallationStepper } from "@/features/installations/components/InstallationStepper"
import { TechnicalDataStep } from "@/features/installations/components/TechnicalDataStep"
import {
  INSTALLATION_STEPS,
  useInstallationWizard,
} from "@/features/installations/hooks/useInstallationWizard"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import { LogoCenter } from "../components/ContainerLeft/LogoCenter"
import { NetworkDegraded } from "../components/ContainerLeft/NetworkDegraded"
import { NewInstallationsHeader } from "../components/ContainerLeft/newInstallationHeader"
import { NewInstallationsFooter } from "../components/ContainerLeft/NewInstallationFooter"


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

  const {
    step,
    currentStep,
    isLastStep,
    goNext,
    goBack,
    goToStep,
    isCurrentStepValid,
    isSubmitting,
    submitError,
    submitInstallation,
  } = wizard

  // Solo se avanza si el paso actual es válido, y nunca más allá del último
  const nextDisabled = isLastStep || !isCurrentStepValid

  // En el último paso se envía la instalación al backend
  const handleSave = async () => {
    const result = await submitInstallation()
    if (!result.success) return

    await SweetAlert.success(
      "Instalación creada",
      "Los datos de la instalación se guardaron correctamente.",
    )
    navigate("/admin/instalaciones")
  }

  return (
    <main
      className="flex min-h-screen w-full flex-col bg-merlin-bg
      lg:h-screen lg:flex-row lg:overflow-hidden"
    >
      {/* ---------------------------------------------------------------- */}
      {/* Panel izquierdo: marca                                             */}
      {/* ---------------------------------------------------------------- */}
      <aside
        className="relative flex flex-col gap-6 overflow-hidden bg-merlin-ink px-5 py-7
        text-merlin-surface sm:gap-8 sm:px-10 sm:py-10
        lg:h-full lg:w-[38%] lg:gap-0 lg:px-14 lg:py-14"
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

              <h2 className="font-display text-xl font-semibold text-merlin-ink sm:text-2xl">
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
              {step === 0 && <ClientDataStep wizard={wizard} />}
              {step === 1 && <AddressStep wizard={wizard} />}
              {step === 2 && <TechnicalDataStep wizard={wizard} />}
              {step === 3 && <ArchivesStep wizard={wizard} />}
            </div>
          </div>
        </div>

        {/* Acciones del asistente */}
        <footer className="border-t border-merlin-line bg-merlin-surface px-4 py-3 sm:px-8">
          <div className="flex w-full flex-col gap-2">
            {isLastStep && submitError && (
              <p role="alert" className="text-xs text-merlin-danger sm:text-sm">
                {submitError}
              </p>
            )}

            <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <Button
                variant="secondary"
                onClick={goBack}
                disabled={step === 0 || isSubmitting}
                className="w-full sm:w-52"
                startIcon={<ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />}
              >
                Anterior
              </Button>

              <div className="flex w-full items-center justify-end gap-3 sm:w-auto">
                {!isCurrentStepValid && !isLastStep && (
                  <span className="hidden text-sm text-merlin-faint lg:block">
                    Completa los campos obligatorios
                  </span>
                )}

                <Button
                  onClick={isLastStep ? handleSave : goNext}
                  disabled={!isLastStep && nextDisabled}
                  isLoading={isSubmitting}
                  loadingLabel="Guardando…"
                  className="w-full sm:w-64"
                  endIcon={
                    isLastStep ? (
                      <Save aria-hidden="true" className="size-4" strokeWidth={1.75} />
                    ) : (
                      <ArrowRight aria-hidden="true" className="size-4" strokeWidth={1.75} />
                    )
                  }
                >
                  {isLastStep ? "Guardar instalación" : "Siguiente"}
                </Button>
              </div>
            </div>
          </div>
        </footer>
      </section>
    </main>
  )
}
