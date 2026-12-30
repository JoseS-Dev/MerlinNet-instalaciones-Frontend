import { useCallback, useMemo, useState } from "react"
import type { Address, Installation } from "@/shared/types"
import type {
  AddressStepErrors,
  AddressStepForm,
  GeoPoint,
  ResolvedAddress,
} from "@/shared/lib/installations"
import { initialAddress, initialLocation } from "@/shared/lib/installations"
import { initialAddressForm } from "@/shared/lib/sales"
import {
  ADDRESS_COMPLETE_MIN_LENGTH,
  ADDRESS_COMPLETE_LIMIT,
  ADDRESS_PART_LIMIT,
  HOUSE_NUMBER_LIMIT,
} from "@/shared/config/constant"

interface AddressStepOptions {
  /** Instalación existente. Cuando se envía, el asistente trabaja en modo edición. */
  installation?: Installation | null
  /** Dirección de una venta existente (modo edición de una venta). */
  address?: Address | null
  /** Coordenadas de una venta existente (modo edición de una venta). */
  location?: GeoPoint | null
}

/** Estado y validación del paso 2: dirección y ubicación en el mapa. */
export function useAddressStep({
  installation,
  address: saleAddress,
  location: saleLocation,
}: AddressStepOptions = {}) {
  const [address, setAddress] = useState<AddressStepForm>(() =>
    installation
      ? initialAddress(installation)
      : initialAddressForm(saleAddress),
  )
  const [location, setLocation] = useState<GeoPoint | null>(() =>
    installation ? initialLocation(installation) : (saleLocation ?? null),
  )
  const [attemptedAddress, setAttemptedAddress] = useState(false)

  const updateAddressField = useCallback(
    <K extends keyof AddressStepForm>(key: K, value: AddressStepForm[K]) => {
      setAddress((previous) => ({ ...previous, [key]: value }))
    },
    [],
  )

  /**
   * Reemplaza los campos de la dirección con los valores recibidos.
   *
   * Se usa cuando la dirección viene de otra entidad (por ejemplo, la venta
   * que se asocia a la instalación).
   */
  const applyAddress = useCallback((values: AddressStepForm) => {
    setAddress({ ...values })
  }, [])

  /**
   * Aplica el punto elegido en el mapa. Si el geocodificador inverso devolvió
   * una dirección, reemplaza los campos; si no, solo guarda las coordenadas
   * para no borrar lo que el usuario haya escrito a mano.
   */
  const applyLocation = useCallback((resolved: ResolvedAddress) => {
    setLocation({ latitude: resolved.latitude, longitude: resolved.longitude })
    if (resolved.address) setAddress(resolved.address)
  }, [])

  // Limpia el punto y las coordenadas elegidas en el mapa
  const clearLocation = useCallback(() => {
    setLocation(null)
  }, [])

  // Errores del paso de dirección
  const addressErrors = useMemo<AddressStepErrors>(() => {
    const complete = address.addressComplete.trim().replace(/\s+/g, " ")
    const urbanization = address.urbanization.trim()
    const street = address.street.trim()
    const houseNumber = address.houseNumber.trim()

    return {
      addressComplete: !complete
        ? "La dirección completa es obligatoria"
        : complete.length < ADDRESS_COMPLETE_MIN_LENGTH
          ? `Escribe al menos ${ADDRESS_COMPLETE_MIN_LENGTH} caracteres`
          : complete.length > ADDRESS_COMPLETE_LIMIT
            ? `No puede superar los ${ADDRESS_COMPLETE_LIMIT} caracteres`
            : undefined,

      urbanization:
        urbanization.length > ADDRESS_PART_LIMIT
          ? `No puede superar los ${ADDRESS_PART_LIMIT} caracteres`
          : undefined,

      street:
        street.length > ADDRESS_PART_LIMIT
          ? `No puede superar los ${ADDRESS_PART_LIMIT} caracteres`
          : undefined,

      houseNumber:
        houseNumber.length > HOUSE_NUMBER_LIMIT
          ? `No puede superar los ${HOUSE_NUMBER_LIMIT} caracteres`
          : undefined,
    }
  }, [address])

  const isAddressValid = useMemo(
    () => Object.values(addressErrors).every((error) => !error),
    [addressErrors],
  )

  /**
   * Igual que `fieldError`, para los campos de la dirección.
   */
  const addressFieldError = useCallback(
    (key: keyof AddressStepForm) => {
      if (!attemptedAddress && !address[key]) return undefined

      return addressErrors[key]
    },
    [address, addressErrors, attemptedAddress],
  )

  return {
    address,
    updateAddressField,
    addressFieldError,
    isAddressValid,
    attemptedAddress,
    setAttemptedAddress,
    location,
    applyAddress,
    applyLocation,
    clearLocation,
  }
}
