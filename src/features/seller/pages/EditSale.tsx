import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "@/app/providers/AuthProvider"
import { Loader } from "@/components/common/Loader"
import { Button } from "@/components/ui/Button"
import { ErrorState } from "@/components/ui/ErrorState"
import { SaleWizardLayout } from "@/features/seller/components/sales/SaleWizardLayout"
import { useSaleDetail } from "@/features/seller/hooks/sale/useSale"
import { useSaleWizard } from "@/features/seller/hooks/sale/useSaleWizard"
import { UserRole } from "@/shared/config/enum"
import { SweetAlert } from "@/shared/ui/SweetAlert"
import type { Sale } from "@/shared/types"

/** Ruta del listado según el rol del usuario autenticado. */
function useSaleListPath() {
  const { user } = useAuth()
  return user?.role === UserRole.Administrador
    ? "/admin/ventas"
    : "/seller/ventas"
}

/**
 * Vista de actualización de ventas.
 *
 * Carga la venta por el id de la ruta y entrega sus datos al asistente
 * compartido; el hook precarga los pasos y guarda con `PATCH /sale/:id`.
 */
export function EditSale() {
  const { id } = useParams<{ id: string }>()
  const saleId = Number(id)
  const isValidId = Number.isInteger(saleId) && saleId > 0

  const { sale, loading, error, refetch } = useSaleDetail(saleId, isValidId)

  if (isValidId && loading) return <Loader />

  if (!sale) {
    return (
      <SaleLoadError
        description={error ?? undefined}
        onRetry={isValidId ? () => void refetch() : undefined}
      />
    )
  }

  return <EditSaleWizard key={sale.id} sale={sale} />
}

/** Asistente en modo edición, ya con los datos precargados. */
function EditSaleWizard({ sale }: { sale: Sale }) {
  const navigate = useNavigate()
  const listPath = useSaleListPath()
  const wizard = useSaleWizard({ sale })

  const handleSave = async () => {
    const result = await wizard.submitSale()
    if (!result.success) return

    await SweetAlert.success(
      "Venta actualizada",
      "Los cambios de la venta se guardaron correctamente.",
    )
    navigate(listPath)
  }

  return (
    <SaleWizardLayout wizard={wizard} mode="edit" onSave={handleSave} />
  )
}

/** Mensaje cuando la venta no existe o no se puede consultar. */
function SaleLoadError({
  description,
  onRetry,
}: {
  description?: string
  onRetry?: () => void
}) {
  const navigate = useNavigate()
  const listPath = useSaleListPath()

  return (
    <main className="flex min-h-screen items-center justify-center bg-merlin-bg px-4 py-10">
      <ErrorState
        title="No pudimos cargar la venta"
        description={
          description ??
          "Es posible que ya no exista o que no tengas permisos para verla."
        }
        onRetry={onRetry}
        action={
          <Button onClick={() => navigate(listPath)}>Volver al listado</Button>
        }
      />
    </main>
  )
}
