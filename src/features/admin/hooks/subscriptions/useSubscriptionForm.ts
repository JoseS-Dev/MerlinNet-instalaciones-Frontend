import { useState } from "react"
import type { FormEvent } from "react"
import { PlanType } from "@/shared/config/enum"

// Límites alineados con el backend (CreateSubscriptionDto)
export const SUBSCRIPTION_NAME_MAX = 80
export const SUBSCRIPTION_DESCRIPTION_MAX = 500

export type SubscriptionFormValues = {
  name: string
  description: string | null
  price: number
  durationInDays: number
  typeSubscription: PlanType
}

// Datos con los que se abre el formulario (vacíos al crear, la entidad al actualizar)
type SubscriptionFormInitialValues = {
  name?: string | null
  description?: string | null
  price?: number
  durationInDays?: number
  typeSubscription?: PlanType
} | null

type UseSubscriptionFormOptions = {
  initialValues?: SubscriptionFormInitialValues
  onSubmit: (values: SubscriptionFormValues) => void
}

/**
 * Estado y envío del formulario de suscripciones (sirve para crear y actualizar).
 * Se monta de nuevo al abrir la modal, así que los valores iniciales solo se
 * leen una vez.
 */
export function useSubscriptionForm({
  initialValues,
  onSubmit,
}: UseSubscriptionFormOptions) {
  const [name, setName] = useState(initialValues?.name ?? "")
  const [description, setDescription] = useState(
    initialValues?.description ?? "",
  )
  const [price, setPrice] = useState(
    initialValues?.price !== undefined ? String(initialValues.price) : "",
  )
  const [durationInDays, setDurationInDays] = useState(
    initialValues?.durationInDays ?? 30,
  )
  const [typeSubscription, setTypeSubscription] = useState(
    initialValues?.typeSubscription ?? PlanType.Residencial,
  )

  const parsedPrice = Number(price)
  const canSubmit =
    name.trim().length > 0 &&
    Number.isFinite(parsedPrice) &&
    parsedPrice > 0 &&
    durationInDays > 0

  // Vuelve a los valores con los que se abrió el formulario
  const reset = () => {
    setName(initialValues?.name ?? "")
    setDescription(initialValues?.description ?? "")
    setPrice(initialValues?.price !== undefined ? String(initialValues.price) : "")
    setDurationInDays(initialValues?.durationInDays ?? 30)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!canSubmit) return

    onSubmit({
      name: name.trim(),
      description: description.trim() || null,
      price: parsedPrice,
      durationInDays,
      typeSubscription,
    })
  }

  return {
    name,
    description,
    price,
    durationInDays,
    typeSubscription,
    canSubmit,
    handleSubmit,
    reset,
    setName,
    setDescription,
    setPrice,
    setTypeSubscription,
    setDurationInDays,
  }
}

// Estado completo del formulario, tal como lo devuelve el hook
export type SubscriptionFormState = ReturnType<typeof useSubscriptionForm>
