import { useState } from "react"
import type { FormEvent } from "react"

// Valores que envía el formulario de materiales
export type MaterialFormValues = {
  name: string
  description: string | null
  unit: string | null
}

// Datos con los que se abre el formulario (vacíos al crear, el material al actualizar)
type MaterialFormInitialValues = {
  name?: string | null
  description?: string | null
  unit?: string | null
} | null

// Hook que administra el estado y el envío del formulario de materiales (crear y actualizar)
export function useMaterialForm({
  initialValues,
  onSubmit,
}: {
  initialValues?: MaterialFormInitialValues
  onSubmit: (values: MaterialFormValues) => void
}) {
  const [name, setName] = useState(initialValues?.name ?? "")
  const [description, setDescription] = useState(
    initialValues?.description ?? "",
  )
  const [unit, setUnit] = useState(initialValues?.unit ?? "")

  // El backend exige al menos 2 caracteres en el nombre
  const canSubmit = name.trim().length >= 2

  // Vuelve a los valores con los que se abrió el formulario
  const reset = () => {
    setName(initialValues?.name ?? "")
    setDescription(initialValues?.description ?? "")
    setUnit(initialValues?.unit ?? "")
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return

    onSubmit({
      name: name.trim(),
      // Se envía `null` para poder vaciar los campos opcionales al actualizar
      description: description.trim() || null,
      unit: unit || null,
    })
  }

  return {
    name,
    description,
    unit,
    canSubmit,
    handleSubmit,
    reset,
    setName,
    setDescription,
    setUnit,
  }
}

// Estado completo del formulario, tal como lo devuelve el hook
export type MaterialFormState = ReturnType<typeof useMaterialForm>
