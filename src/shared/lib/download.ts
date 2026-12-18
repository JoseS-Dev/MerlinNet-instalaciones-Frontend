// Utilidades para guardar respuestas binarias del backend como archivos.

// Extrae el nombre de archivo de un `Content-Disposition`, si está disponible.
// Si el backend no expone la cabecera por CORS, se usa el nombre de respaldo.
function fileNameFromDisposition(header: string | null) {
  if (!header) return null

  const encoded = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(header)?.[1]
  if (encoded) {
    try {
      return decodeURIComponent(encoded.trim())
    } catch {
      // Encabezado mal formado: se intenta con `filename` o el respaldo.
    }
  }

  const plain = /filename\s*=\s*"?([^";]+)"?/i.exec(header)?.[1]
  return plain?.trim() || null
}

/**
 * Descarga en el navegador la respuesta binaria de la API (ZIP, imagen...).
 * Lanza un error si el backend devolvió algo distinto a un archivo.
 */
export async function saveResponseAsFile(
  response: Response,
  fallbackName: string,
) {
  if (!(response instanceof Response)) {
    throw new Error("El servidor no devolvió un archivo válido.")
  }

  const blob = await response.blob()
  const fileName =
    fileNameFromDisposition(response.headers.get("content-disposition")) ??
    fallbackName

  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = objectUrl
  anchor.download = fileName
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(objectUrl)
}
