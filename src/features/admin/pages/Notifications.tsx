import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { NotificationsView } from "@/components/common/notifications/NotificationsView"

export function AdminNotifications() {
  return (
    <AdminLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <NotificationsView />
      </main>
    </AdminLayout>
  )
}
