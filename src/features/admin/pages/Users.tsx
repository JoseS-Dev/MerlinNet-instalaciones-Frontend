import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { AdminLayout } from "@/app/layouts/GeneralLayout"
import { Button } from "@/components/ui/Button"
import { Select } from "@/components/ui/Select"
import { ROLES } from "@/shared/config/common"
import { UserRole } from "@/shared/config/enum"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import {
  hasValidationErrors,
  validateCreateUserAdmin,
} from "@/shared/validate/registerValidation"
import { useUsers } from "@/features/auth/hooks/auth/users/useUsers"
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
  const { users, getAllUsers, createAdminUser, totalPages, total } = useUsers()

  const [role, setRole] = useState("")
  const [page, setPage] = useState(1)
  // Fuerza una recarga tras crear un usuario
  const [reloadKey, setReloadKey] = useState(0)
  // Solo la carga inicial muestra el esqueleto (las mutaciones no vacían la grilla)
  const [isListLoading, setIsListLoading] = useState(true)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isCreating, setIsCreating] = useState(false)

  useEffect(() => {
    void getAllUsers({
      page,
      limit: USERS_LIMIT,
      role: role ? (role as UserRole) : undefined,
    }).finally(() => setIsListLoading(false))
  }, [getAllUsers, page, role, reloadKey])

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
    setReloadKey((current) => current + 1)
    return true
  }

  return (
    <AdminLayout>
      <main className="relative w-full flex-1 bg-merlin-bg">
        <div className="mx-auto flex w-full flex-col gap-6 px-4 py-6 md:px-8 md:py-8">
          <article className="flex flex-col gap-6 border-b border-merlin-line
          pb-6 xl:flex-row xl:items-end xl:justify-between xl:gap-10">
            <div className="flex flex-col gap-2 items-center lg:items-start">
              <h2 className="font-display text-2xl font-semibold text-merlin-ink
              md:text-3xl text-center lg:text-left">
                Usuarios Registrados
              </h2>
              <p className="text-md text-merlin-muted text-center lg:text-left">
                Administra los usuarios que se han registrado en la plataforma
              </p>
            </div>

            <div className="flex flex-col gap-3 md:flex-row md:items-center xl:justify-end">
              <div className="md:w-48">
                <Select
                  aria-label="Filtrar por rol"
                  value={role}
                  onChange={(event) => handleRoleChange(event.target.value)}
                  placeholder="Todos los roles"
                  options={ROLE_OPTIONS}
                  className="bg-merlin-surface"
                />
              </div>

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
            </div>
          </article>

          <UsersGrid
            users={users}
            loading={isListLoading}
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
