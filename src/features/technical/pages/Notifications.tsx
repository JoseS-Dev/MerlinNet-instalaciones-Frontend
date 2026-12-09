import { TechnicalLayout } from "@/app/layouts/GeneralLayout"
import { NotificationsView } from "@/components/common/notifications/NotificationsView"

export function TechnicalNotifications() {
  return (
    <TechnicalLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <NotificationsView />
      </main>
    </TechnicalLayout>
  )
}
