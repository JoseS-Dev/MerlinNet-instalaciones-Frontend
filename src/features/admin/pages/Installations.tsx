import { Plus } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { InstallationDetailsModal } from "@/components/common/installations/InstallationDetailsModal"
import { InstallationsSection } from "@/components/common/installations/InstallationsSection"
import { useInstallationList } from "@/shared/hooks/useInstallationList"

export function AdminInstallations() {
  const navigate = useNavigate()
  const list = useInstallationList()

  return (
    <AdminLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <InstallationsSection
            title="Todas las Instalaciones"
            subtitle="Visualice todas las instalaciones registradas en el sistema, administre su estado y acceda a la información detallada de cada proyecto"
            source={list}
            onView={list.setViewingInstallation}
            onEdit={(installation) =>
              navigate(`/admin/instalaciones/editar/${installation.id}`)
            }
            actions={
              <Link
                to="/admin/instalaciones/nueva"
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
    </AdminLayout>
  )
}
