import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { ClientsSection } from "@/features/clients/components/ClientsSection"

export function AdminClients() {
  return (
    <AdminLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-8 px-4 py-6 md:px-8 md:py-8">
          <ClientsSection canDelete />
        </div>
      </main>
    </AdminLayout>
  )
}
