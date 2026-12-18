import { useNavigate } from "react-router-dom"
import { useAuth } from "@/app/providers/AuthProvider"
import { UserRole } from "@/shared/config/enum"
import { InstallationWizardLayout } from "@/features/installations/components/InstallationWizardLayout"
import { useInstallationWizard } from "@/features/installations/hooks/useInstallationWizard"
import { SweetAlert } from "@/shared/ui/SweetAlert"

/**
 * Vista de creación de instalaciones.
 *
 * Reutiliza el asistente compartido con precarga vacía y guarda con
 * `POST /installation`.
 */
export function NewInstallations() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const wizard = useInstallationWizard()

  // En el último paso se envía la instalación al backend
  const handleSave = async () => {
    const result = await wizard.submitInstallation()
    if (!result.success) return

    await SweetAlert.success(
      "Instalación creada",
      "Los datos de la instalación se guardaron correctamente.",
    )
    navigate(
      user?.role === UserRole.Administrador
        ? "/admin/instalaciones"
        : "/technical/instalaciones",
    )
  }

  return (
    <InstallationWizardLayout
      wizard={wizard}
      mode="create"
      onSave={handleSave}
    />
  )
}
