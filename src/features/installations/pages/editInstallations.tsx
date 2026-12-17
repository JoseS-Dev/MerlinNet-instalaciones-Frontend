import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "@/app/providers/AuthProvider"
import { Loader } from "@/components/common/Loader"
import { Button } from "@/components/ui/Button"
import { ErrorState } from "@/components/ui/ErrorState"
import { InstallationWizardLayout } from "@/features/installations/components/InstallationWizardLayout"
import { useInstallationWizard } from "@/features/installations/hooks/useInstallationWizard"
import { useInstallationDetail } from "@/shared/hooks/installation/useInstallation"
import { UserRole } from "@/shared/config/enum"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import type { Installation } from "@/shared/types"

/** Ruta del listado según el rol del usuario autenticado. */
function useInstallationListPath() {
  const { user } = useAuth()
  return user?.role === UserRole.Administrador
    ? "/admin/instalaciones"
    : "/technical/instalaciones"
}

/**
 * Vista de actualización de instalaciones.
 *
 * Carga la instalación por el id de la ruta y entrega sus datos al asistente
 * compartido; el hook precarga los campos y guarda con `PATCH`.
 */
export function EditInstallations() {
  const { id } = useParams<{ id: string }>()
  const installationId = Number(id)
  const isValidId = Number.isInteger(installationId) && installationId > 0

  const { installation, loading, error, refetch } = useInstallationDetail(
    installationId,
    isValidId,
  )

  if (isValidId && loading) return <Loader />

  if (!installation) {
    return (
      <InstallationLoadError
        description={error ?? undefined}
        onRetry={isValidId ? () => void refetch() : undefined}
      />
    )
  }

  return (
    <EditInstallationWizard
      key={installation.id}
      installation={installation}
    />
  )
}

/** Asistente en modo edición, ya con los datos precargados. */
function EditInstallationWizard({ installation }: { installation: Installation }) {
  const navigate = useNavigate()
  const listPath = useInstallationListPath()
  const wizard = useInstallationWizard({ installation })

  const handleSave = async () => {
    const result = await wizard.submitInstallation()
    if (!result.success) return

    await SweetAlert.success(
      "Instalación actualizada",
      "Los cambios de la instalación se guardaron correctamente.",
    )
    navigate(listPath)
  }

  return (
    <InstallationWizardLayout
      wizard={wizard}
      mode="edit"
      onSave={handleSave}
    />
  )
}

/** Mensaje cuando la instalación no existe o no se puede consultar. */
function InstallationLoadError({
  description,
  onRetry,
}: {
  description?: string
  onRetry?: () => void
}) {
  const navigate = useNavigate()
  const listPath = useInstallationListPath()

  return (
    <main className="flex min-h-screen items-center justify-center bg-merlin-bg px-4 py-10">
      <ErrorState
        title="No pudimos cargar la instalación"
        description={
          description ??
          "Es posible que ya no exista o que no tengas permisos para verla."
        }
        onRetry={onRetry}
        action={
          <Button onClick={() => navigate(listPath)}>Volver al listado</Button>
        }
      />
    </main>
  )
}
