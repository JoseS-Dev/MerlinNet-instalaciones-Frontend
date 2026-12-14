import { useEffect, useState } from "react"
import { Wifi } from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "@/app/providers/AuthProvider"
import { Loader } from "@/components/common/Loader"
import { Button } from "@/components/ui/Button"
import { EmptyState } from "@/components/ui/EmptyState"
import { InstallationWizardLayout } from "@/features/installations/components/InstallationWizardLayout"
import { useInstallationWizard } from "@/features/installations/hooks/useInstallationWizard"
import { useInstallation } from "@/features/technical/hooks/installations/installation/useInstallation"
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

  const { getInstallationById } = useInstallation()
  const [installation, setInstallation] = useState<Installation | null>(null)
  const [isLoading, setIsLoading] = useState(isValidId)

  useEffect(() => {
    if (!isValidId) return

    let active = true

    void getInstallationById(installationId)
      .then((response) => {
        if (!active) return
        setInstallation(response.success ? response.data : null)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [getInstallationById, installationId, isValidId])

  if (isLoading) return <Loader />

  if (!installation) return <InstallationLoadError />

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
function InstallationLoadError() {
  const navigate = useNavigate()
  const listPath = useInstallationListPath()

  return (
    <main className="flex min-h-screen items-center justify-center bg-merlin-bg px-4 py-10">
      <EmptyState
        icon={<Wifi className="size-12" strokeWidth={1.5} />}
        title="No pudimos cargar la instalación"
        description="Es posible que ya no exista o que no tengas permisos para verla."
        action={
          <Button onClick={() => navigate(listPath)}>Volver al listado</Button>
        }
      />
    </main>
  )
}
