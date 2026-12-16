import { useState } from "react"
import { Plus } from "lucide-react"
import { Link } from "react-router-dom"
import { TechnicalLayout } from "@/app/layouts/GeneralLayout"
import { InstallationDetailsModal } from "@/components/common/installations/InstallationDetailsModal"
import { InstallationsSection } from "@/components/common/installations/InstallationsSection"
import { useInstallationDetailFetcher } from "@/shared/hooks/installation/useInstallation"
import { useInstallationList } from "@/shared/hooks/useInstallationList"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import type { Installation } from "@/shared/types"

export function TechnicalInstallation() {
  const fetchInstallation = useInstallationDetailFetcher()
  const list = useInstallationList()

  // Evita abrir varias consultas de detalle a la vez
  const [isViewing, setIsViewing] = useState(false)

  const handleView = async (installation: Installation) => {
    if (isViewing) return

    setIsViewing(true)
    const response = await fetchInstallation(installation.id)
    setIsViewing(false)

    if (!response.success || !response.data) {
      await SweetAlert.error(
        "No puedes ver esta instalación",
        "La instalación no pertenece a las cuadrillas a las que estás asignado.",
      )
      return
    }

    list.setViewingInstallation(response.data)
  }

  return (
    <TechnicalLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <InstallationsSection
            title="Todas las Instalaciones"
            subtitle="Visualice las instalaciones asignadas a sus cuadrillas y acceda a la información detallada de cada proyecto"
            source={list}
            canManage={false}
            onView={handleView}
            searchPlaceholder="Buscar por cliente, identificación o dirección…"
            searchLabel="Buscar instalaciones"
            actions={
              <Link
                to="/technical/instalaciones/nueva"
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2
                rounded-merlin bg-merlin-accent-2 px-5 font-semibold text-merlin-ink
                transition-colors duration-200 cursor-pointer hover:bg-merlin-accent
                hover:text-merlin-surface focus-visible:outline-2
                focus-visible:outline-offset-4 focus-visible:outline-merlin-gold-bright"
              >
                Nueva Instalación
                <Plus className="size-4" strokeWidth={2} />
              </Link>
            }
          />
        </div>

        {list.viewingInstallation && (
          <InstallationDetailsModal
            key={list.viewingInstallation.id}
            installation={list.viewingInstallation}
            onClose={() => list.setViewingInstallation(null)}
          />
        )}
      </main>
    </TechnicalLayout>
  )
}
