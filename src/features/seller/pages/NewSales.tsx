import { useNavigate } from "react-router-dom"
import { useAuth } from "@/app/providers/AuthProvider"
import { SaleWizardLayout } from "@/features/seller/components/sales/SaleWizardLayout"
import { useSaleWizard } from "@/features/seller/hooks/sale/useSaleWizard"
import { SweetAlert } from "@/shared/ui/SweetAlert"

/**
 * Vista de creación de ventas.
 *
 * Reutiliza los pasos de cliente y dirección del asistente de instalaciones y
 * guarda con `POST /sale`.
 */
export function NewSale() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const wizard = useSaleWizard({ sellerId: user?.id })

  // En el último paso se envía la venta al backend
  const handleSave = async () => {
    const result = await wizard.submitSale()
    if (!result.success) return

    await SweetAlert.success(
      "Venta creada",
      "Los datos de la venta se guardaron correctamente.",
    )
    navigate("/seller/ventas")
  }

  return <SaleWizardLayout wizard={wizard} onSave={handleSave} />
}
