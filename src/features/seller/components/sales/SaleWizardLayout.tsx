import { useNavigate } from "react-router-dom"
import { ArrowLeft, ArrowRight, MapPin, Receipt, Save, UserRound } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { NetworkLines } from "@/components/ui/NetworkLines"
import { Stepper } from "@/components/ui/Stepper"
import { SaleAddressStep } from "@/features/seller/components/sales/SaleAddressStep"
import { SaleClientStep } from "@/features/seller/components/sales/SaleClientStep"
import { SaleDataStep } from "@/features/seller/components/sales/SaleDataStep"
import { LogoCenter } from "@/features/installations/components/ContainerLeft/LogoCenter"
import { NetworkDegraded } from "@/features/installations/components/ContainerLeft/NetworkDegraded"
import { NewInstallationsFooter } from "@/features/installations/components/ContainerLeft/NewInstallationFooter"
import { NewInstallationsHeader } from "@/features/installations/components/ContainerLeft/NewInstallationsHeader"
import { SALE_STEPS } from "@/features/seller/hooks/sale/useSaleWizard"
import type { SaleWizardState } from "@/features/seller/hooks/sale/useSaleWizard"

interface SaleWizardLayoutProps {
  wizard: SaleWizardState
  mode?: "create" | "edit"
  onSave: () => void | Promise<void>
}

// Icono representativo de cada paso, en el mismo orden que SALE_STEPS
const STEP_ICONS = [UserRound, MapPin, Receipt]

/**
 * Estructura visual del asistente de ventas: panel de marca a la izquierda y
 * pasos a la derecha, igual que el asistente de instalaciones. La misma vista
 * sirve para crear una venta y para actualizarla.
 */
export function SaleWizardLayout({
  wizard,
  mode = "create",
  onSave,
}: SaleWizardLayoutProps) {
  const navigate = useNavigate()
  const totalSteps = SALE_STEPS.length
  const isEditing = mode === "edit"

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
  } = wizard

  // Solo se avanza si el paso actual es válido, y nunca más allá del último
  const nextDisabled = isLastStep || !isCurrentStepValid

  return (
    <main
      className="flex min-h-screen w-full flex-col bg-merlin-bg
      lg:h-screen lg:flex-row lg:overflow-hidden"
    >
      {/* Panel izquierdo: marca */}
      <aside
        className="relative flex flex-col gap-6 overflow-hidden bg-merlin-ink px-5 py-7
        text-merlin-surface sm:gap-8 sm:px-10 sm:py-10
        lg:h-full lg:w-[38%] lg:gap-0 lg:px-14 lg:py-14"
      >
        {/* Líneas de red decorativas (fondo animado) */}
        <NetworkLines />

        {/* Degradados y halos para dar profundidad */}
        <NetworkDegraded />

        {/* Título y descripción */}
        <NewInstallationsHeader
          title={isEditing ? "Actualizar Venta" : "Nueva Venta"}
          description={
            isEditing
              ? "Actualiza los datos del cliente, la dirección y el plan de la venta."
              : "Registra los datos del cliente, la dirección y el plan de la nueva venta en un mismo lugar."
          }
        />

        {/* Logo centrado, con halos y anillos */}
        <LogoCenter />

        {/* Botones de navegación */}
        <NewInstallationsFooter navigate={navigate} />
      </aside>

      {/* Panel derecho: asistente */}
      <section
        aria-label={
          isEditing
            ? "Formulario de actualización de venta"
            : "Formulario de venta"
        }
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
              <Stepper
                label="Pasos de la venta"
                steps={SALE_STEPS.map((saleStep, index) => ({
                  id: saleStep.id,
                  label: saleStep.label,
                  icon: STEP_ICONS[index],
                }))}
                current={step}
                onSelect={goToStep}
              />
            </div>

            {/* Contenido del paso */}
            <div className="mt-4 flex min-h-0 flex-col lg:flex-1">
              {step === 0 && <SaleClientStep wizard={wizard} />}
              {step === 1 && <SaleAddressStep wizard={wizard} />}
              {step === 2 && <SaleDataStep wizard={wizard} />}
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
                  onClick={isLastStep ? () => void onSave() : goNext}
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
                  {isLastStep
                    ? isEditing
                      ? "Guardar cambios"
                      : "Guardar venta"
                    : "Siguiente"}
                </Button>
              </div>
            </div>
          </div>
        </footer>
      </section>
    </main>
  )
}
