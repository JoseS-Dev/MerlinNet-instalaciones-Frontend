import { SellerLayout } from "@/app/layouts/GeneralLayout";
import { ProfileView } from "@/features/auth/components/Profile/ProfileView";

export function SellerProfile() {
  return (
    <SellerLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <ProfileView />
      </main>
    </SellerLayout>
  )
}