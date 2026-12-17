import { useState } from "react"
import { Plus } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { Button } from "@/components/ui/Button"
import { HeaderView } from "@/components/ui/HeaderView"
import { ToolbarView } from "@/components/ui/ToolbarView"
import { ROLES } from "@/shared/config/common"
import { UserRole } from "@/shared/config/enum"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import {
  hasValidationErrors,
  validateCreateUserAdmin,
} from "@/shared/validate/registerValidation"
import {
  useUserMutations,
  useUsersList,
} from "@/features/auth/hooks/auth/users/useUsers"
import { CreateUserModal } from "../components/users/CreateUserModal"
import { UsersGrid } from "../components/users/UsersGrid"
import type { CreateUserAdminDto } from "@/shared/types"

// Registros por página (la paginación se resuelve en el servidor)
const USERS_LIMIT = 6

const ROLE_OPTIONS = ROLES.map((role) => ({
  value: role.value,
  label: role.label,
}))

export function AdminUsers() {
  const [role, setRole] = useState("")
  const [page, setPage] = useState(1)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  const {
    users,
    totalPages,
    total,
    isPending: isListLoading,
    error,
    refetch,
  } = useUsersList({
    page,
    limit: USERS_LIMIT,
    role: role ? (role as UserRole) : undefined,
  })
  const { createAdminUser } = useUserMutations()

  const safeTotalPages = Math.max(1, totalPages)
  const currentPage = Math.min(page, safeTotalPages)
  const firstItem = total === 0 ? 0 : (currentPage - 1) * USERS_LIMIT + 1
  const lastItem = Math.min(currentPage * USERS_LIMIT, total)
  const isFiltered = role !== ""

  const handleRoleChange = (value: string) => {
    setRole(value)
    setPage(1)
  }

  const clearFilters = () => {
    setRole("")
    setPage(1)
  }

  const handleCreateUser = async (data: CreateUserAdminDto) => {
    const errors = validateCreateUserAdmin(data)

    if (hasValidationErrors(errors)) {
      SweetAlert.error(
        "No se pudo crear el usuario",
        Object.values(errors)[0] ?? "Revisa los datos e inténtalo de nuevo.",
      )
      return false
    }

    setIsCreating(true)
    const response = await createAdminUser(data)
    setIsCreating(false)

    if (!response.success) {
      SweetAlert.error(
        "No se pudo crear el usuario",
        "Revisa los datos o verifica que el correo no esté registrado.",
      )
      return false
    }

    // Se recarga la primera página para que aparezca el usuario recién creado
    setPage(1)
    return true
  }

  return (
    <AdminLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
          <HeaderView
            title="Usuarios Registrados"
            subtitle="Administra los usuarios que se han registrado en la plataforma"
          >
            <ToolbarView
              filter={{
                value: role,
                onChange: handleRoleChange,
                options: ROLE_OPTIONS,
                ariaLabel: "Filtrar por rol",
                placeholder: "Todos los roles",
              }}
              actions={
                <Button
                  size="lg"
                  onClick={() => setIsCreateOpen(true)}
                  startIcon={
                    <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
                  }
                  className="shrink-0"
                >
                  Agregar Usuario
                </Button>
              }
            />
          </HeaderView>

          <UsersGrid
            users={users}
            loading={isListLoading}
            error={error}
            onRetry={() => void refetch()}
            isFiltered={isFiltered}
            onClearFilters={clearFilters}
            pagination={{
              currentPage,
              totalPages: safeTotalPages,
              onPageChange: setPage,
              firstItem,
              lastItem,
              total,
            }}
          />
        </div>

        <CreateUserModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onCreate={handleCreateUser}
          isLoading={isCreating}
        />
      </main>
    </AdminLayout>
  )
}
