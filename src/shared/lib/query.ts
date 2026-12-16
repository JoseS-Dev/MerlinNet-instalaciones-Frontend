// Utilidades compartidas por los hooks de TanStack Query.

// Devuelve un mensaje legible a partir del error de una consulta o mutación.
export function getQueryErrorMessage(error: unknown, fallback = "Ocurrió un error") {
  return error instanceof Error ? error.message : fallback;
}

// Reconoce si una mutación tuvo éxito aunque el backend responda 204 sin cuerpo
// (en ese caso `fetchWithToken` devuelve el objeto Response).
export function mutationSucceeded(response: unknown) {
  if (response instanceof Response) return response.ok;

  if (response && typeof response === "object" && "success" in response) {
    return Boolean((response as { success?: unknown }).success);
  }

  return true;
}
