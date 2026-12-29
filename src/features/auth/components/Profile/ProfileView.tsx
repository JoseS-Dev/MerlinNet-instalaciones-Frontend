import { UserX } from "lucide-react"
import { EmptyState } from "@/components/ui/EmptyState"
import { ProfileIdentity } from "./ProfileIdentity"
import { PersonalInfoSection } from "./PersonalInfoSection"
import { SecuritySection } from "./SecuritySection"
import { AccountSummary } from "./AccountSummary"
import { DangerZone } from "./DangerZone"
import { ProfileSaveBar } from "./ProfileSaveBar"
import { useProfileForm } from "@/features/auth/hooks/auth/users/useProfileForm"

/**
 * Contenido del perfil compartido entre el panel de administración y el de
 * técnicos. La lógica vive en `useProfileForm`; aquí solo se compone la vista.
 */
export function ProfileView() {
  const form = useProfileForm()

  // La ruta está protegida, pero mientras el contexto carga puede no haber
  // usuario todavía: se muestra un estado neutro en lugar de campos vacíos.
  if (!form.user) {
    return (
      <div className="w-full mx-auto px-4 py-6 md:px-8 md:py-8">
        <EmptyState
          icon={<UserX className="size-12" strokeWidth={1.5} />}
          title="No hay una sesión activa"
          description="Vuelve a iniciar sesión para consultar tu perfil."
        />
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full flex-col gap-6 px-4 py-6
    md:px-8 md:py-8">
      <ProfileIdentity
        displayName={form.displayName}
        initials={form.initials}
        email={form.values.email}
        roleLabel={form.roleLabel}
        createdAt={form.createdAt}
        editing={form.editing}
        onToggleEditing={form.editing ? form.cancelEditing : form.startEditing}
      />

      <form onSubmit={form.handleSubmit} noValidate className="w-full">
        <div className="grid items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex min-w-0 flex-col gap-6">
            <PersonalInfoSection
              disabled={!form.editing}
              values={form.values}
              onChange={form.handleAccountChange}
            />

            <SecuritySection
              disabled={!form.editing}
              password={form.password}
              confirmPassword={form.confirmPassword}
              onPasswordChange={form.setPassword}
              onConfirmPasswordChange={form.setConfirmPassword}
              strengthBars={form.strengthBars}
              strengthLabel={form.strengthLabel}
              maxLength={form.maxLength}
            />

            <ProfileSaveBar
              editing={form.editing}
              isLoading={form.loading}
            />
          </div>

          <aside className="flex flex-col gap-6 2xl:sticky 2xl:top-6">
            <AccountSummary
              roleLabel={form.roleLabel}
              verified={form.verified}
              email={form.values.email}
              phone={form.values.phone}
              createdAt={form.createdAt}
            />

            <DangerZone
              onDelete={form.handleDeleteAccount}
              isLoading={form.deleting}
            />
          </aside>
        </div>
      </form>
    </div>
  )
}
