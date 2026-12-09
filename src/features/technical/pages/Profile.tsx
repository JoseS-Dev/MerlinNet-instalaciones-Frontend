import { TechnicalLayout } from "@/app/layouts/GeneralLayout"
import { ProfileView } from "@/features/auth/components/Profile/ProfileView"

export function TechnicalProfile() {
  return (
    <TechnicalLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <ProfileView />
      </main>
    </TechnicalLayout>
  )
}
