import { useEffect, useState } from "react"

/**
 * Retrasa la actualización de un valor.
 *
 * Se usa para no disparar una petición por cada tecla en los buscadores.
 */
export function useDebouncedValue<T>(value: T, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)

    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
