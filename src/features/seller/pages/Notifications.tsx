import { SellerLayout } from "@/app/layouts/GeneralLayout";
import { NotificationsView } from "@/components/common/notifications/NotificationsView";

export function SellerNotifications() {
    return (
        <SellerLayout>
            <main className="relative w-full flex-1 bg-merlin-bg">
                <NotificationsView />
            </main>
        </SellerLayout>
    )
}